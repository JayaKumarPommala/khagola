'use strict'
const B=require('../muhurta-bala-operators.cjs'),C=require('../rule-certainty.cjs'),F=require('../rational.cjs'),O=require('../muhurta-operators.cjs')
function evaluate(c,o,d){
 if(d.component==='planet_sign'){
  const p=B.bodyPosition(c,d.body);if(!p)return {status:'unavailable',raw_match:null,reason:'compatible_planet_position_required'}
  const possible=[...new Set(p.signs.map(s=>d.target_signs.includes(s)))].sort((a,b)=>Number(a)-Number(b));const status=possible.length===1?'determined':'underdetermined'
  return {status,raw_match:status==='determined'?possible[0]:null,possible,identity_input:status==='determined'?{body:d.body,signs:p.signs}:null,source_event:p.source}
 }
 const L=B.bodyPosition(c,'lagna')
 if(!L)return {status:'unavailable',raw_match:null,reason:'compatible_current_lagna_required'}
 let values,identity={policy:'dipaka_15_declared_sign_projection',lagna_deg:F.str(L.longitude),lagna_error:F.str(L.error)},sources={lagna:L.source},detail={}
 if(d.component==='human_navamsa'){
  const cells=C.sectors(F.str(L.longitude),'10/3',F.str(L.error)).indices,signs=[...new Set(cells.map(k=>k%12))].sort((a,b)=>a-b)
  values=signs.map(s=>[2,5,6,8].includes(s));detail={navamsa_cells:cells,navamsa_signs:signs};identity={...identity,cells}
 }else if(['node_seventh','node_house'].includes(d.component)){
  if(o.housePolicy!==O.HOUSE)return {status:'unavailable',raw_match:null,reason:'explicit_whole_sign_policy_required'}
  const p=B.bodyPosition(c,d.body)
  if(!p)return {status:'unavailable',raw_match:null,reason:'compatible_node_position_required'}
  const houses=O.relativeHouses(L.signs,p.signs)
  values=houses.map(h=>(d.target_houses??[7]).includes(h));detail={body:d.body,relative_houses:houses};identity={...identity,body:d.body,body_signs:p.signs};sources.body=p.source
 }else throw Error('unknown Dipaka geometry component')
 const possible=[...new Set(values)].sort((a,b)=>Number(a)-Number(b)),status=possible.length===1?'determined':'underdetermined'
 return {status,raw_match:status==='determined'?possible[0]:null,possible,...detail,identity_input:status==='determined'?identity:null,source_event:sources,qualification:'Source-specific selected Navamsa/seventh-sign subset only.'}
}
module.exports={evaluate}
