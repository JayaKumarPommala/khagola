'use strict'
// Marriage 28, printed pp.60–61. Explicit whole-sign reconstruction.
const B=require('../muhurta-bala-operators.cjs'),G=require('./martanda-graha.cjs'),D=require('./martanda-dignity.cjs'),F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const POLICY='martanda_4_28_kartari_nine_graha_sign'
const BODIES=[...G.CLASSICAL,'rahu','ketu'],KT=[1,4,5,7,9,10]
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const u=xs.filter(x=>x.value===null)
 return u.length?unknown('required_condition_unresolved',u.some(x=>x.status==='unavailable')?'unavailable':'underdetermined'):known(and)
}
const not=x=>({...x,value:x.value===null?null:!x.value})
function union(xs){
 if(!xs.length)return unknown('compatible_position_required')
 if(xs.every(x=>x.value===true))return known(true)
 if(xs.every(x=>x.value===false))return known(false)
 return unknown('admitted_alternatives_unresolved',xs.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
}
function evaluate(c,o,d){
 const a=o.martandaKartari,ref=d.reference,mode=d.component
 if(a==null)return missing('explicit_kartari_policy_required')
 if(typeof a!=='object'||Array.isArray(a))throw Error('invalid Kartari policy')
 if(a.policy!==POLICY||!nonblank(a.source)||a.relief_reference!=='current_lagna')return missing('compatible_kartari_policy_required')
 if(!['lagna','moon'].includes(ref)||!['kartari_target','kartari_maha','kartari_relief'].includes(mode))throw Error('invalid Kartari field')
 const L=B.bodyPosition(c,'lagna'),M=B.bodyPosition(c,'moon'),R=ref==='lagna'?L:M
 if(!R)return missing('compatible_kartari_reference_required')
 const n=G.nature(c)
 if(!n)return missing('compatible_graha_snapshot_required')
 const agents=BODIES.filter(b=>b!==ref)
 const useMotion=mode==='kartari_maha',useRelief=mode==='kartari_relief'
 const motion=a.motion
 if(useMotion&&motion!=null&&(typeof motion!=='object'||Array.isArray(motion)))throw Error('invalid motion record')
 const validMotion=useMotion&&motion&&motion.frame===c.frame&&motion.axis===(c.day_axis??'model_day')&&motion.day!=null&&c.day!=null&&F.cmp(q(motion.day),q(c.day))===0&&motion.bodies&&typeof motion.bodies==='object'&&!Array.isArray(motion.bodies)
 const motionFacts=Object.fromEntries(agents.map(b=>{
  const x=validMotion?motion.bodies[b]:null
  return [b,x&&x.body===b&&x.status==='determined'&&['direct','retrograde','stationary'].includes(x.value)&&nonblank(x.source)?{status:'determined',value:x.value,source:x.source}:unknown('same_snapshot_motion_evidence_required')]
 }))
 const mf=(b,v)=>motionFacts[b].value===null?motionFacts[b]:known(motionFacts[b].value===v)
 // Tanu is explicitly glossed as Lagna. Using current Lagna for the
 // other positional relief clauses in the lunar target is declared.
 const refs=ref==='lagna'?R.signs.flatMap(l=>(useRelief?(M?.signs??[null]):[null]).map(m=>[l,m])):R.signs.flatMap(m=>(useRelief?(L?.signs??[null]):[null]).map(l=>[l,m]))
 const branches=refs.map(([l,m])=>{
  const r=ref==='lagna'?l:m,left=(r+11)%12,right=(r+1)%12
  const signs=b=>b==='moon'&&m!==null?[m]:n.positions[b]
  const at=(b,s)=>s===null?unknown('current_lagna_required'):union((signs(b)??[]).map(i=>known(i===s)))
  const adverse=(b,s)=>combine([n.papa[b],at(b,s)],true)
  const leftAgents=Object.fromEntries(agents.map(b=>[b,adverse(b,left)])),rightAgents=Object.fromEntries(agents.map(b=>[b,adverse(b,right)]))
  const pairs=[]
  for(const x of agents)for(const y of agents){
   if(x===y)continue
   const active=combine([leftAgents[x],rightAgents[y]],true)
   if(active.value===false)continue
   // Active pair fixes the signs used for both-debilitated condition.
   const debilitated=(body,s)=>G.CLASSICAL.includes(body)?known(D.classify(body,s).debilitated):unknown('node_debilitation_convention_unresolved')
   const bothDebilitated=useRelief?combine([debilitated(x,left),debilitated(y,right)],true):null
   const severe=useMotion?combine([active,mf(x,'direct'),mf(y,'retrograde')],true):null
   pairs.push({twelfth:x,second:y,active,...(useRelief?{both_debilitated:bothDebilitated}:{}),...(useMotion?{maha:severe}:{})})
  }
  const target=combine(pairs.map(p=>p.active),false)
  const trace={lagna_sign:l,moon_sign:m,reference_sign:r,twelfth_sign:left,second_sign:right,target,pairs}
  if(useMotion)return {...trace,maha:combine(pairs.map(p=>p.maha),false)}
  if(!useRelief)return trace
  if(target.value===false)return {...trace,relief:known(false),common_exceptions:null}
  const pos=h=>l===null?null:(l+h-1)%12
  const beneficsAt=h=>combine(G.CLASSICAL.map(b=>combine([n.saumya[b],at(b,pos(h))],true)),false)
  const inKT=b=>l===null?unknown('current_lagna_required'):union((signs(b)??[]).map(s=>known(KT.includes((s-l+12)%12+1))))
  const common={jupiter_twelfth:at('jupiter',pos(12)),benefic_lagna:beneficsAt(1),moon_second:at('moon',pos(2)),benefic_second:beneficsAt(2),jupiter_venus_mercury_kendra_trikona:combine(['jupiter','venus','mercury'].map(inKT),true)}
  const anyCommon=combine(Object.values(common),false)
  // Every active pair must be relieved. No automatic general waiver.
  const residual=combine(pairs.map(p=>combine([p.active,not(combine([anyCommon,p.both_debilitated],false))],true)),false)
  return {...trace,common_exceptions:common,common_relief:anyCommon,remaining_pair:residual,relief:combine([target,not(residual)],true)}
 })
 const v=union(branches.map(b=>useMotion?b.maha:useRelief?b.relief:b.target))
 const input={policy:POLICY,reference:ref,relief_reference:useRelief?a.relief_reference:null,mode,lagna_signs:L?.signs??null,moon_signs:M?.signs??null,positions:n.positions,nature:Object.fromEntries(Object.entries(n.papa).map(([k,x])=>[k,{status:x.status,value:x.value}])),phase:n.papa.moon.tithi30??null,...(useMotion?{motion:Object.fromEntries(Object.entries(motionFacts).map(([k,x])=>[k,{status:x.status,value:x.value}]))}:{})}
 return {status:v.status,raw_match:v.value,possible:v.value===null?[false,true]:[v.value],...(v.reason?{reason:v.reason}:{}),identity_input:v.status==='determined'?input:null,source_event:{policy:a.source,lagna:L?.source??null,moon:M?.source??null,positions:n.source_event,...(useMotion?{motion:Object.fromEntries(Object.entries(motionFacts).map(([k,x])=>[k,x.source??null]))}:{})},condition_trace:{reference:ref,branches,body_scope:BODIES,relief_reference:a.relief_reference},effective_match:null,effective_status:'unavailable',qualification:'Selected whole-sign Kartari subset with distinct Moon/Lagna targets. Positional exceptions counted from current Lagna; multi-pair relief conservative; no total strength or general cancellation.'}
}
module.exports={POLICY,evaluate}
