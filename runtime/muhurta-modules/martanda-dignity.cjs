'use strict'
// Samskara 15 and quoted Brihat Jataka, print p.27; marriage 4–5.
// Dignity is not an independently established total strength.
const O=require('../muhurta-operators.cjs'),B=require('../muhurta-bala-operators.cjs'),F=require('../rational.cjs'),G=require('./martanda-graha.cjs')
const POLICY='martanda_3_15_own_exalted_sign'
const BRIDE='martanda_3_15_bride_birth_moon'
const LORDS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const EXALTED=Object.freeze({sun:0,moon:1,mars:9,mercury:5,jupiter:3,venus:11,saturn:6})
const ADVERSE=[4,8,12]
const nonblank=v=>typeof v==='string'&&!!v.trim()
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function classify(body,sign){
 if(!Object.hasOwn(EXALTED,body)||!Number.isInteger(sign)||sign<0||sign>11)throw Error('classical body and sign index required')
 const lord=LORDS[sign],own=lord===body,exalted=EXALTED[body]===sign,debilitated=(EXALTED[body]+6)%12===sign
 return {sign,lord,own,exalted,debilitated,natural_relationship:G.friendship(body,lord),own_or_exalted:own||exalted}
}
function collapse(values){
 const possible=[...new Set(values)].sort((a,b)=>Number(a)-Number(b))
 return {status:possible.length===1?'determined':'underdetermined',raw_match:possible.length===1?possible[0]:null,possible}
}
function evaluate(c,o,d){
 const generic=d.component==='graha_own_or_exalted_sign'
 const x=generic?o.martandaDignity:o.martandaJupiterMarriage
 if(x==null)return missing(generic?'explicit_dignity_subject_required':'explicit_bride_natal_reference_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid Martanda dignity policy')
 if(x.policy!==(generic?POLICY:BRIDE)||!nonblank(x.source))return missing('compatible_dignity_policy_required')
 const body=generic?x.body:'jupiter'
 if(!Object.hasOwn(EXALTED,body))throw Error('classical dignity subject required')
 const p=B.bodyPosition(c,body)
 if(!p)return missing('compatible_body_position_required')
 const natal=generic?null:O.janmaRashi(c,o)
 if(!generic&&!natal)return missing('compatible_bride_birth_moon_sign_required')
 const branches=p.signs.map(sign=>{
  const v=classify(body,sign)
  if(generic)return v
  const house=(sign-natal[0]+12)%12+1,target=ADVERSE.includes(house)
  return {...v,natal_house:house,target,relief:target&&v.own_or_exalted}
 })
 const values=branches.map(v=>generic?v.own_or_exalted:d.component==='marriage_jupiter_natal_adverse'?v.target:v.relief)
 const r=collapse(values)
 const input={policy:x.policy,body,signs:p.signs,...(!generic?{bride_natal_sign:natal[0],reference:'bride_birth_moon'}:{})}
 return {...r,body,branches,admitted_signs:p.signs,exaltation_sign:EXALTED[body],debilitation_sign:(EXALTED[body]+6)%12,own_signs:LORDS.flatMap((v,i)=>v===body?[i]:[]),identity_input:r.status==='determined'?input:null,source_event:{policy:x.source,body:p.source,...(!generic?{natal:o.janmaRashi.source}:{})},...(r.status==='underdetermined'?{reason:'admitted_dignity_or_natal_house_alternatives'}:{}),qualification:generic?'Own or exalted sign membership only; no total Graha Bala or strength threshold.':'Selected Samskara 15 adverse natal-relative Jupiter positions for the bride and its explicit dignity exception only; worship, Vedha, other restrictions and total suitability not evaluated.'}
}
module.exports={POLICY,BRIDE,EXALTED,classify,evaluate}
