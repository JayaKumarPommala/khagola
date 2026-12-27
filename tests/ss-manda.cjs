'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs'),{create}=require('../runtime/ss-manda.cjs'),{createSS}=require('../runtime/ss-luminaries.cjs'),{createDiagnostics}=require('../runtime/diagnostics.cjs')
const K=require('../runtime/sky.cjs')
const {Q,parse,str,sub,mod,add,abs,cmp}=F
let checks=0,max=0
function eq(a,b){assert.deepEqual(a,b);checks++}
for(const witness of ['GRETIL_NUMBER_WORDS','RANGANATHA_RECURRENCE']){
 const p=create(witness),ref=createSS(witness)
 const points=Array.from({length:1001},(_,i)=>str(Q(1872936000+(i-500)*137,1000)))
 points.push('0','-1/2','-123456789/86400000','50569286171/27000')
 for(const day of points){
  const diag=createDiagnostics(true),s=p.snapshot(day,null,diag),e=ref.positions(day)
  for(const k of ['sun','moon']){
   const x=abs(sub(mod(add(sub(parse(s.positions[k].longitude),e[k].trueUnwrapped),Q(180)),Q(360)),Q(180)))
   eq(cmp(x,Q(1,100000))<=0,true);max=Math.max(max,Number(x[0])/Number(x[1]))
  }
 }
 const model=witness==='GRETIL_NUMBER_WORDS'?'ss-true-gretil':'ss-true-ranganatha'
 const r=K.create({model,epoch:{dateTime:'-003101-02-18T00:00:00',calendar:'julian',clock:'local_mean',earth:{longitude:'75.78'}}}).birth({
  birth:{dateTime:'2026-12-27T01:32:40-06:00'},earth:{latitude:'32.81',longitude:'-96.95'},
  chartType:['D1','D9'],rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],ruleFields:{atharvana:['vara','karana','muhurta'],'muhurta-cintamani':['siddha_tithi'],'siddhantic-yoga':['nitya_yoga']},
  ruleContext:{observerGeometry:{model:'ss-tabular',witness,ayanaSign:1}},diagnostics:true
 })
 eq(r.observerGeometry.status,'computed');eq(r.observerGeometry.sunrise.weekday,6)
 eq(r.rulesByProvider.atharvana.results.vara.index,6)
 eq(r.rulesByProvider.atharvana.results.karana.name,'Bālava')
 eq(r.layers.planets.angular_error_deg.moon,'1/100000')
 eq(r.panchanga.nakshatra.pada,3)
 eq(r.panchanga.tithi.elongation_error_deg,'1/50000')
 eq(r.charts.D9.unknown.includes('mars'),true)
 eq(r.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='ss-manda').length,1)
 eq(r.diagnostics.events.filter(e=>e.event==='invariant'&&!e.ok).length,0)
 console.log(model+' '+r.panchanga.tithi.elongation_deg+' '+r.diagnostics.vm_steps+' steps; sunrise '+r.observerGeometry.sunrise.weekday)
}
console.log('PASS '+checks+' fixed-point and true-luminary chart assertions; max angular deviation '+max+' deg')
