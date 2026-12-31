'use strict'
// Selected activity-specific applications of dignity, not total Bala.
const B=require('../muhurta-bala-operators.cjs'),G=require('./martanda-graha.cjs'),D=require('./martanda-dignity.cjs'),C=require('../rule-certainty.cjs'),F=require('../rational.cjs')
const UPANAYANA='martanda_3_17_selected_graha_whole_sign'
const TRAVEL='martanda_7_10_natal_dignity_current_lagna'
const JAMITRA='martanda_4_33_classical_whole_sign_core'
const VEDA=Object.freeze({rgveda:'jupiter',yajurveda:'venus',samaveda:'mars',atharvaveda:'mercury'})
const KENDRA_TRIKONA=[1,4,5,7,9,10],MOON_ASPECT_HOUSES=[1,4,5,9,10]
const house=(from,to)=>(to-from+12)%12+1
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const u=xs.filter(x=>x.value===null)
 return u.length?unknown('required_condition_unresolved',u.some(x=>x.status==='unavailable')?'unavailable':'underdetermined'):known(and)
}
function union(xs){
 if(!xs.length)return unknown('compatible_position_required')
 if(xs.every(x=>x.value===true))return known(true)
 if(xs.every(x=>x.value===false))return known(false)
 return unknown('admitted_alternatives_unresolved',xs.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
}
function policy(x,id){
 if(x==null)return false
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid activity dignity policy')
 return x.policy===id&&nonblank(x.source)
}
const position=p=>p?{longitude:F.str(p.longitude),error:F.str(p.error),signs:p.signs}:null
const result=(v,identity,source,trace,qualification)=>({status:v.status,raw_match:v.value,possible:v.value===null?[false,true]:[v.value],...(v.reason?{reason:v.reason}:{}),identity_input:v.status==='determined'?identity:null,source_event:source,condition_trace:trace,qualification})
// Preserve D1 and D9 correlations: each admitted global D9 cell implies
// the sign floor(cell/9). No second varga engine or independent D1/D9 mix.
function dignityCells(body,p){
 return p?C.sectors(F.str(p.longitude),'10/3',F.str(p.error)).indices.map(cell=>{
  const sign=Math.floor(cell/9),v=D.classify(body,sign),navamsa_sign=cell%12
  return {...v,cell,navamsa_sign,own_navamsa:D.classify(body,navamsa_sign).own}
 }):null
}
function thread(c,o){
 const a=o.martandaThreadDignity
 if(!policy(a,UPANAYANA))return missing('explicit_thread_dignity_policy_required')
 if(!['veda_lord','benefic'].includes(a.role))throw Error('select Veda lord or benefic role')
 if(a.role==='veda_lord'&&!Object.hasOwn(VEDA,a.veda))throw Error('explicit Veda required')
 const body=a.role==='veda_lord'?VEDA[a.veda]:a.body
 if(!G.CLASSICAL.includes(body)||a.role==='veda_lord'&&a.body!==undefined&&a.body!==body)throw Error('invalid selected thread dignity subject')
 const L=B.bodyPosition(c,'lagna'),p=B.bodyPosition(c,body),cells=dignityCells(body,p)
 if(!L||!cells)return missing('compatible_lagna_and_subject_required')
 const n=a.role==='benefic'?G.nature(c):null,eligible=a.role==='veda_lord'?known(true):n?.saumya[body]??unknown('required_nature_unavailable')
 const branches=L.signs.flatMap(l=>cells.map(v=>({...v,lagna_sign:l,house:house(l,v.sign),criterion:combine([eligible,known(KENDRA_TRIKONA.includes(house(l,v.sign))),known(v.own_or_exalted||v.own_navamsa)],true)})))
 return result(union(branches.map(x=>x.criterion)),{policy:UPANAYANA,role:a.role,veda:a.veda??null,body,lagna:position(L),body_position:position(p),eligible:{status:eligible.status,value:eligible.value}},{policy:a.source,lagna:L.source,body:p.source,nature:n?.source_event??null},{body,role:a.role,eligible,branches},'Selected one-agent positional support in Samskara 17; own/exalted sign or own D9 and whole-sign kendra/trikona. Not the separate strong Veda lord condition, not the complete ensemble or its Phala.')
}
function travel(c,o){
 const a=o.martandaTravelDignity
 if(!policy(a,TRAVEL))return missing('explicit_travel_natal_dignity_policy_required')
 const body=a.body
 // Fixed classical papa subset: no node dignity or disputed natal/current
 // conditional nature is silently supplied for Moon/Mercury.
 if(!['sun','mars','saturn'].includes(body))throw Error('select fixed classical papa subject')
 const L=B.bodyPosition(c,'lagna'),p=B.bodyPosition(c,body)
 if(!L||!p)return missing('compatible_current_lagna_and_subject_required')
 const x=a.natal
 const admitted=x&&x.body===body&&x.frame===c.frame&&x.convention==='equal_sidereal_12_v1'&&(x.status==null||x.status==='determined')&&nonblank(x.source)&&Number.isInteger(x.index)&&x.index>=0&&x.index<12
 const natal=admitted?D.classify(body,x.index):null
 const dignity=natal?known(natal.own_or_exalted||natal.natural_relationship==='friend'):unknown('independently_sourced_natal_graha_sign_required')
 const occupied=union(L.signs.flatMap(l=>p.signs.map(s=>known(l===s))))
 const v=combine([occupied,dignity],true)
 return result(v,{policy:TRAVEL,body,current_lagna:position(L),current_body:position(p),natal_sign:natal?.sign??null},{policy:a.source,lagna:L.source,body:p.source,natal:admitted?x.source:null},{body,natal_dignity:natal,current_lagna_occupancy:occupied,natal_qualification:dignity},'Travel 10 selected fixed-papa support only: natal own/exalted/natural-friend sign, current Lagna occupancy. Does not cancel Travel 7/9/11 or imply overall travel success.')
}
function jamitra(c,o,d){
 const a=o.martandaJamitra
 if(!policy(a,JAMITRA))return missing('explicit_jamitra_classical_scope_required')
 const ref=d.reference,relief=d.component==='jamitra_core_relief'
 if(!['lagna','moon'].includes(ref))throw Error('invalid Jamitra reference')
 const L=B.bodyPosition(c,'lagna'),M=B.bodyPosition(c,'moon'),R=ref==='lagna'?L:M
 if(!R)return missing('compatible_jamitra_reference_required')
 const n=G.nature(c)
 if(!n)return missing('compatible_graha_snapshot_required')
 const agents=G.CLASSICAL.filter(b=>b!==ref)
 const ps=Object.fromEntries(G.CLASSICAL.map(b=>[b,B.bodyPosition(c,b)]))
 const cells=Object.fromEntries(G.CLASSICAL.map(b=>[b,dignityCells(b,ps[b])]))
 const branches=[]
 // For the raw target only the chosen reference is needed. For the
 // other v.33 alternatives preserve shared Lagna and Moon sign values.
 const refs=ref==='lagna'?R.signs.flatMap(l=>(relief?(M?.signs??[null]):[null]).map(m=>[l,m])):R.signs.flatMap(m=>(relief?(L?.signs??[null]):[null]).map(l=>[l,m]))
 for(const [l,m] of refs){
  const s=ref==='lagna'?l:m,t=(s+6)%12
  const signSet=b=>b==='moon'&&m!==null?[m]:ps[b]?.signs
  const target=combine(agents.map(b=>union((signSet(b)??[]).map(i=>known(i===t)))),false)
  if(!relief){branches.push({lagna_sign:l,moon_sign:m,reference_sign:s,seventh_sign:t,target});continue}
  if(target.value===false){branches.push({lagna_sign:l,moon_sign:m,reference_sign:s,seventh_sign:t,target,relief:known(false)});continue}
  const aspectors=agents.map(body=>{
   const cs=cells[body]?.filter(v=>body!=='moon'||m===null||v.sign===m)
   const pos=union((cs??[]).map(v=>known((v.own_or_exalted||v.own_navamsa||v.natural_relationship==='friend')&&G.aspectFraction(body,v.sign,t)==='1')))
   return {body,criterion:combine([n.saumya[body],pos],true)}
  })
  const dignityAspect=combine(aspectors.map(x=>x.criterion),false)
  const solar=l===null?unknown('current_lagna_required'):union((ps.sun?.signs??[]).map(i=>known([3,6,11].includes(house(l,i)))))
  const moonAspect=l===null||m===null?unknown('current_lagna_and_moon_required'):combine(G.CLASSICAL.filter(b=>b!=='moon').map(b=>combine([n.saumya[b],union((ps[b]?.signs??[]).map(i=>known(MOON_ASPECT_HOUSES.includes(house(l,i))&&G.aspectFraction(b,i,m)==='1')))],true)),false)
  const alternative=combine([dignityAspect,solar,moonAspect],false)
  branches.push({lagna_sign:l,moon_sign:m,reference_sign:s,seventh_sign:t,target,dignity_full_aspect:dignityAspect,aspectors,solar_upachaya:solar,benefic_full_moon_aspect:moonAspect,relief:combine([target,alternative],true)})
 }
 const v=union(branches.map(x=>relief?x.relief:x.target))
 const input={policy:JAMITRA,reference:ref,lagna:position(L),moon:position(M),positions:Object.fromEntries(Object.entries(ps).map(([k,p])=>[k,position(p)])),...(relief?{nature:Object.fromEntries(Object.entries(n.saumya).map(([k,x])=>[k,{status:x.status,value:x.value}])),phase:n.papa.moon.tithi30??null}:{})}
 return result(v,input,{policy:a.source,positions:Object.fromEntries(Object.entries(ps).map(([k,p])=>[k,p?.source??null])),nature:relief?n.source_event:null},{reference:ref,scope:'seven_classical_grahas_excluding_reference_subject',branches},'Marriage 33 selected whole-sign occupancy and three positional relief alternatives. Full sign aspect per 34, dignified benefic own/exalted/friend sign or own D9; no degree-dependent Jamitra threshold or node coverage. No clearing the other reference or other restriction.')
}
function evaluate(c,o,d){
 if(d.component==='thread_dignity_support')return thread(c,o)
 if(d.component==='travel_natal_dignity_support')return travel(c,o)
 if(['jamitra_core_target','jamitra_core_relief'].includes(d.component))return jamitra(c,o,d)
 throw Error('unsupported activity dignity component')
}
module.exports={UPANAYANA,TRAVEL,JAMITRA,VEDA,dignityCells,evaluate}
