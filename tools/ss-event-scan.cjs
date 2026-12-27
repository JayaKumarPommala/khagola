'use strict'
// Repeatable research scan; intentionally not a birth-UI or SVM ISA change.
const {createSS}=require('../runtime/ss-luminaries.cjs')
const {stream,lunations}=require('../runtime/events.cjs')
const {jdn}=require('../runtime/birth-time.cjs')
const F=require('../runtime/rational.cjs')
function simulate({from=1900,through=2100,witness='GRETIL_NUMBER_WORDS',tolerance='1/86400'}={}){
 if(!Number.isSafeInteger(from)||!Number.isSafeInteger(through)||from<1||through>9998||from>through||through-from>500)throw Error('year range 1..9998, at most 501 years')
 // Research calendar mapping only: JD 588465.5 at native day zero.
 const start=String(jdn(BigInt(from),1n,1n)-588466n),end=String(jdn(BigInt(through+1),1n,1n)-588466n)
 const p=createSS(witness),conjunctions=stream(p,'conjunction',start,end,{tolerance}),ingresses=stream(p,'ingress',start,end,{tolerance}),r=lunations(conjunctions,ingresses)
 const counts={adhika:0,ordinary:0,two_ingress:0,multiple_ingress:0,underdetermined:0}
 for(const row of r.rows)counts[row.kind??row.status]++
 return {profile:p.id,witness,frame:p.frame,axis:p.axis,calendar_mapping:'proleptic Gregorian, nominal JD 588465.5 at native day zero; not certified physical UT',from,through,tolerance_days:tolerance,counts,conjunctions,ingresses,lunations:r.rows}
}
function date(event){const [n,d='1']=event.midpoint.split('/');return new Date((Number(n)/Number(d)+588465.5-2440587.5)*86400000).toISOString().replace('Z','')}
function summary(r){
 const rows=r.lunations,anomalies=rows.filter(x=>x.kind==='two_ingress'||x.kind==='multiple_ingress'||x.status==='underdetermined')
 const doubles=anomalies.map(row=>{
  const i=rows.indexOf(row),prev=rows.slice(0,i).reverse().find(x=>x.kind==='adhika'),next=rows.slice(i+1).find(x=>x.kind==='adhika')
  return {ordinal:row.ordinal,start:date(row.start),end:date(row.end),kind:row.kind,ingresses:row.included.map(e=>({date:date(e),target_deg:e.target_deg})),previous_zero_ingress:prev?{start:date(prev.start),months_before:Number(BigInt(row.ordinal)-BigInt(prev.ordinal))}:null,next_zero_ingress:next?{start:date(next.start),months_after:Number(BigInt(next.ordinal)-BigInt(row.ordinal))}:null}
 })
 let minimum=null,maximum=null
 for(const r of rows){
  const lo=F.sub(F.parse(r.end.lower),F.parse(r.start.upper)),hi=F.sub(F.parse(r.end.upper),F.parse(r.start.lower))
  if(!minimum||F.cmp(lo,minimum)<0)minimum=lo
  if(!maximum||F.cmp(hi,maximum)>0)maximum=hi
 }
 return {profile:r.profile,witness:r.witness,calendar_mapping:r.calendar_mapping,from:r.from,through:r.through,tolerance_days:r.tolerance_days,counts:r.counts,conjunction_count:r.conjunctions.events.length,ingress_count:r.ingresses.events.length,complete_lunations:rows.length,evaluations:r.conjunctions.evaluations+r.ingresses.evaluations,duration_envelope_days:minimum?[F.str(minimum),F.str(maximum)]:null,two_ingress_and_ambiguous:doubles}
}
module.exports={simulate,summary,date}
if(require.main===module){
 try{const [a='1900',b='2100',witness='GRETIL_NUMBER_WORDS',flag]=process.argv.slice(2);if(flag&&flag!=='--full')throw Error('expected --full');const r=simulate({from:Number(a),through:Number(b),witness});console.log(JSON.stringify(flag==='--full'?r:summary(r),null,2))}
 catch(e){console.error(e.message);process.exitCode=1}
}
