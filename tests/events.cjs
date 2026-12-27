'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs')
const {createSS}=require('../runtime/ss-luminaries.cjs')
const {stream,classifyBrackets,lunations}=require('../runtime/events.cjs')
const {classifyLunation}=require('../runtime/provider-audit.cjs')
const {simulate,summary}=require('../tools/ss-event-scan.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(fn){assert.throws(fn);checks++}
const point=x=>({lower:String(x),upper:String(x)})
const interval=(l,h)=>({lower:String(l),upper:String(h)})
// Linear exact provider deliberately independent of SS.
const p={id:'linear-test',witness:'test',frame:'test',axis:'test',streams:{
 conjunction:{spacing:F.Q(30),angle:t=>t,speed:[F.Q(1),F.Q(1)]},
 ingress:{spacing:F.Q(15),angle:t=>t,speed:[F.Q(1),F.Q(1)]}
}}
const c=stream(p,'conjunction','-30','60'),s=stream(p,'ingress','-30','60')
eq(c.events.map(e=>e.lower),['-30','0','30','60'])
eq(s.events.map(e=>e.lower),['-30','-15','0','15','30','45','60'])
eq(lunations(c,s).rows.map(r=>r.count),[2,2,2])
eq(lunations(c,{...s,eventsComplete:false}).status,'unavailable')
fail(()=>lunations(c,{...s,axis:'other'}))
fail(()=>lunations(c,{...s,events:s.events.filter((_,i)=>i!==2)}))
fail(()=>stream(p,'ingress','1','0'))
fail(()=>stream(p,'ingress','0','1',{tolerance:'0'}))
// Exact coincidence follows [start,end); overlap with either root bracket is uncertain.
for(const dates of [[],['0'],['30'],['0','29','30'],['-1','0','29','30','31']]){
 const a=classifyBrackets(point(0),point(30),dates.map(point))
 const b=classifyLunation({start:'0',end:'30',ingresses:dates,eventsComplete:true})
 eq(a.count,b.count);eq(a.kind,b.kind)
}
eq(classifyBrackets(interval(0,1),interval(30,31),[point(0)]).count_bounds,[0,1])
eq(classifyBrackets(interval(0,1),interval(30,31),[point(30)]).status,'underdetermined')
eq(classifyBrackets(interval(0,1),interval(30,31),[point(1),point(31)]).count,1)
eq(classifyBrackets(point(0),point(30),[point(30)]).count,0)
fail(()=>classifyBrackets(interval(0,1),interval(1,2),[]))
fail(()=>classifyBrackets(point(0),point(30),[interval(2,1)]))
fail(()=>createSS('unknown'))
// Source origin fixtures: mean phases and apses at native Kali origin.
for(const witness of ['GRETIL_NUMBER_WORDS','RANGANATHA_RECURRENCE']){
 const ss=createSS(witness),z=ss.positions('0')
 eq(F.str(z.sun.mean),'0');eq(F.str(z.moon.mean),'0')
 eq(F.str(z.sun.aps),'7713/100');eq(F.str(z.moon.aps),'90')
 eq(F.cmp(ss.streams.ingress.speed[0],F.Q(0))>0,true)
 eq(F.cmp(ss.streams.conjunction.speed[0],F.Q(0))>0,true)
 // Native 1983 and 2028 cases; root widths, signs and count ownership.
 for(const [from,through,ordinal] of [[1983,1983,'62880'],[2028,2029,'63448']]){
  const r=simulate({from,through,witness}),row=r.lunations.find(x=>x.ordinal===ordinal)
  eq(row.kind,'two_ingress');eq(row.count_bounds,[2,2])
  for(const st of [r.conjunctions,r.ingresses])for(const e of st.events){
   eq(F.cmp(F.sub(F.parse(e.upper),F.parse(e.lower)),F.parse(r.tolerance_days))<=0,true)
   eq(F.cmp(F.parse(e.residual_lower_deg),F.Q(0))<=0,true)
   eq(F.cmp(F.parse(e.residual_upper_deg),F.Q(0))>=0,true)
   eq(F.str(F.sub(st.kind==='ingress'?ss.streams.ingress.angle(F.parse(e.lower)):ss.streams.conjunction.angle(F.parse(e.lower)),F.mul(F.Q(e.ordinal),ss.streams[st.kind].spacing))),e.residual_lower_deg)
  }
  eq(summary(r).counts.underdetermined,0)
 }
}
console.log('PASS '+checks+' event-stream assertions')
