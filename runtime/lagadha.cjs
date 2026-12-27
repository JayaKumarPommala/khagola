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
function execute(p,args){const v=run(p,args);if(v.status)throw Object.assign(Error(v.error),{status:v.status});return v.output}
function q(a,i){return a[i+1]==='1'?a[i]:a[i]+'/'+a[i+1]}
function n(a,i){const v=Number(a[i]);if(!Number.isSafeInteger(v))throw Error('integer not representable as JS safe number; use raw SVM words');return v}
function flag(a,i){return a[i]==='1'}
function state(day){
 const a=execute(sp??=model('lagadha'),rational(day)),month=MONTH[n(a,15)]
 return {day:q(a,44),yuga:n(a,8),year:n(a,9),day_in_yuga:q(a,10),ayana:flag(a,12)?'Dakshina':'Uttara',rtu:RTU[n(a,13)],lunar_month_index:n(a,14),amanta:(flag(a,16)?'Adhika ':'')+month,paksha:flag(a,18)?'Krishna':'Shukla',tithi:n(a,19),tithi_30:n(a,17),tithi_fraction:q(a,20),half_tithi_index:n(a,22),moon_nak:NAK[n(a,23)],moon_nak_fraction:q(a,24),sun_nak:NAK[n(a,26)],sun_nak_fraction:q(a,27),elongation_deg:q(a,42),moon_deg_from_epoch:q(a,40),sun_deg_from_epoch:q(a,38),daylight_muhurta:q(a,29),night_muhurta:q(a,31),skipped_tithi:flag(a,34)?[n(a,35)]:[],repeated_tithi:flag(a,36),repeated_nak:flag(a,37)}
}
function key(list,name){const i=list.indexOf(name);if(i<0)throw Error('unknown name: '+name);return i}
function rule(name,...args){return execute(rp??=model('lagadha-rules'),[key(catalog.modes,name),...args.map(integer)])}
function event(kind,i){return q(rule('event',key(catalog.events,kind),i),0)}
function metrology(value,unit,target){return q(rule('metrology',...rational(value),key(catalog.units,unit),key(catalog.units,target)),0)}
function parvan(P){const a=rule('parvan',P);return {day:n(a,0),bhaga:n(a,1),instant:q(a,2),solar_parts:n(a,4),lunar_parts:n(a,5),hour_angle_parts:n(a,6),rising_parts:n(a,7),schematic_lagna_sectors:q(a,8),seasonal_remainder:n(a,10),nominal_completed_seasons:n(a,11),block_deficit_tithis:n(a,12),unreduced_remaining:n(a,13),raw_half_tithi_accumulation:q(a,14),quarter_yuga:flag(a,16),elapsed_lunar_sectors:q(a,17),javadi:NAK[n(a,19)]}}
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
const api={state,event,metrology,parvan,positions,visuva,season,sidereal,ritual,correctedClock,observation,lunarSeason,interval,extras,scan,proportional,parvarasi:(y,m,p)=>n(rule('parvarasi',y,m,p),0),adhikaParvarasi:(s,f)=>n(rule('adhika',s,f),0),javadi:b=>NAK[n(rule('javadi',b),0)],rule}
module.exports=api
if(require.main===module){try{const [cmd='state',...args]=process.argv.slice(2);if(!Object.hasOwn(api,cmd)||cmd==='rule'||cmd==='scan')throw Error('unsupported CLI command');const inputs=args.map((v,i)=>cmd==='correctedClock'&&i===1?v==='true':cmd==='observation'&&v==='null'?null:v);console.log(JSON.stringify(api[cmd](...inputs),null,2))}catch(e){console.error(e.message);process.exitCode=e.status||1}}
