'use strict'
// Marriage 34–35, printed pp.66–67. A qualification of the selected
// ascendant, not a universal strength score or cancellation.
const F=require('../rational.cjs'),B=require('../muhurta-bala-operators.cjs'),G=require('./martanda-graha.cjs'),C=require('../varga-cells.cjs')
const {projectVargas}=require('../sky.cjs')
const POLICY='martanda_34_35_lagna_shadvarga'
const LORDS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const DIRECTIONS=['lagna_lord_to_varga_lord','varga_lord_to_lagna_lord']
const unique=xs=>[...new Set(xs)].sort((a,b)=>a-b)
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
function lordVector(longitude,diag){
 const signs=projectVargas(longitude,C.DIVISIONS,diag)
 return C.DIVISIONS.map(d=>({division:'D'+d,sign:signs['D'+d],lord:LORDS[signs['D'+d]]}))
}
// A repeated lord has one nature within each branch. Preserve its
// multiplicity rather than independently resolving six Boolean flags.
function countPossibilities(vector,classify){
 const groups=[]
 for(const v of vector){
  let g=groups.find(g=>g.lord===v.lord)
  if(!g){g={lord:v.lord,divisions:[],classification:classify(v.lord)};groups.push(g)}
  g.divisions.push(v.division)
 }
 let counts=[0]
 for(const g of groups){
  const v=g.classification.value,n=g.divisions.length
  counts=unique(counts.flatMap(k=>v===null?[k,k+n]:[k+(v?n:0)]))
 }
 const possible=unique(counts.map(n=>Number(n<4))).map(Boolean)
 const status=possible.length===1?'determined':groups.some(g=>g.classification.value===null&&g.classification.status==='unavailable')?'unavailable':'underdetermined'
 return {groups,counts,possible,status}
}
function evaluate(c,o,diag){
 const a=o.martandaShadvarga
 if(a==null)return missing('explicit_shadvarga_opinion_required')
 if(typeof a!=='object'||Array.isArray(a))throw Error('invalid Shadvarga policy')
 if(a.policy!==POLICY||!['benefic_lords','natural_friend_lords'].includes(a.qualification)||typeof a.source!=='string'||!a.source.trim())return missing('compatible_shadvarga_policy_required')
 if(a.qualification==='natural_friend_lords'&&!DIRECTIONS.includes(a.friendship_direction))return missing('explicit_shadvarga_friendship_direction_required')
 if(a.qualification==='benefic_lords'&&a.friendship_direction!==undefined)throw Error('friendship direction belongs to the alternative opinion')
 const L=B.bodyPosition(c,'lagna')
 if(!L)return missing('compatible_current_lagna_required')
 const nature=a.qualification==='benefic_lords'?G.nature(c):null
 if(a.qualification==='benefic_lords'&&!nature)return missing('compatible_graha_nature_snapshot_required')
 const points=C.representatives(F.str(L.longitude),F.str(L.error))
 const branches=points.map(representative_deg=>{
  const vargas=lordVector(representative_deg,diag),lagna_lord=vargas[0].lord
  const classify=body=>{
   if(nature){const v=nature.saumya[body];return {status:v.status,value:v.value,...(v.reason?{reason:v.reason}:{})}}
   const rel=a.friendship_direction===DIRECTIONS[0]?G.friendship(lagna_lord,body):G.friendship(body,lagna_lord)
   // Own is a separate relation, not automatically a friend.
   return {status:'determined',value:rel==='friend',relationship:rel}
  }
  return {representative_deg,lagna_lord,vargas,...countPossibilities(vargas,classify)}
 })
 const counts=unique(branches.flatMap(b=>b.counts)),possible=unique(counts.map(n=>Number(n<4))).map(Boolean)
 const status=possible.length===1?'determined':branches.some(b=>b.status==='unavailable')?'unavailable':'underdetermined'
 const raw_match=status==='determined'?possible[0]:null
 const input={policy:POLICY,qualification:a.qualification,friendship_direction:a.friendship_direction??null,lagna:{longitude:F.str(L.longitude),error:F.str(L.error)},...(nature?{nature_policy:G.NATURE,positions:nature.positions,phase_tithi30:nature.papa.moon.tithi30??null,nature:Object.fromEntries(Object.entries(nature.papa).map(([k,v])=>[k,{status:v.status,value:v.value}]))}:{})}
 return {status,raw_match,value:raw_match,possible,minimum_favorable:4,favorable_count_min:counts[0],favorable_count_max:counts[counts.length-1],possible_favorable_counts:counts,qualification_match:raw_match===null?null:!raw_match,qualification_opinion:a.qualification,branches,reason:status==='determined'?null:status==='unavailable'?'required_varga_lord_nature_unresolved':'admitted_varga_alternatives',identity_input:status==='determined'?input:null,source_event:{policy:a.source,lagna:L.source,nature:nature?.source_event??null},qualification:'Selected four-of-six Lagna qualification only. Alternative friendship reference direction is declared reconstruction; own not equated with friend. Joint longitude cells preserved, conditional nature combinations conservatively overapproximated. Not a total Graha/Lagna Bala definition or cancellation.'}
}
module.exports={POLICY,LORDS,lordVector,countPossibilities,evaluate}
