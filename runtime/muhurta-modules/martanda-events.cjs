'use strict'
// Raw event predicates only. No implied full auspiciousness.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),O=require('../muhurta-operators.cjs')
const {Q,add,sub,cmp,str}=F
const missing=reason=>({status:'unavailable',raw_match:null,reason})
const INGRESS='fixed_60_nadi_day_single_side'
const REGIONS=['both_from_natal','blocker_from_target']
const BODIES=['sun','moon','mars','mercury','jupiter','venus','saturn']
function ingressInput(c,o){
 const x=o.martandaIngress
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit ingress object required')
 if(x.policy!==INGRESS||x.axis!==(c.day_axis??'model_day')||!C.compatibleFrame(c)||x.frame!==c.frame||typeof x.source!=='string'||!x.source.trim()||x.status!=null&&x.status!=='determined')return null
 if(!Number.isInteger(x.entered_sign)||x.entered_sign<0||x.entered_sign>11)throw Error('entered sign outside 0..11')
 if(x.eventsComplete!==true||x.time==null)return null
 const error=q(x.error_days??'0')
 if(cmp(error,Q(0))<0)throw Error('negative ingress time uncertainty')
 if(cmp(error,Q(0))!==0)return null
 return {sign:x.entered_sign,time:q(x.time),source:x.source,axis:x.axis}
}
function ingressSign(c,o){const x=ingressInput(c,o);return x?[x.sign]:null}
function ingressWindow(c,o,d){
 const x=ingressInput(c,o)
 if(!x||c.day==null)return missing('explicit_exact_ingress_event_required')
 const side=d.side_by_sign[x.sign],nadi=d.duration_by_sign[x.sign]
 if(side==='both')return {...missing('both_sides_duration_allocation_pending'),side,entered_sign:x.sign,nominal_nadi:nadi}
 if(!['before','after'].includes(side)||!Number.isInteger(nadi)||nadi<=0)throw Error('invalid ingress profile')
 const a=side==='before'?sub(x.time,Q(nadi,60)):x.time,b=side==='after'?add(x.time,Q(nadi,60)):x.time,t=q(c.day)
 return {status:'determined',raw_match:cmp(t,a)>=0&&cmp(t,b)<0,side,entered_sign:x.sign,start:str(a),end:str(b),duration_days:str(Q(nadi,60)),elapsed_days:str(sub(t,x.time)),source_event:x.source,policy:INGRESS,effective_match:null,effective_status:'unavailable'}
}
function vedhaInputs(c,o,d){
 const x=o.martandaVedha
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit vedha policy required')
 if(!REGIONS.includes(x.reference)||x.scope!=='seven_classical_bodies'||typeof x.source!=='string'||!x.source.trim())return null
 const natal=O.janmaRashi(c,o),target=O.signOfPosition(c,d.body)
 if(!natal||!target)return null
 const blockers=BODIES.filter(b=>b!==d.body&&!d.exempt.includes(b))
 return {reference:x.reference,natal:natal[0],target,blockers:Object.fromEntries(blockers.map(b=>[b,O.signOfPosition(c,b)]))}
}
function vedha(c,o,d){
 const z=vedhaInputs(c,o,d)
 if(!z)return missing('explicit_regional_vedha_and_natal_sign_required')
 const flat=d.pairs.flat()
 if(d.pairs.some(p=>!Array.isArray(p)||p.length!==2)||flat.some(i=>!Number.isInteger(i)||i<1||i>12)||(d.relation==='listed_favorable_to_blocker'?new Set(d.pairs.map(p=>p[0])).size!==d.pairs.length:new Set(flat).size!==flat.length))throw Error('invalid sign-house pairing')
 const partner=Object.fromEntries(d.relation==='listed_favorable_to_blocker'?d.pairs:d.pairs.flatMap(([a,b])=>[[a,b],[b,a]])),missingBodies=Object.entries(z.blockers).filter(([,a])=>a==null).map(([k])=>k)
 if(d.relation==='listed_favorable_to_blocker'&&z.target.some(t=>!Object.hasOwn(partner,(t-z.natal+12)%12+1)))return missing('target_outside_attested_favorable_rows')
 const possible=new Set()
 let dependsOnMissing=false
 for(const t of z.target){
  const h=(t-z.natal+12)%12+1,p=partner[h],origin=z.reference==='both_from_natal'?z.natal:t
  if(p===undefined){possible.add(false);continue}
  let certain=false,maybe=false,unknown=false
  for(const a of Object.values(z.blockers)){
   if(a===null){unknown=true;continue}
   const hits=a.map(s=>(s-origin+12)%12+1===p)
   if(hits.every(Boolean))certain=true
   if(hits.some(Boolean))maybe=true
  }
  if(certain)possible.add(true)
  else{possible.add(false);if(maybe||unknown)possible.add(true);if(unknown)dependsOnMissing=true}
 }
 const values=[...possible].sort((a,b)=>Number(a)-Number(b)),status=values.length===1?'determined':dependsOnMissing?'unavailable':'underdetermined'
 return {status,raw_match:status==='determined'?values[0]:null,possible:values,reference:z.reference,reference_basis:'one_based_12_sign_transit_from_natal_moon',relation:d.relation??'mutual_pairs',blocker_scope:'seven_classical_bodies',missing_bodies:missingBodies,exempt_bodies:d.exempt, ...(status==='unavailable'?{reason:'missing_eligible_blocker_positions'}:{}),effective_match:null,effective_status:'unavailable'}
}
module.exports={ingressSign,ingressWindow,vedha,vedhaInputs,INGRESS}
