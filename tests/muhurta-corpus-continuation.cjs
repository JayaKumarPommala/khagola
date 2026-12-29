'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),O=require('../runtime/muhurta-operators.cjs'),Y=require('../runtime/muhurta-yoga-window.cjs'),DV=require('../runtime/dipaka-vara.cjs')
const frame='conventional_equal_sidereal',m=M.create('muhurta-mala'),d=M.create('muhurta-dipaka'),b=M.create('muhurta-martanda')
let count=0,category='',counts={}
const eq=(x,y)=>{A.deepEqual(x,y);count++;counts[category]=(counts[category]??0)+1}
const fail=f=>{A.throws(f);count++;counts[category]=(counts[category]??0)+1}
const run=(p,k,c,o={})=>p.evaluate({frame,...c},{fields:k,...o}).results[k]
const phase=t=>({elongation_deg:String(t*12+1)})
const star=i=>F.str(F.Q(40*i+1,3))
const week=w=>({day:'1/2',day_axis:'model_day',sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'}})
const natal=i=>({index:i,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const star28=i=>({index:i,convention:'ashvini_first_28_abhijit_after_uttarashadha',source:'synthetic explicit 28-star classification'})
category='mala_tables'
for(let t=0;t<30;t++){
 const c={phase:phase(t)}
 eq(run(m,'paksha_randhra_exclusion',c).raw_match,[3,5,7,8,11,13].includes(t%15))
 eq(run(m,'parva_tithi_core_exclusion',c).raw_match,[14,22,28,29].includes(t))
 for(let w=0;w<7;w++){
  eq(run(m,'amrita_nanda_weekday_match',{...c,...week(w)}).raw_match,[0,2].includes(w)&&t%5===0)
  eq(run(m,'amrita_bhadra_weekday_match',{...c,...week(w)}).raw_match,[1,5].includes(w)&&t%5===1)
 }
 for(let s=0;s<12;s++){
  eq(run(m,'solar_dagdha',{...c,longitudes:{sun:String(30*s+1)}}).raw_match,[5,3,7,5,9,7,11,9,1,11,3,1][s]===t%15)
  eq(run(m,'ghata_tithi',c,{janmaRashi:natal(s)}).raw_match,[0,4,1,1,2,4,3,0,2,3,2,4][s]===t%5)
 }
}
eq(run(m,'ghata_tithi',{phase:phase(0)}).status,'unavailable')
eq(run(m,'solar_dagdha',{longitudes:{sun:'0'},phase:phase(5),angular_error_deg:{sun:'1/3600'}}).status,'underdetermined')
category='pushkara_and_siddhi'
const sid=[[0,7,11,12,18,20,25],[3,4,7,16,21],[0,2,8,25],[2,3,4,12,16],[0,6,7,16,26],[0,6,16,21,26],[3,14,21]]
for(let w=0;w<7;w++)for(let n=0;n<27;n++){
 const c={...week(w),nakshatra:{index:n}}
 eq(run(m,'sarvartha_siddhi_weekday_star',c).raw_match,sid[w].includes(n))
 for(let t=0;t<5;t++){
  const z={...c,phase:phase(t)},common=[0,2,6].includes(w)&&t===1
  eq(run(m,'tripushkara_match',z).raw_match,common&&[2,6,11,15,20,24].includes(n))
  eq(run(m,'dvipushkara_match',z).raw_match,common&&[4,13,22].includes(n))
 }
}
eq(run(m,'tripushkara_match',{...week(0),phase:phase(1)}).status,'unavailable')
eq(run(m,'tripushkara_match',{...week(1),phase:phase(1)}).raw_match,false)
eq(run(m,'tripushkara_match',{...week(0),phase:{elongation_deg:'12',elongation_error_deg:'1/3600'},nakshatra:{index:2}}).status,'underdetermined')
eq(O.conjunction([{admitted:[0,1],target:[1]},{admitted:[0],target:[1]}]),[0])
eq(O.conjunction([{admitted:[0,1],target:[1]},{admitted:[1],target:[1]}]),[0,1])
eq(O.conjunction([{admitted:null,target:[1]},{admitted:[1],target:[1]}]),null)
category='cyclic'
for(let w=0;w<7;w++)for(let i=0;i<28;i++)eq(run(m,'anandadi_ordinal',week(w),{explicitStar28:star28(i)}).value,(i-4*w+28)%28+1)
eq(run(m,'anandadi_ordinal',{...week(0),nakshatra:{index:21}}).status,'unavailable')
eq(run(m,'anandadi_ordinal',week(0),{explicitStar28:{...star28(21),convention:'equal_sidereal_27_no_abhijit_v1'}}).status,'unavailable')
fail(()=>run(m,'anandadi_ordinal',week(0),{explicitStar28:star28(28)}))
for(let s=0;s<27;s++)for(let n=0;n<27;n++)eq(run(m,'ravi_yoga_raw_match',{longitudes:{sun:star(s),moon:star(n)}}).raw_match,[3,5,8,9,12,19].includes((n-s+27)%27))
category='yoga'
for(let i=0;i<27;i++){
 const n=({0:3,5:6,8:5,9:6,12:9,14:3})[i]??0,end=i===18?F.Q(1,2):F.Q(n,60)
 const yogaTransit={policy:Y.POLICY,frame,axis:'model_day',index:i,start:'0',end:'1',source:'synthetic',eventsComplete:true}
 for(const t of [F.Q(0),end,F.Q(999,1000)]){
  const r=run(m,'yoga_initial_window',{day:F.str(t),day_axis:'model_day',longitudes:{sun:'0',moon:star(i)}},{yogaTransit})
  eq(r.raw_match,F.cmp(t,end)<0);eq(r.duration_days,F.str(end))
 }
}
category='transits'
const tables={sun:[3,6,10,11],moon:[1,3,6,7,10,11],mars:[3,6,11],mercury:[2,4,6,8,10,11],jupiter:[2,5,7,9,11],venus:[1,2,3,4,5,8,9,11,12],saturn:[3,6,11]}
for(const p of [d,b])for(const [body,table] of Object.entries(tables)){
 const targets=p===b&&['mars','saturn'].includes(body)?[3,6,10,11]:table
 for(let a=0;a<12;a++)for(let s=0;s<12;s++){
  const c={longitudes:{},planet_positions:{lagna:{longitude_deg:String(30*((a+5)%12)+1),source:'synthetic ascendant'}}},lon=String(30*s+1)
  if(body==='sun'||body==='moon')c.longitudes[body]=lon
  else c.planet_positions[body]={longitude_deg:lon,source:'supplied'}
  const r=run(p,'gochara_'+body+'_raw_match',c,{janmaRashi:natal(a)})
  eq(r.raw_match,targets.includes((s-a+12)%12+1));eq(r.effective_match,null)
 }
}
for(let h=1;h<=12;h++)for(let t=0;t<30;t++)eq(run(b,'gochara_moon_bright_additional_match',{longitudes:{moon:String(30*(h-1)+1)},phase:phase(t)},{janmaRashi:natal(0)}).raw_match,[2,5,9].includes(h)&&t<15)
eq(run(d,'gochara_moon_raw_match',{longitudes:{moon:'1'},planet_positions:{lagna:{longitude_deg:'1',source:'supplied'}}}).status,'unavailable')
eq(run(d,'gochara_mars_raw_match',{planet_positions:{mars:{longitude_deg:'60',source:'mean_rotor'}}},{janmaRashi:natal(0)}).status,'unavailable')
eq(run(d,'gochara_moon_raw_match',{longitudes:{moon:'30'},angular_error_deg:{moon:'1/3600'}},{janmaRashi:natal(0)}).status,'underdetermined')
category='activity'
const cycles=w=>({policy:DV.POLICY,axis:'model_day',source:'synthetic',cycles:[-1,0,1].map(i=>({sunrise:String(i),sunset:F.str(F.add(F.Q(i),F.Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
for(const [id,ns,ws] of [['boat_travel',[0,4,6,7,10,12,13,16,19,21,22,24,26],[0,4,5]],['trade',[0,4,6,7,12,13,14,16,21,22,23,26],[0,2,6]]]){
 for(let n=0;n<27;n++)eq(run(d,id+'_nakshatra_match',{nakshatra:{index:n},activity:{id}}).raw_match,ns.includes(n))
 for(let w=0;w<7;w++)eq(run(d,id==='_none'?'unused':id+(id==='trade'?'_weekday_exclusion':'_weekday_match'),{day:'1/2',activity:{id}},{dipakaVara:cycles(w)}).raw_match,ws.includes(w))
 for(let t=0;t<30;t++)eq(run(d,id+'_rikta_exclusion',{phase:phase(t),activity:{id}}).raw_match,t%5===3)
}
category='integration'
const sel=R.select({rules:['muhurta-mala','muhurta-dipaka','muhurta-martanda'],ruleFields:{'muhurta-mala':['tripushkara_match','anandadi_ordinal','ghata_tithi'],'muhurta-dipaka':['gochara_moon_raw_match'],'muhurta-martanda':['gochara_moon_bright_additional_match']},ruleInputs:{'muhurta-mala':{explicitStar28:star28(21),janmaRashi:natal(0)},'muhurta-dipaka':{janmaRashi:natal(0)},'muhurta-martanda':{janmaRashi:natal(0)}},ruleContext:{ruleIdentities:true}})
const result=R.evaluateContext({...week(0),frame,phase:phase(1),longitudes:{moon:'30'},nakshatra:{index:2}},sel)
const ids=result.ruleIdentitiesByProvider
eq(ids['muhurta-mala'].anandadi_ordinal.value,22);eq(ids['muhurta-mala'].tripushkara_match.value,true)
eq(ids['muhurta-mala'].tripushkara_match.source_witness_id,'dli_2015_312413')
eq(ids['muhurta-dipaka'].gochara_moon_raw_match.value,false);eq(ids['muhurta-martanda'].gochara_moon_bright_additional_match.value,true)
eq(ids['muhurta-mala'].anandadi_ordinal.dependencies,['vara','explicit_star28'])
eq(M.manifest('muhurta-mala').outputs.tripushkara_match.source_witness_id,'dli_2015_312413')
for(const p of [m,d,b])for(const k of p.fields('all').filter(k=>k.startsWith('gochara_')||['tripushkara_match','dvipushkara_match','anandadi_ordinal','ravi_yoga_raw_match'].includes(k)))eq(p.fields().includes(k),false)
console.log('PASS '+count+' corpus continuation assertions '+JSON.stringify(counts))
