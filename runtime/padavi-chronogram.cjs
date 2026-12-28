'use strict'
// Research-only decoding of two explicitly identified commentary readings.
const POLICY='padavi_commentary_katapayadi'
const map=Object.freeze({k:1,kh:2,g:3,gh:4,'ṅ':5,c:6,ch:7,j:8,jh:9,'ñ':0,'ṭ':1,'ṭh':2,'ḍ':3,'ḍh':4,'ṇ':5,t:6,th:7,d:8,dh:9,n:0,p:1,ph:2,b:3,bh:4,m:5,y:1,r:2,l:3,v:4,'ś':5,'ṣ':6,s:7,h:8})
function decode(consonants){
 if(!Array.isArray(consonants)||!consonants.length||consonants.length>128)throw Error('explicit 1..128 vowel-bearing consonants required')
 const digits=consonants.map(c=>{if(typeof c!=='string'||!Object.hasOwn(map,c.normalize('NFC')))throw Error('unmapped or unsegmented consonant');return map[c.normalize('NFC')]})
 const decimal_digits=digits.slice().reverse().join('')
 return {digits,decimal_digits,value:BigInt(decimal_digits).toString()}
}
function evaluate(o,d){
 const x=o.padaviChronogram
 if(x==null)return {status:'unavailable',reason:'explicit_padavi_chronogram_policy_required'}
 if(typeof x!=='object'||Array.isArray(x)||x.policy!==POLICY||typeof x.source!=='string'||!x.source.trim()||typeof x.reading!=='string'||!Object.hasOwn(d.readings,x.reading))throw Error('explicit identified reading and provenance required')
 const r=d.readings[x.reading],a=decode(r.selected_consonants)
 if(a.value!==r.expected)throw Error('chronogram witness invariant')
 return {status:'determined',...a,phrase:r.phrase,selected_consonants:r.selected_consonants.slice(),reading:x.reading,reading_status:r.reading_status,meaning:r.meaning,policy:POLICY,source_input:x.source,research_only:true}
}
module.exports={decode,evaluate,POLICY}
