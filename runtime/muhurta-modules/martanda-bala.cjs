'use strict'
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),B=require('../muhurta-bala-operators.cjs')
const {Q,cmp,str}=F
const POLICY='martanda_cardinal_trisection_midpoint_sandhi'
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
const missing=reason=>({status:'unavailable',raw_match:null,reason})

// The print names these qualitative conditions but does not quantify them.
// Each attestation belongs to its own subject and the same prepared time/frame.
const MOON_POLICY='martanda_25_moon_relief'
const BENEFIC_POLICY='martanda_24_selected_saumya'
const known=v=>({status:'determined',value:v})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
function sameEvidence(c,x,policy){
 if(x==null)return false
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid source-scoped evidence')
 return x.policy===policy&&x.frame===c.frame&&x.axis===(c.day_axis??'model_day')&&x.day!=null&&cmp(q(x.day),q(c.day))===0
}
function fact(x,body,yes,no){
 if(!x||x.body!==body||x.status!=='determined'||![yes,no].includes(x.value)||typeof x.source!=='string'||!x.source.trim())return unknown('determined_subject_specific_fact_required')
 return {...known(x.value===yes),declared:x.value,source:x.source}
}
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const unresolved=xs.filter(x=>x.value===null)
 if(unresolved.length)return unknown('required_condition_unresolved',unresolved.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
 return known(and)
}
function moonRelief(c,o,g,target,input,active){
 if(!active)return {...target,status:'determined',raw_match:false,identity_input:input,relief_basis:null}
 const a=sameEvidence(c,o.martandaMoonRelief,MOON_POLICY)?o.martandaMoonRelief:{}
 const ts=require('../muhurta-engine.cjs').monthlyTithis(c)
 const paksha=ts==null?unknown('lunar_phase_required'):ts.every(i=>i<15)?known(true):ts.every(i=>i>=15)?known(false):unknown('paksha_boundary_uncertainty','underdetermined')
 const varga=fact(a.moon_varga,'moon','favorable','not_favorable'),aspect=fact(a.moon_aspect,'moon','favorable','not_favorable')
 const agents={}
 for(const body of ['jupiter','venus']){
  const p=B.bodyPosition(c,body)
  let location
  if(!p)location=unknown('compatible_canceller_position_required')
  else if(cmp(p.error,Q(0))!==0)location=unknown('exact_canceller_position_required','underdetermined')
  else {const v=B.centerFraction(g,str(p.longitude));location={...known(v.house===1&&v.fraction!=='0'),house:v.house,fraction:v.fraction,longitude_deg:str(p.longitude),source:p.source}}
  // A non-Lagna agent cannot satisfy this branch; its strength is immaterial.
  const strength=location.value===false?{...unknown('not_required'),not_required:true}:fact(a[body+'_bala'],body,'strong','not_strong')
  agents[body]={location,strength,criterion:combine([location,strength],true)}
 }
 const canceller=combine(Object.values(agents).map(x=>x.criterion),false)
 const state=combine([paksha,varga,aspect,canceller],true)
 const facts={paksha:{...paksha,tithi30:ts??null},varga,aspect,agents,canceller}
 // Record actual consumed facts; source_event is included in existing snapshot identity.
 const semanticFact=x=>({status:x.status,value:x.value,...(x.house!=null?{house:x.house,fraction:x.fraction,longitude_deg:x.longitude_deg}:{}),...(x.not_required?{not_required:true}:{})})
 const id={...input,moon_relief_facts:{paksha:{...semanticFact(paksha),tithi30:ts??null},varga:semanticFact(varga),aspect:semanticFact(aspect),agents:Object.fromEntries(Object.entries(agents).map(([k,v])=>[k,{location:semanticFact(v.location),strength:semanticFact(v.strength),criterion:semanticFact(v.criterion)}])),canceller:semanticFact(canceller)}}
 return {...target,status:state.status,raw_match:state.value,...(state.reason?{reason:state.reason}:{}),identity_input:state.status==='determined'?id:null,source_event:{varga:varga.source??null,aspect:aspect.source??null,agents:Object.fromEntries(Object.entries(agents).map(([k,v])=>[k,{position:v.location.source??null,strength:v.strength.source??null}]))},condition_trace:facts,relief_basis:state.value===true?'bright_moon_favorable_varga_aspect_strong_lagna_agent':null}
}


// Marriage 13 and 25 (1897 commentary p.56): associated Moon,
// excluding Mercury and Jupiter. Declared nine-graha sign projection.
const ASSOCIATED_POLICY='martanda_25_associated_moon_jupiter'
const ASSOCIATES=['sun','mars','venus','saturn','rahu','ketu']
function associatedMoon(c,o,relief){
 const O=require('../muhurta-operators.cjs')
 const moons=O.signOfPosition(c,'moon')
 if(!moons)return missing('compatible_current_moon_required')
 const signs=Object.fromEntries(ASSOCIATES.map(b=>[b,O.signOfPosition(c,b)]))
 const branches=moons.map(m=>{
  const contacts=Object.fromEntries(ASSOCIATES.map(b=>[b,signs[b]==null?unknown('compatible_associate_position_required'):signs[b].every(x=>x===m)?known(true):signs[b].every(x=>x!==m)?known(false):unknown('association_sign_uncertainty','underdetermined')]))
  return {moon_sign:m,contacts,association:combine(Object.values(contacts),false)}
 })
 const vals=branches.map(b=>b.association)
 const raw=vals.every(v=>v.value===true)?known(true):vals.every(v=>v.value===false)?known(false):unknown('association_unresolved',vals.some(v=>v.status==='unavailable')?'unavailable':'underdetermined')
 const input={policy:ASSOCIATED_POLICY,association_convention:'equal_sidereal_12_same_sign_nine_grahas',moon_signs:moons,associate_signs:signs}
 const sources={moon:c.source_provenance?.moon??null,associates:Object.fromEntries(ASSOCIATES.map(b=>[b,b==='sun'?c.source_provenance?.sun??null:c.planet_positions?.[b]?.source??null]))}
 const detail={association_branches:branches,associate_scope:ASSOCIATES.slice(),excluded_associates:['mercury','jupiter'],effective_match:null,effective_status:'unavailable',qualification:'Selected sign-based reconstruction of associated Moon; no angular conjunction orb or whole marriage conclusion.'}
 const result=(v,identity,source,trace={})=>({...detail,...trace,status:v.status,raw_match:v.value,...(v.reason?{reason:v.reason}:{}),identity_input:v.status==='determined'?identity:null,source_event:source})
 if(!relief)return result(raw,input,sources)
 // Absence of the target makes every relief criterion immaterial.
 if(raw.value===false)return result(known(false),input,sources,{relief_basis:null})
 const x=o.martandaBhava,p=B.bodyPosition(c,'jupiter'),L=B.bodyPosition(c,'lagna')
 let location=unknown('compatible_current_bhava_geometry_required'),own=unknown('compatible_jupiter_position_required'),geometry=null
 if(p){
  const cells=C.sectors(str(p.longitude),'10/3',str(p.error)).indices
  const admitted=[...new Set(cells.map(i=>i%12))].sort((a,b)=>a-b)
  own={...(admitted.every(i=>[8,11].includes(i))?known(true):admitted.every(i=>![8,11].includes(i))?known(false):unknown('jupiter_navamsa_uncertainty','underdetermined')),navamsa_cells:cells,navamsa_signs:admitted}
 }
 if(x!=null&&(typeof x!=='object'||Array.isArray(x)))throw Error('invalid bhava geometry input')
 if(x&&c.day!=null&&C.compatibleFrame(c)&&x.policy===POLICY&&x.frame===c.frame&&x.axis===(c.day_axis??'model_day')&&x.day!=null&&x.mc_deg!=null&&x.mc_error_deg!=null&&typeof x.source==='string'&&x.source.trim()&&cmp(q(x.day),q(c.day))===0&&L&&p){
  const err=q(x.mc_error_deg);if(cmp(err,Q(0))<0)throw Error('negative midheaven uncertainty')
  if([err,L.error,p.error].some(e=>cmp(e,Q(0))!==0))location=unknown('exact_bhava_geometry_and_body_required','underdetermined')
  else {
   const g=B.cardinalTrisection(str(L.longitude),x.mc_deg),v=B.centerFraction(g,str(p.longitude))
   geometry={lagna_deg:str(L.longitude),mc_deg:str(B.angle(x.mc_deg)),jupiter_deg:str(p.longitude)}
   location={...known([1,4,7,10].includes(v.house)&&v.fraction!=='0'),house:v.house,fraction:v.fraction}
  }
 }
 const a=c.day!=null&&sameEvidence(c,o.martandaAssociatedMoonRelief,ASSOCIATED_POLICY)?o.martandaAssociatedMoonRelief:{}
 const aspect=a.target==='moon'?fact(a,'jupiter','aspects','does_not_aspect'):unknown('qualifying_jupiter_moon_aspect_required')
 const state=combine([raw,location,own,aspect],true)
 const semantic=v=>({status:v.status,value:v.value,...(v.house!=null?{house:v.house,fraction:v.fraction}:{}),...(v.navamsa_cells?{navamsa_cells:v.navamsa_cells,navamsa_signs:v.navamsa_signs}:{})})
 return result(state,{...input,geometry,jupiter_position:p?{longitude:str(p.longitude),error:str(p.error)}:null,kendra:semantic(location),own_navamsa:semantic(own),aspect:semantic(aspect)},{...sources,geometry:x?.source??null,ascendant:L?.source??null,jupiter:p?.source??null,aspect:aspect.source??null},{condition_trace:{association:raw,jupiter_kendra:location,jupiter_own_navamsa:own,jupiter_aspect:aspect},relief_basis:state.value===true?'associated_moon_kendra_own_navamsa_jupiter_aspect':null})
}

function evaluate(c,o,d){
 if(d.component==='marriage_moon_association')return associatedMoon(c,o,false)
 if(d.component==='marriage_moon_association_relief')return associatedMoon(c,o,true)
 const x=o.martandaBhava
 if(x==null||c.day==null)return missing('explicit_current_bhava_geometry_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid bhava geometry input')
 if(!C.compatibleFrame(c)||x.policy!==POLICY||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.day==null||x.mc_deg==null||x.mc_error_deg==null||typeof x.source!=='string'||!x.source.trim())return missing('compatible_same_snapshot_midheaven_required')
 if(cmp(q(x.day),q(c.day))!==0)return missing('bhava_geometry_epoch_mismatch')
 let body=d.body??x.body,benefic=null
 if(d.component==='marriage_selected_benefic_eighth'){
  benefic=o.martandaBeneficNature
  if(!sameEvidence(c,benefic,BENEFIC_POLICY)||!bodies.includes(benefic.body)||benefic.body==='mars')return missing('explicit_selected_benefic_subject_required')
  body=benefic.body
 }
 if(!bodies.includes(body))return missing('explicit_classical_graha_required')
 const L=B.bodyPosition(c,'lagna'),p=B.bodyPosition(c,body),mcError=q(x.mc_error_deg)
 if(cmp(mcError,Q(0))<0)throw Error('negative midheaven uncertainty')
 if(!L||!p)return missing('compatible_ascendant_and_graha_required')
 if([mcError,L.error,p.error].some(e=>cmp(e,Q(0))!==0))return {status:'underdetermined',raw_match:null,reason:'exact_bhava_geometry_and_body_required'}
 const g=B.cardinalTrisection(str(L.longitude),x.mc_deg),v=B.centerFraction(g,str(p.longitude))
 const input={policy:POLICY,body,lagna_deg:str(L.longitude),mc_deg:str(B.angle(x.mc_deg)),body_deg:str(p.longitude),frame:c.frame}
 const detail={...v,body,identity_input:input,source_geometry:x.source,position_source:p.source,ascendant_source:L.source,qualification:'Traditional bhava effect fraction, not a measure of total graha Bala or empirical predictive probability.'}
 if(d.component==='effect')return {...detail,status:'determined',value:v.fraction}
 if(d.component==='marriage_selected_benefic_eighth'){
  const active=v.house===8&&v.fraction!=='0',nature=active?fact(benefic,body,'saumya','anya'):{...unknown('not_required'),not_required:true}
  const state=combine([known(active),nature],true)
  return {...detail,status:state.status,raw_match:state.value,...(state.reason?{reason:state.reason}:{}),identity_input:state.status==='determined'?{...input,nature:{status:nature.status,value:nature.value,not_required:nature.not_required??false}}:null,source_event:nature.source??null,selected_body:body,effective_match:null,effective_status:'unavailable',qualification:'One explicitly selected non-Mars classical body; not complete eighth-bhava occupancy or an effective prohibition.'}
 }
 if(d.component==='marriage_moon_target_relief'){
  const active=v.fraction!=='0'&&v.house===d.target_house
  return moonRelief(c,o,g,{...detail,target_house:d.target_house,effective_match:null,effective_status:'unavailable'},input,active)
 }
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
module.exports={evaluate,POLICY,MOON_POLICY,BENEFIC_POLICY,ASSOCIATED_POLICY}
