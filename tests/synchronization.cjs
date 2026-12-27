'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs')
const S=require('../runtime/synchronization.cjs')
const A=require('../runtime/atharvana.cjs')
const {checkPosition}=require('../runtime/provider-audit.cjs')
const {createDiagnostics}=require('../runtime/diagnostics.cjs')
const {model,run}=require('../compiler/svm.cjs')
const sky=model('sky')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const {Q,parse,add,sub,mul,mod,str}=F
const frame='lahiri_sidereal',base={frame,axis:'julian_date_ut',coordinate_origin:'geocentric',source:'test reference'}
const ref=(day,sun,moon,extra={})=>({...base,day,sun,moon,...extra})
// All 108 pada boundaries, exact and immediately on either side.
// Independently check the existing 27-sector and D9 index conventions.
for(let i=0;i<108;i++){
 const angle=Q(10*i,3),before=mod(sub(angle,Q(1,1000000)),Q(360)),after=mod(add(angle,Q(1,1000000)),Q(360))
 for(const [x,k] of [[angle,i],[before,(i+107)%108],[after,i]]){
  const r=S.classify([Q(0),x])
  eq(r.pada.global_index,k);eq(r.pada.index,k%4+1);eq(r.nakshatra.index,Math.floor(k/4))
  const d=createDiagnostics(true)
  checkPosition({status:'known',longitude_deg:str(x),nakshatra:{index:Math.floor(k/4),pada:k%4+1,fraction:str(F.div(mod(x,Q(40,3)),Q(40,3)))},vargas:{D9:k%12}},d)
  eq(d.report().events.every(e=>e.ok),true)
  const v=run(sky,[3,...x.map(String),32]);eq(v.status,0);eq(Number(v.output[3]),Math.floor(k/4));eq(Number(v.output[4]),k%4+1);eq(Number(v.output[12]),k%12)
 }
}
for(let h=0;h<60;h++){
 const x=Q(h*6),r=S.classify([Q(0),x])
 eq(r.half_tithi.index,h);eq(r.tithi.index,Math.floor(h/2)+1)
 for(const angle of [x,mod(sub(x,Q(1,1000000)),Q(360)),mod(add(x,Q(1,1000000)),Q(360))]){const v=run(sky,[1,0,1,...angle.map(String)]),host=S.classify([Q(0),angle]);eq(v.status,0);eq(Number(v.output[2]),host.tithi.index);eq(Number(v.output[3]),host.half_tithi.index)}
 eq(S.boundary(x,Q(6),Q(1,1000000)).status,'underdetermined')
 const a=A.evaluate({phase:{half_tithi_index:h,elongation_deg:str(x),elongation_error_deg:'1/1000000'}},{fields:['karana','deity','tithi']}).results
 eq(a.karana.status,'underdetermined');eq(a.deity.status,'underdetermined');eq(a.tithi.status,h%2?'determined':'underdetermined')
}
const p={id:'linear',positions(day){const t=parse(day);return {sun:str(mod(t,Q(360))),moon:str(mod(mul(t,Q(13)),Q(360)))}}}
const a=ref('1','350','351')
const cal=S.synchronize(p,a),z=cal.at('2')
eq(z.sun,'351');eq(z.moon,'4');eq(S.compare(cal.at('1'),a).residual_deg,{sun:'0',moon:'0',elongation:'0'})
eq(S.compare(z,ref('2','351','4')).matches,{half_tithi:true,tithi:true,nakshatra:true,pada:true})
fail(()=>S.compare(z,ref('3','351','4')))
fail(()=>S.compare(z,ref('2','351','4',{frame:'tropical'})))
fail(()=>S.compare(z,ref('2','351','4',{coordinate_origin:'topocentric'})))
fail(()=>S.reference(ref('2','360','0')))
fail(()=>S.reference(ref('2','0','0',{axis:'TT'})))
fail(()=>S.reference(ref('2','0','0',{angular_error_deg:{sun:'-1',moon:'0'}})))
eq(S.compare(ref('2','359','359'),ref('2','1','1')).residual_deg,{sun:'-2',moon:'-2',elongation:'0'})
const d=createDiagnostics(true),comp=S.compare(ref('2','0','222',{angular_error_deg:{sun:'0',moon:'1/100'}}),ref('2','0','225'),d)
eq(comp.certainty.half_tithi,'underdetermined');eq(comp.certainty.tithi,'determined')
eq(d.report().events[0].near_karana_boundary,true)
eq(JSON.stringify(d.report()).includes('222'),false)
const tara=A.evaluate({frame,nakshatra:{index:8,status:'underdetermined'}},{fields:'tara',natalNakshatra:{index:0,frame}}).results.tara
eq(tara.status,'underdetermined')
fail(()=>checkPosition({status:'known',longitude_deg:'117',nakshatra:{index:8,pada:3,fraction:'31/40'},vargas:{D9:11}},createDiagnostics(true)))
console.log('PASS '+checks+' synchronization and angular-boundary assertions')
