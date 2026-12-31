'use strict'
const O=require('../muhurta-operators.cjs'),B=require('../muhurta-bala-operators.cjs'),C=require('../rule-certainty.cjs'),DV=require('../dipaka-vara.cjs')
const MART='martanda_7_7_8_cardinal_intercardinal_whole_sign',DIP='dipaka_32_cardinal_direction'
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function collapse(values,identity,source,detail={}){
 const possible=[...new Set(values)].sort((a,b)=>Number(a)-Number(b)),status=possible.length===1?'determined':'underdetermined'
 return {status,raw_match:status==='determined'?possible[0]:null,possible,identity_input:status==='determined'?identity:null,source_event:source,...detail}
}
function evaluate(c,o,d){
 if(d.component==='natal_nonupachaya'){
  const n=O.janmaRashi(c,o),L=B.bodyPosition(c,'lagna')
  if(!n||!L||o.housePolicy!==O.HOUSE)return missing('explicit_natal_reference_and_whole_sign_policy_required')
  const houses=O.relativeHouses(n,L.signs)
  return collapse(houses.map(h=>![3,6,10,11].includes(h)),{policy:O.HOUSE,natal:n,lagna:L.signs},{natal:o.janmaRashi.source,lagna:L.source},{relative_houses:houses})
 }
 const isDip=['direction_weekday','direction_star'].includes(d.component),x=isDip?o.dipakaTravelDirection:o.martandaTravelDirection
 if(!x||typeof x!=='object'||Array.isArray(x)||x.policy!==(isDip?DIP:MART)||typeof x.source!=='string'||!x.source.trim()||!d.directions.includes(x.direction))return missing('explicit_supported_travel_direction_required')
 const i=d.directions.indexOf(x.direction),input={policy:x.policy,direction:x.direction}
 if(isDip){
  const w=d.component==='direction_weekday'?DV.resolve(c,o):null
  const a=w?w.status==='determined'?[w.index]:null:C.nakshatras(c)
  if(!a)return missing('compatible_dipaka_weekday_or_star_required')
  return collapse(a.map(v=>d.table[i].includes(v)),{...input,admitted:a},{direction:x.source,calendar:w?.source_event??c.source_provenance??null},{direction:x.direction,prohibited:d.table[i]})
 }
 const L=B.bodyPosition(c,'lagna'),body=d.bodies[i],p=B.bodyPosition(c,body)
 if(!L||!p||o.housePolicy!==O.HOUSE)return missing('explicit_whole_sign_geometry_and_direction_lord_required')
 const houses=O.relativeHouses(L.signs,p.signs),target=d.prohibited_houses[i]
 return collapse(houses.map(h=>d.component==='lalatagata'?target.includes(h):[1,4,7,10].includes(h)&&!target.includes(h)),{...input,body,lagna:L.signs,body_signs:p.signs},{direction:x.source,lagna:L.source,body:p.source},{body,relative_houses:houses,prohibited_houses:target})
}
module.exports={MART,DIP,evaluate}
