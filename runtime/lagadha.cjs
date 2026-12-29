'use strict'
// Host facade: exact parsing, labels, formatting and orchestration only.
// Numerical state/event/rule/interval calculations run in Khagola/SVM.
const {model,run}=require('../compiler/svm.cjs')
const catalog=require('../src/svm/lagadha-catalog.json')
const NAK='Dhanishtha Shatabhishaj Purva_Bhadrapada Uttara_Bhadrapada Revati Ashvini Bharani Krittika Rohini Mrigashirsha Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Svati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana'.split(' ')
const MONTH='Magha Phalguna Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashvina Karttika Margashirsha Pausha'.split(' ')
const RTU='Shishira Vasanta Grishma Varsha Sharad Hemanta'.split(' ')
let sp,rp
function integer(x){if(typeof x==='bigint'||typeof x==='string'&&/^-?\d+$/.test(x)||typeof x==='number'&&Number.isSafeInteger(x))return BigInt(x).toString();throw Error('exact integer required')}
function rational(x){
 if(typeof x==='number'&&!Number.isSafeInteger(x))throw Error('use a decimal or fraction string, not a floating-point number')
 const s=String(x),a=s.match(/^(-?\d+)(?:\/(\d+))?$/)
 if(a)return [integer(a[1]),integer(a[2]||'1')]
 const d=s.match(/^(-?)(\d+)\.(\d+)$/)
 if(d)return [integer(d[1]+d[2]+d[3]),(10n**BigInt(d[3].length)).toString()]
 throw Error('expected signed rational')
}
function execute(p,args,diag){const v=run(p,args,diag?{diagnostics:true}:undefined);if(diag)diag.vm('lagadha',v);if(v.status)throw Object.assign(Error(v.error),{status:v.status});return v.output}
function q(a,i){return a[i+1]==='1'?a[i]:a[i]+'/'+a[i+1]}
function n(a,i){const v=Number(a[i]);if(!Number.isSafeInteger(v))throw Error('integer not representable as JS safe number; use raw SVM words');return v}
function flag(a,i){return a[i]==='1'}
function stateWords(day,diag){return execute(sp??=model('lagadha'),rational(day),diag)}
function decodeState(a){
 const month=MONTH[n(a,15)]
 return {day:q(a,44),yuga:n(a,8),year:n(a,9),day_in_yuga:q(a,10),ayana:flag(a,12)?'Dakshina':'Uttara',rtu:RTU[n(a,13)],lunar_month_index:n(a,14),amanta:(flag(a,16)?'Adhika ':'')+month,paksha:flag(a,18)?'Krishna':'Shukla',tithi:n(a,19),tithi_30:n(a,17),tithi_fraction:q(a,20),half_tithi_index:n(a,22),moon_nak:NAK[n(a,23)],moon_nak_fraction:q(a,24),sun_nak:NAK[n(a,26)],sun_nak_fraction:q(a,27),elongation_deg:q(a,42),moon_deg_from_epoch:q(a,40),sun_deg_from_epoch:q(a,38),daylight_muhurta:q(a,29),night_muhurta:q(a,31),skipped_tithi:flag(a,34)?[n(a,35)]:[],repeated_tithi:flag(a,36),repeated_nak:flag(a,37)}
}
function state(day){return decodeState(stateWords(day))}
// Independent clock accounting from the same immutable result words.
function decodeIntercalation(a){
 return {policy:'mean_solar_ingress_start_inclusive_end_exclusive',lunar_month_index:n(a,14),amanta:(flag(a,16)?'Adhika ':'')+MONTH[n(a,15)],adhika:flag(a,47),solar_ingresses:n(a,46),solar_boundary_first:n(a,48),solar_boundary_after_last:n(a,49),lunation_start_day:q(a,50),lunation_end_day:q(a,52),lunar_surplus_months:q(a,54),solar_months_elapsed:q(a,56),lunar_months_elapsed:q(a,58),whole_surplus_lunations:n(a,60),yuga:n(a,61),note:'Schematic mean solar month boundaries from the configured model origin; not observed modern sankranti.'}
}
function intercalation(day){return decodeIntercalation(stateWords(day))}
function snapshot(day,diag){
 const a=stateWords(day,diag),s=decodeState(a),ic=decodeIntercalation(a)
 return {state:s,intercalation:ic,solarIngressDays:ic.solar_ingresses?[q(a,62)]:[],phase:{elongation_deg:s.elongation_deg,tithi_30:s.tithi_30,paksha:s.paksha,tithi:s.tithi,tithi_fraction:s.tithi_fraction,half_tithi_index:n(a,7)}}
}
function key(list,name){const i=list.indexOf(name);if(i<0)throw Error('unknown name: '+name);return i}
function rule(name,...args){return execute(rp??=model('lagadha-rules'),[key(catalog.modes,name),...args.map(integer)])}
function event(kind,i){return q(rule('event',key(catalog.events,kind),i),0)}
function metrology(value,unit,target){return q(rule('metrology',...rational(value),key(catalog.units,unit),key(catalog.units,target)),0)}
function parvan(P){const a=rule('parvan',P);return {day:n(a,0),bhaga:n(a,1),instant:q(a,2),solar_parts:n(a,4),lunar_parts:n(a,5),hour_angle_parts:n(a,6),rising_parts:n(a,7),schematic_lagna_sectors:q(a,8),seasonal_remainder:n(a,10),nominal_completed_seasons:n(a,11),block_deficit_tithis:n(a,12),unreduced_remaining:n(a,13),raw_half_tithi_accumulation:q(a,14),quarter_yuga:flag(a,16),elapsed_lunar_sectors:q(a,17),javadi:NAK[n(a,19)],remaining_parvans:n(a,20)}}
function positions(P,t=0){const a=rule('positions',P,t);return {instant:q(a,0),sun_sector:q(a,2),moon_sector:q(a,4),sun_nak:NAK[n(a,6)],moon_nak:NAK[n(a,7)],sun_amsa:q(a,8),moon_amsa:q(a,10),mnemonic:NAK[n(a,12)],nominal_advance_error_amsa:q(a,13),shortcut_kala:n(a,15),exact_start:q(a,16),exact_kala:n(a,18),tithi_end_parts:n(a,19),solar_nak_start:q(a,20),exact_day:n(a,22),solar_entry:{quotient:n(a,23),remainder:n(a,24),partial_complement:q(a,25),total_complement:q(a,27),days_back:q(a,29),start:q(a,20)},...(integer(t)==='0'?{entry_classification:{text_tithi_guarantee:flag(a,31),text_previous_day_guarantee:flag(a,32),exact_in_ending_tithi:flag(a,33),exact_day_offset:n(a,34),start_at_boundary:flag(a,35)}}:{})}}
function visuva(i){const a=rule('visuva',i);return {ordinal:Number(integer(i)),day:q(a,0),elapsed_tithi:n(a,2),completed_parvans:n(a,3),tithi_after_parvan:n(a,4),ending_tithi_30:n(a,5)}}
function season(i){const a=rule('season',i);return {ordinal:Number(integer(i)),half_yuga:n(a,0),ordinal_in_half:n(a,1),day:q(a,2),elapsed_tithis:n(a,4),current_tithi_30:n(a,5),ending_tithi_30:n(a,6)||null,state:state(q(a,2))}}
function sidereal(day){const a=rule('sidereal',...rational(day));return {exact_parts:q(a,0),floor_third_plus_step:n(a,2),rounded_third_plus_step:n(a,3),rounded_exact:n(a,4)}}
function ritual(P){const a=rule('ritual',P);return {P:Number(integer(P)),parts:n(a,0),quarter:n(a,1),omit:n(a,2)===2?null:flag(a,2),next_omission:n(a,3)}}
function correctedClock(day,extra=false){if(typeof extra!=='boolean')throw Error('extra must be boolean');const a=rule('clock',...rational(day),extra?1:0);return flag(a,0)?null:q(a,1)}
function observation(tithi,relation=null){const a=rule('observation',tithi,key([null,'just_after','before','other'],relation));const tri=i=>n(a,i)===2?null:flag(a,i);return {eligible:tri(0),ud_drsta:tri(1),observation_required:flag(a,2)}}
function lunarSeason(day){const a=rule('lunar_season',...rational(day));return {elapsed_lunar_ayanas:n(a,0),elapsed_lunar_rtus:n(a,1),lunar_ayana:flag(a,2)?'southward':'northward',lunar_rtu_index:n(a,3)}}
function interval(start,end){const a=rule('interval',...rational(start),...rational(end));return {starts:n(a,0),first_start_index:n(a,1),ends:n(a,2),complete:n(a,3),first_complete_index:n(a,4)}}
function extras(start,end,complete=false){const x=interval(start,end),count=complete?x.complete:x.starts,first=complete?x.first_complete_index:x.first_start_index;if(count>100000)throw Error('interval expansion limit');return Array.from({length:count},(_,j)=>{const i=BigInt(first)+31n*BigInt(j);return [integer(i),event('month',i),event('month',i+1n)]})}
function scan(length,{window=7320,starts=5}={}){if(!Number.isSafeInteger(length)||length<1||!Number.isSafeInteger(window)||window<length||window>100000||!Number.isSafeInteger(starts)||starts<0)throw Error('invalid scan');const out=[];for(let s=0;s<=window-length;s++){const e=s+length,x=interval(s,e);if(x.starts===starts){const a=state(s),b=state(e);let internal=0;for(let k=a.yuga+1;k<=b.yuga;k++)if(Number(event('yuga',k))<e)internal++;out.push({start:s,end:e,extra_starts:x.starts,extra_ends:x.ends,start_yuga:a.yuga,end_yuga:b.yuga,internal_boundaries:internal,start_rtu:a.rtu,start_tithi:a.tithi_30})}}return out}
function proportional(quantity,result,target){return q(rule('proportional',...rational(quantity),...rational(result),...rational(target)),0)}
const api={state,intercalation,snapshot,event,metrology,parvan,positions,visuva,season,sidereal,ritual,correctedClock,observation,lunarSeason,interval,extras,scan,proportional,parvarasi:(y,m,p)=>n(rule('parvarasi',y,m,p),0),adhikaParvarasi:(s,f)=>n(rule('adhika',s,f),0),javadi:b=>NAK[n(rule('javadi',b),0)],rule}

// Named aliases preserve the reference engine's distinction between exact and shortcut rules.
const DEITIES='Agni Prajapati Soma Rudra Aditi Brihaspati Sarpas Pitrs Bhaga Aryaman Savitr Tvastr Vayu Indragni Mitra Indra Nirriti Apas Vishvedevas Vishnu Vasus Varuna Aja_Ekapad Ahirbudhnya Pushan Ashvins Yama'.split(' ')
const SYMBOLS='Jau Drā Gaḥ Khe Śve Hiḥ Ro Śā Cit Mū Śa Nyaḥ Sū Mā Dhāḥ Naḥ Re Mṛ Ghāḥ Svā Paḥ Jaḥ Kṛ Syaḥ Ha Jye Sthāḥ'.split(' ')
const UGRA=new Set(['Ardra','Chitra','Vishakha','Shravana','Ashvini']),KRURA=new Set(['Magha','Svati','Jyeshtha','Mula','Bharani'])
Object.assign(api,{
 parvanEntryAudit(P){const a=rule('positions',P,0),p=parvan(P);return {P:Number(integer(P)),elapsed_nak_parts:p.lunar_parts,exact_threshold_parts:q(a,38),ending_tithi_start:q(a,36),parvan_end:q(a,0),nak_entry:q(a,16),entry_in_ending_tithi:flag(a,33),entry_previous_civil_day:n(a,34)<0,commentary_converse_claim:flag(a,40),converse_disagrees:flag(a,41)}},
 auditData(){const rows=[];for(let P=0;P<124;P++)for(let t=0;t<15;t++){const x=positions(P,t),s=state(x.instant),elapsed_tithis=P*15+t;rows.push({P,t,elapsed_tithis,current_tithi_30:s.tithi_30,ending_tithi_30:elapsed_tithis?(elapsed_tithis-1)%30+1:null,mnemonic:x.mnemonic,exact:x.moon_nak,nak_match:x.mnemonic===x.moon_nak,entry_match:x.shortcut_kala===x.exact_kala})}return rows},
 anomalies(day){const s=state(day);return {skipped_tithi:s.skipped_tithi,repeated_tithi:s.repeated_tithi,repeated_nak:s.repeated_nak}},
 daylight(day){return state(day).daylight_muhurta},
 parvanEnd(P){const p=parvan(P);return {day:p.day,bhaga:p.bhaga,instant:p.instant}},
 bhamsa(P){const p=parvan(P);return [p.solar_parts,p.lunar_parts]},
 navaka(P){const p=parvan(P);return {hour_angle_parts:p.hour_angle_parts,rising_parts:p.rising_parts,schematic_lagna_sectors:p.schematic_lagna_sectors}},
 bhadanakala(P){const p=positions(P);return {shortcut_kala:p.shortcut_kala,exact_start:p.exact_start,exact_day:p.exact_day,exact_kala:p.exact_kala}},
 tithiNak(P,t){const p=positions(P,t);return {mnemonic:p.mnemonic,exact:p.moon_nak,exact_amsa:p.moon_amsa,nominal_advance_error_amsa:p.nominal_advance_error_amsa}},
 dailyBhadana(P,t){const p=positions(P,t);return {shortcut_kala:p.shortcut_kala,exact_start:p.exact_start,exact_kala:p.exact_kala}},
 tithiEndParts(P,t){return positions(P,t).tithi_end_parts},
 solarNakStart(P,t){return positions(P,t).solar_nak_start},
 solarEntryShortcut(P,t){return positions(P,t).solar_entry},
 solarSectorRule(P,t=0){return positions(P,t).sun_sector},
 seasonalRemainder(P){return parvan(P).seasonal_remainder},
 seasonalShortcut(P){const p=parvan(P);return {nominal_completed_seasons:p.nominal_completed_seasons,accumulated_half_tithis:p.block_deficit_tithis.toString(),unreduced_remaining:p.unreduced_remaining,remaining_mod_62:p.seasonal_remainder}},
 quarterAsterism(P){const p=parvan(P);return {P:Number(integer(P)),day_parts:p.bhaga,lunar_parts:p.lunar_parts,quarter_yuga:p.quarter_yuga,elapsed_lunar_sectors:p.elapsed_lunar_sectors,kala_per_day_part:metrology(1,'bhaga','kala')}},
 rtusesa(P){const p=parvan(P);return {elapsed_parvans:Number(integer(P)),raw_half_tithi_accumulation:p.raw_half_tithi_accumulation,nominal_four_parvan_blocks:p.nominal_completed_seasons,block_deficit_tithis:p.block_deficit_tithis,remaining_parvans:p.remaining_parvans,season_remaining_tithis:p.seasonal_remainder,civil_time_inserted:0}},
 specialDays(){return {ayana:Array.from({length:10},(_,i)=>({ordinal:i+1,...state(event('ayana',i))})),rtu:Array.from({length:30},(_,i)=>({ordinal:i+1,...state(event('rtu',i))})),visuva:Array.from({length:10},(_,i)=>visuva(i+1))}},
 syzygyOmission(P){if(integer(P)==='0')return null;return ritual(P).omit},
 nextRitualOmission(P){return ritual(BigInt(integer(P))<1n?1:P).next_omission},
 completeExtraMonths(start,end){return extras(start,end,true)},
 upavasatha(tithi,after=null){if(after!==null&&typeof after!=='boolean')throw Error('expected boolean or null');return observation(tithi,after===null?null:after?'just_after':'other').eligible},
 upavasathaObservation(tithi,relation=null,magha=false){return {...observation(tithi,relation),magha_link:magha?'Shravana/Sravishtha transition; Sastry note 4 proposes optional intercalary day':null}},
 nakEntryClassification(P){const p=parvan(P);return {P:Number(integer(P)),nak_parts:p.lunar_parts,day_parts:p.bhaga,...positions(P).entry_classification}},
 daylightExample(P){const a=rule('daylight_example',P);return {P:Number(integer(P)),seasonal_day_argument:q(a,2),exact_daylight_muhurta:q(a,4),integer_day_argument:n(a,6),integer_daylight_muhurta:q(a,7)}},
 siderealRounding(day){const [num,den]=rational(day);if(BigInt(num)<0n||BigInt(num)>366n*BigInt(den))throw Error('elapsed day within year');const a=rule('sidereal',num,den);return {day:state(day).day,exact_parts:q(a,0),floor_third_plus_step:n(a,2),rounded_third_plus_step:n(a,3),rounded_exact:n(a,4),floor_error:q(a,5),round_error:q(a,7),continuous_identity:q(a,0)}},
 mnemonicRegister(){return SYMBOLS.map((symbol,i)=>{const nakshatra=api.javadi(i+1),k=(NAK.indexOf(nakshatra)+20)%27;return {index:i+1,symbol,nakshatra,deity:DEITIES[k],classification:UGRA.has(nakshatra)?'ugra':KRURA.has(nakshatra)?'krura':'not listed in Y36'}})},
 yearName(n){const names=['Samvatsara','Parivatsara','Idavatsara','Anuvatsara','Id_Udvatsara'],i=Number(integer(n));if(i<1||i>5)throw Error('year ordinal');return names[i-1]},
 clepsydra(){return {adhaka_water_palas:50,drona_adhaka:4,kudava_adhaka:'1/16',nadika_adhaka:'61/16',nadika_water_palas:'1525/8',daily_daylight_increment_prastha:1,daily_daylight_increment_nadika:'4/61'}},
 yugaConstants(){return {civil_days:1830,solar_years:5,savana_months:61,synodic_months:62,lunar_sidereal_months:67,solar_months:60,parvans:124,tithis:1860,sidereal_risings:1835,lunar_risings:1768,lunar_nakshatra_traversals:1809,solar_nakshatra_traversals:135,lunar_ayanas:134,lunar_rtus:402,solar_rtus:30,solar_ayanas:10,schematic_lagnas:49545}},
 y14QuarterTable(){return [0,31,62,93,124].map(P=>api.quarterAsterism(P))},
 y30Relations(){return {solar_nakshatra_traversals:135,lunar_ayanas:134,numerical_pada:31,parvans:124,kasthas_per_kala:124}}
})

api.chart = (request,options) => require('./sky.cjs').chart(request,options)
api.create = options => require('./sky.cjs').create({model:'lagadha',...options})
api.birth = api.chart
// Optional extension; no Muhurta module loaded by ordinary Lagadha calls.
api.muhurta = (request,options={}) => require('./muhurta-shastra.cjs').calculate(request,{...options,model:'lagadha'})
api.createMuhurta = (options={}) => require('./muhurta-shastra.cjs').create({...options,model:'lagadha'})
module.exports=api
if(require.main===module){try{const [cmd='state',...args]=process.argv.slice(2);if(!Object.hasOwn(api,cmd)||cmd==='rule'||cmd==='scan')throw Error('unsupported CLI command');const inputs=args.map((v,i)=>cmd==='correctedClock'&&i===1?v==='true':cmd==='observation'&&v==='null'?null:v);console.log(JSON.stringify(api[cmd](...inputs),null,2))}catch(e){console.error(e.message);process.exitCode=e.status||1}}
