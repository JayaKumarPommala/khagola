'use strict'
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs')
const {Q,add,sub,mul,div,cmp,str}=F
const POLICY='dipaka_vara_pravritti_1_7_scaled_span'
const unavailable=reason=>({status:'unavailable',reason})
function resolve(c,o={}){
 const input=o.dipakaVara
 if(input==null||c.day==null)return unavailable('explicit_dipaka_vara_geometry_required')
 if(!input||typeof input!=='object'||Array.isArray(input)||input.policy!==POLICY||input.axis!==(c.day_axis??'model_day')||typeof input.source!=='string'||!input.source.trim()||!Array.isArray(input.cycles)||input.cycles.length<2||input.cycles.length>8)throw Error('explicit scaled Dipaka policy, same axis, source and 2..8 cycles required')
 if(input.eventsComplete===false||input.status==='underdetermined'||input.status==='unavailable')return unavailable('complete_exact_dipaka_cycles_required')
 const rows=input.cycles.map(x=>{
  if(!x||typeof x!=='object'||!Number.isInteger(x.weekday)||x.weekday<0||x.weekday>6)throw Error('invalid Dipaka weekday cycle')
  const errors=['sunrise_error_days','sunset_error_days','next_sunrise_error_days'].map(k=>q(x[k]??'0'))
  if(errors.some(e=>cmp(e,Q(0))<0))throw Error('negative Dipaka event uncertainty')
  const r=q(x.sunrise),s=q(x.sunset),n=q(x.next_sunrise),span=sub(n,r)
  if(cmp(r,s)>=0||cmp(s,n)>=0)throw Error('Dipaka sunrise/sunset order')
  if(cmp(span,Q(2))>0)return null
  const D=sub(s,r),N=sub(n,s),offset=sub(mul(Q(19,80),span),div(N,Q(2)))
  return {r,n,w:x.weekday,b:add(n,offset),offset,uncertain:errors.some(e=>cmp(e,Q(0))>0)||x.status==='underdetermined'||x.status==='unavailable'}
 })
 if(rows.some(x=>x===null))return unavailable('dipaka_span_exceeds_profile_limit')
 if(rows.some(x=>x.uncertain))return unavailable('exact_physical_cycle_boundaries_required')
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
// Explicit reconstruction: partition the physical day/night, but use the
// shifted weekday at the requested instant. Never move a sunrise or sunset.
const INTERVAL_POLICY='physical_partition_shifted_weekday_intersection'
const PARTS=Object.freeze({varavela_active:{n:8,part:'day'},kulika_day_active:{n:15,part:'day'},kulika_night_active:{n:15,part:'night'}})
function partitionState(c,o,key){
 const p=PARTS[key];if(!Object.hasOwn(PARTS,key))throw Error('unknown Dipaka interval')
 const x=o.dipakaVara
 if(x?.intervalPolicy==null)return unavailable('explicit_dipaka_interval_policy_required')
 if(x.intervalPolicy!==INTERVAL_POLICY)throw Error('unknown Dipaka interval policy')
 const v=resolve(c,o);if(v.status!=='determined')return v
 const t=q(c.day),row=x.cycles.find(z=>cmp(t,q(z.sunrise))>=0&&cmp(t,q(z.next_sunrise))<0)
 if(!row)return unavailable('enclosing_physical_cycle_required')
 const a=q(p.part==='day'?row.sunrise:row.sunset),b=q(p.part==='day'?row.sunset:row.next_sunrise)
 const width=div(sub(b,a),Q(p.n)),inside=cmp(t,a)>=0&&cmp(t,b)<0
 const cell=inside?Number(F.floor(div(sub(t,a),width)))+1:'outside_'+p.part
 return {status:'determined',weekday:v.index,cell,width,a,b,t,v,part:p.part,partitions:p.n}
}
function window(c,o,key,d){
 const z=partitionState(c,o,key);if(z.status!=='determined')return z
 const slot=d.table[z.weekday]
 if(!Number.isInteger(slot)||slot<1||slot>z.partitions)throw Error('invalid Dipaka slot ordinal')
 const a=add(z.a,mul(z.width,Q(slot-1))),b=add(a,z.width)
 const vs=q(z.v.start),ve=q(z.v.end),lo=cmp(a,vs)>=0?a:vs,hi=cmp(b,ve)<=0?b:ve
 const overlap=cmp(lo,hi)<0,active=overlap&&cmp(z.t,lo)>=0&&cmp(z.t,hi)<0
 return {status:'determined',raw_match:active,weekday:z.weekday,slot,physical_slot_at_instant:z.cell,physical_part:z.part,partitions:z.partitions,
  nominal_window:{start:str(a),end:str(b)},window:overlap?{start:str(lo),end:str(hi),duration_days:str(sub(hi,lo))}:null,
  physical_interval:{start:str(z.a),end:str(z.b)},shifted_weekday_interval:{start:z.v.start,end:z.v.end},
  policy:INTERVAL_POLICY,weekday_policy:POLICY,axis:o.dipakaVara.axis,source_event:o.dipakaVara.source,
  effective_match:null,effective_status:'unavailable',qualification:'Explicit proportional physical partition and shifted weekday intersection; not a printed-collated duration or full suitability judgement'}
}
module.exports={resolve,POLICY,INTERVAL_POLICY,partitionState,window}
