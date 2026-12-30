'use strict'
// Independent Piyushadhara digital witness; not the Mārtaṇḍa table.
// Gocara 4.1–5,7 only. No numerical total Bala or event solver.
const O=require('./muhurta-operators.cjs'),E=require('./muhurta-engine.cjs'),C=require('./rule-certainty.cjs'),F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs')
const {cmp}=F
const POLICY='cintamani_piyushadhara_gocara_moon'
const WITNESS='cintamani_piyushadhara_digital_002342'
const SOURCE='https://jainqq.org/booktext/Muhurt_Chintamani/002342'
const MODES=['narada_both_natal','kashyapa_target_between','kashyapa_no_vedha_outside','piyushadhara_mixed']
const BASE={10:4,3:9,11:8,1:5,6:12,7:2}
const REV=Object.fromEntries(Object.entries(BASE).map(([k,v])=>[v,Number(k)]))
const BRIGHT={2:6,9:8,5:4}
// Explicit nine-graha scope, omitting Moon itself and exempt Mercury.
const BLOCKERS=['sun','mars','jupiter','venus','saturn','rahu','ketu']
const fields=['moon_gochara_position','moon_gochara_vedha_valence','moon_gochara_v7_valence']
const metadata={source_witness_id:WITNESS,source_tier:'digital_transcription_provisional',source:SOURCE,interpretation_tier:'source_based_reconstruction'}
const rel=(x,origin)=>(x-origin+12)%12+1
const own=(o,k)=>Object.hasOwn(o,k)
const missing=(reason)=>({status:'unavailable',value:null,raw_match:null,reason,...metadata})
const causesOf=x=>x.values.length===1?[]:x.causes??[x.missing?'missing_required_evidence':'angular_uncertainty']
const result=(values,missingUsed=false,causes=[])=>{
 const possible=[...new Set(values)].sort()
 const status=possible.length===1?'determined':missingUsed?'unavailable':'underdetermined'
 const reason_codes=status==='determined'?[]:[...new Set(causes.length?causes:[missingUsed?'missing_required_evidence':'angular_uncertainty'])].sort()
 const reason=status==='determined'?null:['textual_boundary_unresolved','missing_required_evidence','angular_uncertainty'].find(k=>reason_codes.includes(k))??reason_codes[0]
 return {status,value:status==='determined'?possible[0]:null,raw_match:status==='determined'?possible[0]==='favorable':null,possible,reason,reason_codes}
}
// Preserve conditional dependence between Moon sign, phase, row and
// blocker origin. Do not independently XOR marginal raw/vedha sets.
function branches(c,o,policy){
 const n=O.janmaRashi(c,o),targets=O.signOfPosition(c,'moon')
 if(!n||!targets)return null
 const tithis=E.monthlyTithis(c),phases=tithis?[...new Set(tithis.map(i=>i<15))]:[false,true]
 const positions=policy&&policy.convention!=='kashyapa_no_vedha_outside'?Object.fromEntries(BLOCKERS.map(b=>[b,O.signOfPosition(c,b)])):{}
 const states=[]
 for(const moon of targets)for(const bright of phases){
  const house=rel(moon,n[0])
  const special=bright&&own(BRIGHT,house),forward=own(BASE,house)||special,partner=special?BRIGHT[house]:forward?BASE[house]:REV[house]
  if(!partner)throw Error('incomplete Moon row')
  let hit=[false],missingBlocker=false,origin=null
  if(policy&&policy.convention!=='kashyapa_no_vedha_outside'){
   origin=policy.convention==='narada_both_natal'||policy.convention==='piyushadhara_mixed'&&forward?n[0]:moon
   const matches=Object.values(positions).map(a=>a==null?null:a.map(s=>rel(s,origin)===partner))
   if(matches.some(a=>a?.every(Boolean)))hit=[true]
   else if(matches.some(a=>a===null||a.some(Boolean))){hit=[false,true];missingBlocker=matches.some(a=>a===null)}
  }
  states.push({moon_sign:moon,natal_house:house,bright,forward,special,partner,origin,possible_vedha:hit,missingBlocker,phase_missing:tithis===null&&own(BRIGHT,house)})
 }
 return {natal:n[0],targets,tithis,positions,states}
}
function input(c,o){
 const x=o.cintamaniGocara
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit Cintamani Gocara policy required')
 if(x.policy!==POLICY||!MODES.includes(x.convention)||x.scope!=='nine_grahas_except_moon_mercury'||typeof x.source!=='string'||!x.source.trim())return null
 return x
}
function attested(c,o){
 const x=o.cintamaniMoonModifiers
 if(x==null)return {}
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid Cintamani Moon modifiers')
 if(x.policy!=='piyushadhara_v7_conjunctive'||x.body!=='moon'||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.day==null||c.day==null||cmp(q(x.day),q(c.day))!==0)return {}
 return x
}
function fact(x){return x?.status==='determined'&&typeof x.value==='boolean'&&typeof x.source==='string'&&x.source.trim()?{values:[x.value],missing:false,source:x.source}:{values:[false,true],missing:true,source:null}}
function semantic(c,o,z,policy){
 return {policy:policy?POLICY+':'+policy.convention:POLICY+':position_only',natal:z.natal,moon_signs:z.targets,paksha:z.tithis===null?null:[...new Set(z.tithis.map(i=>i<15))],...(policy?{convention:policy.convention,scope:policy.scope,positions:z.positions}:{})}
}
function evaluate(c,o,key){
 if(!fields.includes(key))throw Error('unknown Cintamani Gocara field')
 const policy=key==='moon_gochara_position'?null:input(c,o)
 if(key!=='moon_gochara_position'&&!policy)return missing('explicit_cintamani_vedha_convention_required')
 const z=branches(c,o,policy)
 if(!z)return missing('compatible_natal_and_current_moon_sign_required')
 const vals=[],details=[]
 for(const s of z.states)for(const hit of s.possible_vedha){
  const favorable=key==='moon_gochara_position'?s.forward:s.forward!==hit
  vals.push(favorable?'favorable':'adverse');details.push({house:s.natal_house,bright:s.bright,row:s.special?'bright_additional':'ordinary',direction:s.forward?'forward':'reverse',partner:s.partner,blocker_origin:s.origin,vedha:policy?hit:null,base_favorable:s.forward,after_vedha_favorable:favorable})
 }
 let usedMissing=z.states.some(x=>x.phase_missing||x.missingBlocker)
 const baseCauses=[...(usedMissing?['missing_required_evidence']:[]),...(z.targets.length>1||z.tithis&&new Set(z.tithis.map(i=>i<15)).size>1||z.states.some(x=>x.possible_vedha.length>1&&!x.missingBlocker)?['angular_uncertainty']:[])]
 let r=result(vals,usedMissing,baseCauses)
 const causes=r.reason_codes.slice()
 const identity_input=semantic(c,o,z,policy)
 const source_event={natal:o.janmaRashi?.source??null,moon:c.source_provenance?.moon??null,convention:policy?.source??null,positions:Object.fromEntries(Object.keys(z.positions).map(k=>[k,c.planet_positions?.[k]?.source??c.source_provenance?.[k]??null]))}
 const out={...r,...metadata,verses:key==='moon_gochara_position'?'4.1–4':'4.1–5',reference_basis:'natal_moon_sign',convention:policy?.convention??null,blocker_scope:policy?.scope??null,branches:details,missing_bodies:Object.entries(z.positions).filter(([,v])=>v==null).map(([k])=>k),identity_input:r.status==='determined'?identity_input:null,source_event,full_lunar_strength:'not_evaluated',performer_full_gochara:'not_evaluated',empirical_prediction_status:'not_established'}
 if(key!=='moon_gochara_v7_valence')return {...out,qualification:'Selected positional and Vedha indication only; not final lunar favorability or total Bala.'}
 const a=attested(c,o),facts=Object.fromEntries(['malefic_enclosure','malefic_conjunction','malefic_seventh','saumya_navamsa','adhimitra_navamsa','jupiter_aspect'].map(k=>[k,fact(a[k])]))
 if(a.geometry_policy===undefined&&(a.compound_friendship_policy!==undefined||a.jupiter_aspect_policy!==undefined||a.conditional_nature_policies!==undefined))return {...out,...missing('compatible_v7_geometry_policy_required'),identity_input:null}
 const geo=a.geometry_policy===undefined?null:require('./cintamani-moon-geometry.cjs').geometry(c,a)
 if(a.geometry_policy!==undefined){
  if(!geo)return {...out,...missing('compatible_v7_geometry_policy_required'),identity_input:null}
  Object.assign(facts,geo.facts)
 }
 const final=[]
 // Evaluate the commentary's conjunctive positive reading only:
 // (saumya OR adhimitra navamsa) AND Jupiter aspect.
 // Quoted Rājamārtaṇḍa alternative remains separate and unevaluated.
 for(const value of r.possible){
  if(value==='favorable'){
   const keys=['malefic_enclosure','malefic_conjunction','malefic_seventh'],f=keys.map(k=>facts[k])
   if(f.some(x=>x.values.length===1&&x.values[0]))final.push('adverse')
   else if(f.every(x=>x.values.length===1&&!x.values[0]))final.push('favorable')
   else{final.push('favorable','adverse');usedMissing=usedMissing||f.some(x=>x.missing);causes.push(...f.flatMap(causesOf))}
  }else{
   const n=[facts.saumya_navamsa,facts.adhimitra_navamsa],j=facts.jupiter_aspect
   const nVals=[...new Set(n[0].values.flatMap(x=>n[1].values.map(y=>x||y)))]
   const restored=[...new Set(nVals.flatMap(x=>j.values.map(y=>x&&y)))]
   final.push(...restored.map(x=>x?'favorable':'adverse'))
   if(restored.length>1){
    usedMissing=usedMissing||[...n,j].some(x=>x.missing)
    if(nVals.length>1&&j.values.includes(true))causes.push(...n.flatMap(causesOf))
    if(j.values.length>1&&nVals.includes(true))causes.push(...causesOf(j))
   }
  }
 }
 r=result(final,usedMissing,causes)
 return {...out,...r,...(geo?{modifier_geometry:geo.trace}:{}),verses:'4.1–5,7',before_v7:{status:out.status,value:out.value,possible:out.possible,reason:out.reason,reason_codes:out.reason_codes},modifier_diagnostics:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,{status:v.values.length===1?'determined':v.missing?'unavailable':'underdetermined',possible:v.values,reason_codes:causesOf(v)}])),modifier_facts:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v.values.length===1?v.values[0]:null])),identity_input:r.status==='determined'?{...identity_input,v7_policy:'piyushadhara_v7_conjunctive',...(geo?{modifier_geometry:geo.semantic}:{}),modifiers:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v.values.length===1?v.values[0]:null]))}:null,source_event:{...source_event,...(geo?{modifier_geometry:geo.source}:{}),modifiers:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v.source]))},alternatives:[{status:'unresolved',verse:'4.7 quoted Rājamārtaṇḍa',qualification:'Alternative wording of favorable division/Jupiter aspect not merged.'},{status:'unimplemented',verse:'4.8',qualification:'Separate emergency fortnight-start assessment requires event-specific snapshots.'}],qualification:geo?'Scoped positional/Vedha and v.7 interpretation using explicitly selected sign/D9 and optional authority policies; any uncomputed modifiers require independent attestation. Not total Bala.':'Scoped positional/Vedha and v.7 interpretation using independently attested modifiers. Not the complete strength of Moon or every graha.'}
}
module.exports={fields,evaluate,POLICY,MODES,WITNESS}
