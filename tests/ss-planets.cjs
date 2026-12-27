'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs')
const R=require('../runtime/ss-planet-reference.cjs')
const {create}=require('../runtime/ss-planets.cjs')
const {model,run}=require('../compiler/svm.cjs')
const {createDiagnostics}=require('../runtime/diagnostics.cjs')
const {Q,parse,str,mod,sub,add,abs,cmp}=F
let checks=0,maxLongitude=0,maxStage=0
function eq(a,b){assert.deepEqual(a,b);checks++}
const dist=(a,b)=>abs(sub(mod(add(sub(a,b),Q(180)),Q(360)),Q(180)))
const num=x=>Number(x[0]*1000000000000000n/x[1])/1e15
const ids=Object.keys(R.PLANETS)
const points=['0','-1/2','161/86400000','50569286171/27000','181194542453/100000']
for(let i=0;i<180;i++)points.push(str(Q((i-90)*123456789+137,10000)))
for(let i=0;i<181;i++)points.push(str(Q(1872936000+(i-90)*1073,1000)))
const printed={mars:Q(795,4),mercury:Q(4697,20),jupiter:Q(5651,60),venus:Q(3415,12),saturn:Q(3631,30)}
for(const w of ['GRETIL_NUMBER_WORDS','RANGANATHA_RECURRENCE']){
 const p=create(w),r=R.create(w)
 for(const day of points){
  const s=p.snapshot(day,null,null)
  for(const b of ids){
   const exact=r.trace(day,b),delta=dist(parse(s.positions[b].longitude),exact.longitude),e=num(delta)
   if(cmp(delta,Q(1,500))>0)throw Error('longitude bound '+w+' '+b+' '+day+' '+e)
   checks++;maxLongitude=Math.max(maxLongitude,e)
   for(let j=0;j<4;j++){const delta=abs(sub(parse(s.planet_details[b].stages_deg[j]),exact.stages[j])),e=num(delta);if(cmp(delta,Q(1,500))>0)throw Error('stage bound '+w+' '+b+' '+day+' '+j+' '+e);checks++;maxStage=Math.max(maxStage,e)}
  }
  eq(str(dist(parse(s.positions.rahu.longitude),parse(s.positions.ketu.longitude))),'180')
 }
 const d=createDiagnostics(true),s=p.snapshot('181194542453/100000',null,d)
 for(const b of ids)eq(cmp(dist(parse(s.positions[b].longitude),printed[b]),Q(3,60))<=0,true)
 eq(d.report().events.filter(e=>e.event==='invariant'&&!e.ok).length,0)
 eq(d.report().events.filter(e=>e.event==='vm'&&e.program==='ss-planet').length,5)
}
const prog=model('surya-siddhanta')
const indices={mars:[4,24,34,0],mercury:[6,26,36,8],jupiter:[10,28,38,0],venus:[12,30,40,14],saturn:[16,32,42,0]}
for(const day of ['0','-1','1','1811945','1872936']){
 const r=run(prog,[day,1]);eq(r.status,0)
 for(const [b,ix] of Object.entries(indices)){
  const p=R.phases(day,b)
  for(const [i,k] of ['mean','aps','node','sighrocca'].entries()){
   const slot=ix[i],x=Q(BigInt(r.output[slot])*360n,BigInt(r.output[slot+1]))
   eq(str(dist(x,p[k])),'0')
  }
 }
}
eq(str(R.phases('0','mercury').node),'522/25')
console.log('PASS '+checks+' SS full-planet numerical/source assertions; max longitude '+maxLongitude+' deg, max stage '+maxStage+' deg')
