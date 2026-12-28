'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs'),C=require('../runtime/rule-certainty.cjs'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const K=require('../runtime/sky.cjs'),{createDiagnostics}=require('../runtime/diagnostics.cjs')
const {Q,str,mod,add,sub}=F
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const dip=M.create('muhurta-dipaka'),frame='conventional_equal_sidereal'
const pairs=[6,4,8,6,10,8,12,10,2,12,4,2]
function context(sun,e,errors,frameName=frame){
 const s=F.parse(sun),a=F.parse(e),h=Number(F.floor(F.div(a,Q(6))))
 return {day:'1/2',day_axis:'model_day',frame:frameName,coordinate_origin:'geocentric',longitudes:{sun,moon:str(mod(add(s,a),Q(360)))},phase:{elongation_deg:e,half_tithi_index:h,tithi_30:Math.floor(h/2)+1},...(errors?{angular_error_deg:errors}:{})}
}
const evalRule=c=>dip.evaluate(c,{fields:'solar_dagdha'}).results.solar_dagdha
for(let sign=0;sign<12;sign++)for(let t=0;t<30;t++){
 const c=context(String(30*sign+15),String(12*t+6)),r=evalRule(c)
 eq(r.status,'determined');eq(r.raw_match,t%15+1===pairs[sign]);eq(r.effective_match,null)
}
for(let sign=0;sign<12;sign++){
 const b=Q(30*sign),eps=Q(1,1000000),prev=(sign+11)%12
 for(const [s,i] of [[str(mod(sub(b,eps),Q(360))),prev],[str(b),sign],[str(add(b,eps)),sign]])eq(C.solarRashis(context(s,'6')),[i])
 for(let t=0;t<30;t++){
  const c=context(str(b),String(12*t+6),{sun:'1/1000000',moon:'0'}),r=evalRule(c)
  eq(C.solarRashis(c),[prev,sign].sort((a,b)=>a-b))
  const a=t%15+1===pairs[prev],z=t%15+1===pairs[sign]
  eq(r.status,a===z?'determined':'underdetermined');eq(r.raw_match,a===z?a:null)
 }
}
for(let sign=0;sign<12;sign++)for(let t=0;t<30;t++){
 const c=context(String(30*sign+15),String(12*t),{sun:'0',moon:'1/1000000'}),r=evalRule(c)
 const a=(t+29)%30%15+1===pairs[sign],b=t%15+1===pairs[sign]
 eq(r.status,a===b?'determined':'underdetermined');eq(r.raw_match,a===b?a:null)
}
eq(evalRule(context('0','0',{sun:'360',moon:'360'})).status,'underdetermined')
eq(evalRule(context('0','6',{sun:'360',moon:'0'})).status,'underdetermined')
eq(evalRule(context('15','66',null,'tropical')).status,'unavailable')
eq(evalRule({...context('15','66'),longitudes:{}}).status,'unavailable')
eq(evalRule({...context('15','66'),phase:null}).status,'unavailable')
fail(()=>C.solarRashis({...context('15','66'),longitudes:{sun:'360'}}))
fail(()=>C.solarRashis({...context('15','66'),angular_error_deg:{sun:'-1'}}))
const sel=R.select({rules:'muhurta-dipaka',ruleFields:'solar_dagdha',ruleContext:{ruleIdentities:true,coordinate_origin:'geocentric'}})
const rec=c=>R.evaluateContext(c,sel).ruleIdentitiesByProvider['muhurta-dipaka'].solar_dagdha
const a=rec(context('15','66')),b=rec(context('16','67')),c=rec(context('45','66'))
eq(a.dependencies,['solar_rashi','tithi15'])
eq(a.value,true);eq(R.compareRecords(a,b),'agreement');eq(a.snapshot_input_key===b.snapshot_input_key,false)
eq(R.compareRecords(a,c),'input_difference')
eq(R.compareRecords(a,rec(context('15','66',null,'lahiri_sidereal'))),'incompatible_context')
eq(rec({...context('15','66'),longitudes:{}}).inputs_complete,false)
const d=createDiagnostics(true);dip.evaluate(context('15','66'),{fields:'solar_dagdha'},d)
eq(d.report().vm_calls,1)
const no=createDiagnostics(true);dip.evaluate(context('15','66'),{fields:[]},no);eq(no.report().vm_calls,0)
const base=K.chart({model:'lagadha',day:'915/62',chartType:'D9',diagnostics:true})
const chart=K.chart({model:'lagadha',day:'915/62',chartType:'D9',rules:'muhurta-dipaka',ruleFields:'solar_dagdha',ruleContext:{ruleIdentities:true},diagnostics:true})
eq(chart.layers.planets,base.layers.planets)
eq(chart.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(chart.diagnostics.vm_calls-base.diagnostics.vm_calls,1)
eq(chart.rules.results.solar_dagdha.status,'determined')
console.log('PASS '+checks+' solar rashi/dagdha assertions; Lagadha fixture '+JSON.stringify({sun:chart.layers.planets.bodies.sun.longitude_deg,tithi:chart.panchanga.tithi.tithi,result:chart.rules.results.solar_dagdha.raw_match,vm_calls:chart.diagnostics.vm_calls,vm_steps:chart.diagnostics.vm_steps}))
