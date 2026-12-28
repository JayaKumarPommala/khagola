'use strict'
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs')
const {Q,add,sub,mul,div,cmp,str}=F
const POLICY='dipaka_vara_pravritti_1_7_scaled_span'
const unavailable=reason=>({status:'unavailable',reason})
function resolve(c,o={}){
 const input=o.dipakaVara
 if(input==null||c.day==null)return unavailable('explicit_dipaka_vara_geometry_required')
 if(!input||typeof input!=='object'||Array.isArray(input)||input.policy!==POLICY||input.axis!==(c.day_axis??'model_day')||typeof input.source!=='string'||!input.source.trim()||!Array.isArray(input.cycles)||input.cycles.length<2||input.cycles.length>8)throw Error('explicit scaled Dipaka policy, same axis, source and 2..8 cycles required')
 const rows=input.cycles.map(x=>{
  if(!x||typeof x!=='object'||!Number.isInteger(x.weekday)||x.weekday<0||x.weekday>6)throw Error('invalid Dipaka weekday cycle')
  const r=q(x.sunrise),s=q(x.sunset),n=q(x.next_sunrise),span=sub(n,r)
  if(cmp(r,s)>=0||cmp(s,n)>=0)throw Error('Dipaka sunrise/sunset order')
  if(cmp(span,Q(2))>0)return null
  const D=sub(s,r),N=sub(n,s),offset=sub(mul(Q(19,80),span),div(N,Q(2)))
  return {r,n,w:x.weekday,b:add(n,offset),offset}
 })
 if(rows.some(x=>x===null))return unavailable('dipaka_span_exceeds_profile_limit')
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  if(cmp(a.n,b.r)!==0||b.w!==(a.w+1)%7||cmp(a.b,b.b)>=0)throw Error('noncontiguous or nonmonotonic Dipaka cycles')
 }
 const t=q(c.day)
 // If a physical enclosing sunrise was supplied, it must agree with the
 // observation sequence at that instant; shifted weekday need not agree.
 if(c.sunrise){const x=rows.find(z=>cmp(t,z.r)>=0&&cmp(t,z.n)<0)
  if(x&&(cmp(x.r,q(c.sunrise.start))!==0||cmp(x.n,q(c.sunrise.end))!==0||x.w!==c.sunrise.weekday))throw Error('Dipaka cycles conflict with supplied sunrise')
 }
 for(let i=1;i<rows.length;i++)if(cmp(t,rows[i-1].b)>=0&&cmp(t,rows[i].b)<0)return {status:'determined',index:rows[i].w,start:str(rows[i-1].b),end:str(rows[i].b),closing_offset_days:str(rows[i].offset),policy:POLICY,source:input.source,source_tier:'digital_transcription_provisional'}
 return unavailable('outside_observed_dipaka_vara_intervals')
}
module.exports={resolve,POLICY}
