'use strict'
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),B=require('../muhurta-bala-operators.cjs')
const {Q,cmp,str}=F
const POLICY='martanda_cardinal_trisection_midpoint_sandhi'
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function evaluate(c,o,d){
 const x=o.martandaBhava
 if(x==null||c.day==null)return missing('explicit_current_bhava_geometry_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid bhava geometry input')
 if(!C.compatibleFrame(c)||x.policy!==POLICY||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.day==null||x.mc_deg==null||x.mc_error_deg==null||typeof x.source!=='string'||!x.source.trim())return missing('compatible_same_snapshot_midheaven_required')
 if(cmp(q(x.day),q(c.day))!==0)return missing('bhava_geometry_epoch_mismatch')
 const body=d.body??x.body
 if(!bodies.includes(body))return missing('explicit_classical_graha_required')
 const L=B.bodyPosition(c,'lagna'),p=B.bodyPosition(c,body),mcError=q(x.mc_error_deg)
 if(cmp(mcError,Q(0))<0)throw Error('negative midheaven uncertainty')
 if(!L||!p)return missing('compatible_ascendant_and_graha_required')
 if([mcError,L.error,p.error].some(e=>cmp(e,Q(0))!==0))return {status:'underdetermined',raw_match:null,reason:'exact_bhava_geometry_and_body_required'}
 const g=B.cardinalTrisection(str(L.longitude),x.mc_deg),v=B.centerFraction(g,str(p.longitude))
 const input={policy:POLICY,body,lagna_deg:str(L.longitude),mc_deg:str(B.angle(x.mc_deg)),body_deg:str(p.longitude),frame:c.frame}
 const detail={...v,body,identity_input:input,source_geometry:x.source,position_source:p.source,ascendant_source:L.source,qualification:'Traditional bhava effect fraction, not a measure of total graha Bala or empirical predictive probability.'}
 if(d.component==='effect')return {...detail,status:'determined',value:v.fraction}
 // Marriage 24-25: these targets use the SAME actual-bhava geometry.
 // They deliberately do not override the older whole-sign predicates.
 if(d.component==='marriage_target_restriction'||d.component==='marriage_target_relief'){
  const active=v.fraction!=='0'&&v.house===d.target_house
  const target={...detail,target_house:d.target_house,effective_match:null,effective_status:'unavailable'}
  if(d.component==='marriage_target_restriction')return {...target,status:'determined',raw_match:active}
  const sign=p.signs[0]
  const namedSign=d.relief_signs.includes(sign)
  const id={...input,sign}
  if(!active||namedSign||!d.combustion_alternative)return {...target,status:'determined',raw_match:active&&namedSign,identity_input:id,relief_basis:active&&namedSign?'listed_sign':null}
  // Combustion is observer/model/source dependent; no angular orb
  // or another authority's astamgata threshold is imported.
  const a=o.martandaMarsCombustion
  if(a==null)return {...missing('source_scoped_mars_combustion_required'),...target,identity_input:null}
  if(typeof a!=='object'||Array.isArray(a))throw Error('invalid Mars combustion evidence')
  if(a.body!=='mars'||a.frame!==c.frame||a.axis!==(c.day_axis??'model_day')||a.day==null||cmp(q(a.day),q(c.day))!==0||!['combust','not_combust'].includes(a.value)||typeof a.source!=='string'||!a.source.trim()||a.status!=='determined')return {...missing('compatible_same_snapshot_mars_combustion_required'),...target,identity_input:null}
  return {...target,status:'determined',raw_match:a.value==='combust',identity_input:{...id,combustion:a.value},source_event:a.source,relief_basis:a.value==='combust'?'attested_combustion':null}
 }
 if(d.component==='waiver_location')return {...detail,status:'determined',raw_match:v.fraction!=='0'&&d.houses.includes(v.house),effective_match:null,effective_status:'unavailable'}
 if(d.component==='lagna_support'){
  const n=x.planet_nature
  if(!n||!['saumya','anya'].includes(n.value)||typeof n.source!=='string'||!n.source.trim())return missing('explicit_source_scoped_graha_nature_required')
  return {...detail,identity_input:{...input,nature:n.value},nature:n.value,nature_source:n.source,status:'determined',raw_match:v.fraction!=='0'&&d.houses[n.value].includes(v.house),effective_match:null,effective_status:'unavailable',qualification:'One general Lagna placement criterion; not Lagna shuddhi or overall planetary strength.'}
 }
 throw Error('unknown Martanda bhava component')
}
module.exports={evaluate,POLICY}
