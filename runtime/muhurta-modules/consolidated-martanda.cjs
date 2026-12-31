'use strict'
// Marriage 30–31 selected sign/navamsa subsets; not complete Bala.
const B=require('../muhurta-bala-operators.cjs'),C=require('../rule-certainty.cjs'),F=require('../rational.cjs'),G=require('./martanda-graha.cjs')
const POLICY='martanda_4_30_31_selected_signs'
const LORDS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const missing=reason=>({status:'unavailable',raw_match:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
function natal(c,x,ref){
 if(!x||typeof x!=='object'||Array.isArray(x)||x.reference!==ref||x.frame!==c.frame||x.convention!=='equal_sidereal_12_v1'||x.status!=null&&x.status!=='determined'||!nonblank(x.source))return null
 if(!Number.isInteger(x.index)||x.index<0||x.index>11)throw Error('invalid natal sign')
 return x
}
function pair(n,s){
 const target=(n+7)%12,a=LORDS[n],b=LORDS[target],same=a===b,forward=G.friendship(a,b),reverse=G.friendship(b,a)
 return {natal_sign:n,eighth_sign:target,lagna_sign:s,natal_lord:a,eighth_lord:b,same_lord:same,forward_friendship:forward,reverse_friendship:reverse,target:s===target,relief:s===target&&(same||forward==='friend'&&reverse==='friend')}
}
function navamsa(cell,moonSign=null){
 if(!Number.isInteger(cell)||cell<0||cell>=108)throw Error('invalid D9 cell')
 const sign=Math.floor(cell/9),d9=cell%12,part=cell%9
 return {cell,sign,d9,part,praised:[2,5,8,10].includes(d9),final_nonvargottama:part===8&&d9!==sign,movable_condition:sign%3===0&&d9%3===0&&(moonSign===null?null:[6,9].includes(moonSign))}
}
function evaluate(c,o,d){
 const a=o.martandaNatalMarriage,L=B.bodyPosition(c,'lagna')
 if(!a||a.policy!==POLICY||!nonblank(a.source))return missing('explicit_selected_marriage_30_31_policy_required')
 if(!L)return missing('compatible_current_lagna_required')
 let branches,values,input={policy:POLICY,lagna_deg:F.str(L.longitude),lagna_error:F.str(L.error)},source={policy:a.source,lagna:L.source}
 if(['natal_eighth','natal_eighth_relief'].includes(d.component)){
  const n=natal(c,a[d.reference],d.reference)
  if(!n)return missing('independent_'+d.reference+'_sign_required')
  branches=L.signs.map(s=>pair(n.index,s));values=branches.map(b=>d.component==='natal_eighth'?b.target:b.relief)
  input={...input,reference:d.reference,natal_sign:n.index};source.natal=n.source
 }else{
  const cells=C.sectors(F.str(L.longitude),'10/3',F.str(L.error)).indices,M=d.component==='movable_navamsa'?B.bodyPosition(c,'moon'):null
  if(d.component==='movable_navamsa'&&!M&&!cells.every(k=>Math.floor(k/9)%3!==0||k%12%3!==0))return missing('compatible_moon_sign_required')
  branches=cells.flatMap(k=>(M?.signs??[null]).map(m=>navamsa(k,m)))
  values=branches.map(b=>d.component==='praised_navamsa'?b.praised:d.component==='final_navamsa'?b.final_nonvargottama:b.movable_condition)
  input={...input,cells,...(M?{moon_signs:M.signs}:{})};source.moon=M?.source??null
 }
 const possible=[...new Set(values)].sort((a,b)=>Number(a)-Number(b)),status=possible.length===1?'determined':'underdetermined'
 return {status,raw_match:status==='determined'?possible[0]:null,possible,branches,identity_input:status==='determined'?input:null,source_event:source,qualification:'Selected source-specific raw subset, not complete Rasi/Amsa Suddhi, total Bala, or forecast.'}
}
module.exports={POLICY,pair,navamsa,evaluate}
