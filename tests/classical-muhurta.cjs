'use strict'
const assert=require('node:assert/strict'),F=require('../runtime/rational.cjs'),C=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const K=require('../runtime/sky.cjs'),{createDiagnostics}=require('../runtime/diagnostics.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const {Q,str,mod,sub}=F,frame='conventional_equal_sidereal'
const sunrise=w=>({start:'0',end:'1',weekday:w,source:'synthetic fixture'})
const ctx=(w,h,n)=>({day:'1/2',day_axis:'model_day',frame,phase:{half_tithi_index:h,elongation_deg:String(h*6),tithi_30:Math.floor(h/2)+1},nakshatra:{index:n},sunrise:sunrise(w),longitudes:{moon:str(Q(40*n,3)),sun:str(mod(sub(Q(40*n,3),Q(6*h)),Q(360)))}})
const mart=C.create('muhurta-martanda'),dip=C.create('muhurta-dipaka'),vid=C.create('vidyamadhaviya')
const expected=['quick','fierce','mixed','fixed','soft','sharp','moving','quick','sharp','fierce','fierce','fixed','quick','soft','moving','mixed','soft','sharp','sharp','fierce','fixed','moving','moving','moving','fierce','fixed','soft']
for(let n=0;n<27;n++){
 const c=ctx(0,1,n),r=mart.evaluate(c,{fields:'nakshatra_nature'}).results.nakshatra_nature
 eq(r.value,expected[n])
 const u=mart.evaluate({...c,angular_error_deg:{moon:'1/1000000'}},{fields:'nakshatra_nature'}).results.nakshatra_nature
 eq(u.status,expected[(n+26)%27]===expected[n]?'determined':'underdetermined')
 for(const nature of ['fixed','fierce','moving','quick','soft','mixed','sharp']){
  const a=mart.evaluate({...c,activity:{id:'test',nature}},{fields:'activity_nakshatra_match'}).results.activity_nakshatra_match
  eq(a.raw_match,nature===expected[n])
 }
}
eq(mart.evaluate(ctx(0,0,21),{fields:'nakshatra_deity'}).results.nakshatra_deity.value,'Vaikuṇṭha')
eq(mart.evaluate(ctx(0,0,8),{fields:'nakshatra_deity'}).results.nakshatra_deity.value,'Sarpa')
const marriage={...ctx(0,0,0),activity:{id:'marriage'}}
const j=longitude=>({...marriage,planet_positions:{jupiter:{longitude_deg:longitude,source:'supplied',angular_error_deg:'0'}}})
eq(dip.evaluate(j('125'),{fields:'jupiter_magha_marriage_exclusion'}).results.jupiter_magha_marriage_exclusion.raw_match,true)
eq(dip.evaluate(j('140'),{fields:'jupiter_magha_marriage_exclusion'}).results.jupiter_magha_marriage_exclusion.raw_match,false)
eq(dip.evaluate(marriage,{fields:'jupiter_magha_marriage_exclusion'}).results.jupiter_magha_marriage_exclusion.status,'unavailable')
eq(dip.evaluate({...marriage,planet_positions:{jupiter:{longitude_deg:'125',source:'ss_mean'}}},{fields:'jupiter_magha_marriage_exclusion'}).results.jupiter_magha_marriage_exclusion.status,'unavailable')
const jp=R.select({rules:'muhurta-dipaka',ruleFields:'jupiter_magha_marriage_exclusion',ruleContext:{ruleIdentities:true,activity:{id:'marriage'}}})
const jr=x=>R.evaluateContext(j(x),jp).ruleIdentitiesByProvider['muhurta-dipaka'].jupiter_magha_marriage_exclusion
const j1=jr('125'),j2=jr('126'),j3=jr('140')
eq(R.compareRecords(j1,j2),'agreement');eq(j1.snapshot_input_key===j2.snapshot_input_key,false);eq(R.compareRecords(j1,j3),'input_difference')
fail(()=>R.select({rules:'muhurta-dipaka',ruleInputs:{activity:{id:'marriage'}}}))
for(let w=0;w<7;w++)eq(mart.evaluate(ctx(w,1,0),{fields:'weekday_nature'}).results.weekday_nature.value,['fixed','moving','fierce','mixed','quick','soft','sharp'][w])
for(let h=0;h<60;h++){
 const c=ctx(0,h,0)
 eq(mart.evaluate(c,{fields:'vishti_avoidance'}).results.vishti_avoidance.raw_match,h>0&&h<57&&h%7===0)
 eq(dip.evaluate({...c,activity:{id:'coronation'}},{fields:'coronation_rikta_exclusion'}).results.coronation_rikta_exclusion.raw_match,Math.floor(h/2)%5===3)
}
for(let t=0;t<30;t++){
 const c={...ctx(0,2*t,0),activity:{id:'travel'}},z=mart.evaluate(c,{fields:['dark_terminal_tithi_exclusion','travel_tithi_core_exclusion','travel_bright_pratipada_exclusion']}).results
 eq(z.dark_terminal_tithi_exclusion.reason,'edition_collation_pending');eq(z.travel_tithi_core_exclusion.raw_match,[3,5,7,8,11,13].includes(t%15));eq(z.travel_bright_pratipada_exclusion.raw_match,t===0)
}
for(let n=0;n<27;n++){
 const z=mart.evaluate({...ctx(0,0,n),activity:{id:'travel'}},{fields:['travel_nakshatra_match','travel_nakshatra_exclusion','travel_any_direction_exception_star']}).results
 eq(z.travel_nakshatra_match.raw_match,[0,4,6,7,12,16,21,22,26].includes(n));eq(z.travel_nakshatra_exclusion.raw_match,[1,2,5,8,9,13,14,15,24].includes(n));eq(z.travel_any_direction_exception_star.raw_match,[0,7,12,16].includes(n))
 const a=mart.evaluate({...ctx(0,0,n),activity:{id:'new_clothes'}},{fields:'new_clothes_nakshatra_match'}).results.new_clothes_nakshatra_match;eq(a.raw_match,[0,3,6,7,11,12,13,14,15,16,20,22,25,26].includes(n))
}
for(let w=0;w<7;w++){
 eq(mart.evaluate({...ctx(w,0,0),activity:{id:'coronation'}},{fields:'coronation_weekday_exclusion'}).results.coronation_weekday_exclusion.raw_match,w===2)
 eq(mart.evaluate({...ctx(w,0,0),activity:{id:'new_clothes'}},{fields:'new_clothes_weekday_match'}).results.new_clothes_weekday_match.raw_match,[3,4,5].includes(w))
}
const triples=[[4,2],[1,13],[14,3],[6,1],[12,16],[5,21],[7,26]]
for(let w=0;w<7;w++)for(let t=0;t<30;t++)for(let n=0;n<27;n++){
 const [i,j]=triples[w],r=vid.evaluate(ctx(w,2*t,n),{fields:'visa_triple'}).results.visa_triple
 eq(r.raw_match,n===j&&(w===2?t===14:t%15===i))
}
const v=vid.evaluate({...ctx(0,8,2),angular_error_deg:{moon:'1/1000000'}},{fields:'visa_triple'}).results.visa_triple
eq(v.status,'underdetermined')
eq(vid.evaluate({...ctx(0,0,2),angular_error_deg:{moon:'1/1000000'}},{fields:'visa_triple'}).results.visa_triple.raw_match,false)
eq(vid.evaluate({...ctx(0,8,2),sunrise:null},{fields:'visa_triple'}).results.visa_triple.status,'unavailable')
eq(dip.evaluate(ctx(0,6,0),{fields:'coronation_rikta_exclusion'}).results.coronation_rikta_exclusion.reason,'activity_required')
for(const id of ['muhurta-kalpadruma','muhurta-mala','muhurta-padavi-subrahmanya','muhurta-darpana']){
 const d=createDiagnostics(true),r=C.create(id).evaluate(ctx(0,0,0),{},d)
 for(const [key,x] of Object.entries(r.results)){const field=C.profiles[id].fields[key];if(field.kind==='metadata')eq(x.value,field.value);else if(field.kind==='kalpadruma_quoted_year')eq(x.reason,'explicit_current_saka_year_required');else if(['mala_word_numeral','mala_digit_sequence'].includes(field.kind))eq(x.reason,'explicit_mala_numeral_input_required');else if(field.kind==='padavi_commentary_chronogram')eq(x.reason,'explicit_padavi_chronogram_policy_required');else eq(x.reason,'edition_collation_pending')}
 eq(d.report().vm_calls,0)
}
for(let h=0;h<60;h++){
 const c={...ctx(0,h,0),activity:{id:'vedic_study'}}
 const r=mart.evaluate(c,{fields:'vedic_study_core_tithi'}).results.vedic_study_core_tithi
 eq(r.raw_match,[0,7,13,14].includes(Math.floor(h/2)%15))
}
eq(mart.evaluate({...ctx(0,0,0),activity:{id:'study'}},{fields:'vedic_study_core_tithi'}).results.vedic_study_core_tithi.reason,'activity_not_applicable')
const dnew=dip.evaluate(ctx(0,0,0),{fields:['siddha_tithi','vara_pravritti','varavela','kulika_day','kulika_night']});eq(Object.values(dnew.results).every(x=>x.status==='unavailable'),true)
const DV=require('../runtime/dipaka-vara.cjs')
const dc=(w)=>({policy:DV.POLICY,axis:'model_day',source:'synthetic fixture',cycles:[{sunrise:'-1',sunset:'-1/2',next_sunrise:'0',weekday:(w+6)%7},{sunrise:'0',sunset:'1/2',next_sunrise:'1',weekday:w},{sunrise:'1',sunset:'3/2',next_sunrise:'2',weekday:(w+1)%7}]})
for(let w=0;w<7;w++)for(let t=0;t<30;t++){
 const o={dipakaVara:dc(w),fields:['siddha_tithi','krakaca_tithi','varavela','kulika_day','kulika_night']},z=dip.evaluate(ctx(w,2*t,0),o).results
 eq(z.siddha_tithi.raw_match,[5,3,2,6,4][t%5]===w);eq(z.krakaca_tithi.raw_match,t%15===11-w);eq(z.varavela.value,[4,7,2,5,8,3,6][w]);eq(z.kulika_day.value,14-2*w);eq(z.kulika_night.value,13-2*w)
}
const near={...ctx(0,0,0),day:'143/144'};eq(DV.resolve(near,{dipakaVara:dc(0)}).index,1);eq(DV.resolve({...near,day:'79/80'},{dipakaVara:dc(0)}).index,1)
const nonuniform={policy:DV.POLICY,axis:'model_day',source:'synthetic fixture',cycles:[{sunrise:'-1',sunset:'-1/2',next_sunrise:'0',weekday:6},{sunrise:'0',sunset:'11/24',next_sunrise:'25/24',weekday:0}]};eq(DV.resolve({day:'1/2',day_axis:'model_day'},{dipakaVara:nonuniform}).closing_offset_days,'-17/384')
fail(()=>DV.resolve(near,{dipakaVara:{...dc(0),axis:'julian_date_ut'}}))
for(let i=0;i<27;i++)for(let j=0;j<27;j++){
 const c={frame,longitudes:{sun:str(Q(40*i+1,3)),moon:str(Q(40*j+1,3))}};eq(mart.evaluate(c,{fields:'solar_relative_avoidance'}).results.solar_relative_avoidance.raw_match,[4,6,7,9,13,14,17,18,20,21,22,23,24].includes((j-i+27)%27))
}
const ds=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':['siddha_tithi','varavela']},ruleInputs:{'muhurta-dipaka':{dipakaVara:dc(0)}},ruleContext:{ruleIdentities:true}});const dr=R.evaluateContext(ctx(0,0,0),ds);eq(dr.rulesByProvider['muhurta-dipaka'].results.varavela.value,4);eq(dr.ruleIdentitiesByProvider['muhurta-dipaka'].siddha_tithi.dependencies,['tithi_class','dipaka_vara'])
const ids=['atharvana','muhurta-cintamani','muhurta-martanda','muhurta-dipaka','vidyamadhaviya','muhurta-kalpadruma','muhurta-mala','muhurta-padavi-purushottama','muhurta-padavi-subrahmanya','muhurta-darpana']
const selector=R.select({rules:ids,ruleFields:{atharvana:['tithi','karana'],'muhurta-cintamani':['siddha_tithi','visa'],'muhurta-martanda':'all'},ruleContext:{ruleIdentities:true,activity:{id:'coronation',nature:'sharp'},coordinate_origin:'geocentric',calendar_policy:'explicit_test'}})
const run=c=>R.evaluateContext(c,selector)
const a=run(ctx(6,37,8)),b=run({...ctx(6,37,8),longitudes:{sun:'251',moon:'114'}})
const x=a.ruleIdentitiesByProvider,y=b.ruleIdentitiesByProvider
eq(Object.keys(a.rulesByProvider),ids)
eq(R.compareRecords(x.atharvana['tithi.siddhartha_match'],x['muhurta-cintamani'].siddha_tithi),'agreement')
eq(R.compareRecords(x['muhurta-martanda'].nakshatra_nature,y['muhurta-martanda'].nakshatra_nature),'agreement')
eq(x['muhurta-martanda'].nakshatra_nature.snapshot_input_key===y['muhurta-martanda'].nakshatra_nature.snapshot_input_key,false)
eq(R.compareRecords(x['muhurta-cintamani'].visa,x.vidyamadhaviya.visa_triple),'different_semantics')
eq(R.compareRecords(x['muhurta-martanda'].nakshatra_nature,run(ctx(6,37,9)).ruleIdentitiesByProvider['muhurta-martanda'].nakshatra_nature),'input_difference')
const changed=R.evaluateContext(ctx(6,37,8),R.select({rules:'muhurta-martanda',ruleFields:'activity_nakshatra_match',ruleContext:{ruleIdentities:true,activity:{id:'coronation',nature:'soft'},coordinate_origin:'geocentric'}}))
eq(R.compareRecords(x['muhurta-martanda'].activity_nakshatra_match,changed.ruleIdentitiesByProvider['muhurta-martanda'].activity_nakshatra_match),'input_difference')
eq(a.rulesByProvider['muhurta-martanda'].results.nakshatra_nature.value,'sharp')
eq(a.rulesByProvider['muhurta-dipaka'].results.coronation_rikta_exclusion.raw_match,true)
eq(a.rulesByProvider.vidyamadhaviya.results.visa_triple.raw_match,false)
fail(()=>R.select({rules:'muhurta-martanda',ruleContext:{activity:{id:1}}}))
fail(()=>R.select({rules:'muhurta-dipaka',ruleFields:'unverified'}))
const chart=K.chart({model:'lagadha',day:'915/62',chartType:'D9',rules:ids,ruleContext:{sunrise:{start:'14',end:'15',weekday:5,source:'synthetic fixture'},ruleIdentities:true,activity:{id:'study',nature:'soft'}},diagnostics:true})
eq(chart.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(Object.keys(chart.rulesByProvider),ids)
eq(chart.rulesByProvider['muhurta-dipaka'].results.coronation_rikta_exclusion.reason,'activity_not_applicable')
const base=K.chart({model:'lagadha',day:'915/62',chartType:'D9',diagnostics:true})
const empty=K.chart({model:'lagadha',day:'915/62',chartType:'D9',rules:ids,ruleFields:Object.fromEntries(ids.map(id=>[id,[]])),diagnostics:true})
eq(empty.diagnostics.vm_steps,base.diagnostics.vm_steps)
console.log('PASS '+checks+' classical rule, identity and shared chart assertions; sample '+chart.diagnostics.vm_calls+' VM calls / '+chart.diagnostics.vm_steps+' steps')
