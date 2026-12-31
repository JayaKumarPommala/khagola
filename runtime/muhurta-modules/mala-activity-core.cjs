'use strict'
const B=require('../muhurta-bala-operators.cjs'),O=require('../muhurta-operators.cjs'),C=require('../rule-certainty.cjs'),P=require('./consolidated-source-time.cjs'),F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const {Q,cmp,str}=F
const POLICY='mala_3_30_shaving_circumstances'
const FLAGS=['after_anointing','after_eating','after_bathing','after_adornment','battle_commencement','journey']
const missing=reason=>({status:'unavailable',raw_match:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
function state(values,input,source,detail={}){
 const possible=[...new Set(values)].sort((a,b)=>Number(a)-Number(b)),status=possible.length===1?'determined':'underdetermined'
 return {status,raw_match:status==='determined'?possible[0]:null,possible,identity_input:status==='determined'?input:null,source_event:source,...detail}
}
function evaluate(c,o,d){
 if(d.component==='reservoir_support'){
  if(o.housePolicy!==O.HOUSE)return missing('explicit_whole_sign_policy_required')
  const L=B.bodyPosition(c,'lagna'),p=Object.fromEntries(['jupiter','mercury','venus','moon'].map(b=>[b,B.bodyPosition(c,b)]))
  if(!L)return missing('compatible_lagna_required')
  // Evaluate the same reference sign across all relations; false when
  // a known necessary clause fails, true when all are established.
  const branches=L.signs.map(l=>{
   const poss=(b,f)=>p[b]?[...new Set(p[b].signs.map(f))]:[false,true]
   const j=poss('jupiter',s=>s===l),m=poss('mercury',s=>s===l),v=poss('venus',s=>(s-l+12)%12===9),n=poss('moon',s=>[3,7,11].includes(s))
   return {lagna_sign:l,jupiter_lagna:j,mercury_lagna:m,venus_tenth:v,moon_water:n,possible:[...new Set(j.flatMap(a=>m.flatMap(b=>v.flatMap(c=>n.map(d=>(a||b)&&c&&d)))))]}
  })
  const r=state(branches.flatMap(b=>b.possible),{policy:O.HOUSE,lagna:L.signs,positions:Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v?.signs??null]))},{lagna:L.source,positions:Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v?.source??null]))},{branches})
  if(r.status==='underdetermined'&&Object.values(p).some(x=>!x))return {...r,status:'unavailable',reason:'material_planet_position_missing'}
  return r
 }
 if(d.component==='night'){
  const z=P.cycle(c,o,o.malaPhysicalCycle)
  if(!z)return missing('exact_physical_cycle_required')
  return state([cmp(z.t,z.s)>=0],{policy:P.POLICY,start:str(z.a),sunset:str(z.s),end:str(z.b),instant:str(z.t)},z.source)
 }
 if(d.component==='natal_star'){
  const n=nonblank(o.natalNakshatra?.source)?require('../muhurta-engine.cjs').natalNakshatra(c,o):null,s=C.nakshatras(c)
  if(!n||!s)return missing('compatible_natal_and_current_star_required')
  return state(s.map(i=>i===n[0]),{natal:n,current:s},{natal:o.natalNakshatra.source,current:c.source_provenance??null})
 }
 const a=o.malaShavingContext
 if(!a||a.policy!==POLICY||a.axis!==(c.day_axis??'model_day')||a.day==null||c.day==null||cmp(q(a.day),q(c.day))!==0||!nonblank(a.source))return missing('same_snapshot_shaving_context_required')
 if(d.component==='twilight'){
  if(!['twilight','not_twilight'].includes(a.twilight))return missing('independent_twilight_fact_required')
  return state([a.twilight==='twilight'],{policy:POLICY,twilight:a.twilight},a.source)
 }
 if(d.component!=='circumstances')throw Error('unknown Mālā activity component')
 const facts=a.facts??{}
 if(typeof facts!=='object'||Array.isArray(facts)||Object.keys(facts).some(k=>!FLAGS.includes(k)||typeof facts[k]!=='boolean'))throw Error('invalid shaving facts')
 const trueFlags=FLAGS.filter(k=>facts[k]===true),unknownFlags=FLAGS.filter(k=>!Object.hasOwn(facts,k))
 if(!trueFlags.length&&unknownFlags.length)return {...missing('material_shaving_fact_missing'),true_flags:trueFlags,unknown_flags:unknownFlags}
 return state([trueFlags.length>0],{policy:POLICY,facts},a.source,{true_flags:trueFlags,unknown_flags:unknownFlags})
}
module.exports={POLICY,FLAGS,evaluate}
