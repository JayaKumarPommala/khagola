'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs')
const m=M.create('muhurta-martanda'),frame='conventional_equal_sidereal'
const c=(n,day)=>({day,day_axis:'model_day',frame,nakshatra:{index:n},activity:{id:'marriage'}})
const ks=[50,24,30,40,14,21,30,20,32,30,20,18,21,20,14,14,10,14,56,24,20,10,10,18,16,24,30]
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
for(let n=0;n<27;n++){
 const x={start:'0',end:'1',index:n,frame,axis:'model_day',source:'synthetic',eventsComplete:true},k=ks[n]
 const run=t=>m.evaluate(c(n,t),{fields:'nakshatra_visha_interval',martandaNakshatraInterval:x}).results.nakshatra_visha_interval
 const a=run(F.str(F.Q(k,60)))
 eq(a.raw_match,true);eq(a.start,F.str(F.Q(k,60)));eq(a.duration_days,'1/15')
 eq(run(F.str(F.Q(k*2-1,120))).raw_match,false)
 if(k+4<60)eq(run(F.str(F.Q(k+4,60))).raw_match,false)
 else eq(run('1').status,'unavailable')
 const g=m.evaluate(c(n,'1/2'),{fields:['nakshatra_gana','nakshatra_nadi','marriage_nakshatra_match']}).results
 eq(g.nakshatra_gana.status,'determined');eq(g.nakshatra_nadi.status,'determined');eq(g.marriage_nakshatra_match.raw_match,[3,4,9,11,12,14,16,18,20,25,26].includes(n))
}
const x={start:'0',end:'30',axis:'model_day',source:'synthetic',month_basis:'amanta',boundary_policy:'start_inclusive_end_exclusive',eventsComplete:true}
for(const [ingresses,value] of [[[],'adhika'],[['0','30'],'ordinary'],[['0','15','30'],'kshaya']]){
 const z=m.evaluate(c(0,'1/2'),{fields:'lunation_ingress_classification',martandaLunation:{...x,ingresses}}).results.lunation_ingress_classification
 eq(z.value,value)
}
eq(m.evaluate(c(0,'1/2'),{fields:'lunation_ingress_classification',martandaLunation:{...x,eventsComplete:false,ingresses:[]}}).results.lunation_ingress_classification.status,'unavailable')
const sel=R.select({rules:['muhurta-martanda'],ruleFields:{'muhurta-martanda':'lunation_ingress_classification'},ruleInputs:{'muhurta-martanda':{martandaLunation:{...x,ingresses:['0','15']}}}})
eq(R.evaluateContext(c(0,'1/2'),sel).rulesByProvider['muhurta-martanda'].results.lunation_ingress_classification.value,'kshaya')
console.log('PASS '+checks+' Martanda interval and category checks')
