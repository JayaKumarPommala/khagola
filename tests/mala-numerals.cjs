'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),{POLICY}=require('../runtime/mala-numerals.cjs')
const id='muhurta-mala',m=M.create(id),mart=M.create('muhurta-martanda'),frame='conventional_equal_sidereal'
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const options=x=>({policy:POLICY,source:'synthetic segmented fixture',...x})
const run=(field,x)=>m.evaluate({}, {fields:field,malaNumerals:options(x)}).results[field]
const canonical=['indu','yama','rāma','yuga','iṣu','rasa','ṛṣi','vasu','nanda']
for(const [n,terms] of Object.entries(M.profiles[id].fields.word_numeral_value.groups))for(const token of terms){
 const r=run('word_numeral_value',{token});eq(r.value,Number(n));eq(r.source_tier,'secondary_quote_provisional')
}
for(let n=0;n<=999;n++){
 const tokens=String(n).split('').reverse().map(x=>x==='0'?'0':canonical[Number(x)-1])
 const z=run('word_digit_sequence',{tokens});eq(z.value,String(n));eq(z.order,'units_first')
}
eq(run('word_digit_sequence',{tokens:['0','0','rāma']}).value,'300')
eq(run('word_digit_sequence',{tokens:['indu','0','0']}).decimal_digits,'001')
eq(run('word_digit_sequence',{tokens:['tithi','indu']}).reason,'multi_digit_word_requires_explicit_packing_policy')
eq(run('word_numeral_value',{token:'tithi'}).value,15);eq(run('word_numeral_value',{token:'tāna'}).value,49)
eq(run('word_numeral_value',{token:'abhra'}).status,'unavailable')
eq(run('word_digit_sequence',{tokens:['unknown']}).status,'unavailable')
eq(run('word_numeral_value',{token:'rāma'.normalize('NFD')}).value,3)
A.throws(()=>run('word_digit_sequence',{tokens:[]}));checks++
A.throws(()=>run('word_digit_sequence',{tokens:[1]}));checks++
const sel=R.select({rules:[id],ruleFields:{[id]:'word_digit_sequence'},ruleInputs:{[id]:{malaNumerals:options({tokens:['rasa','svara','bha']})}}})
eq(R.evaluateContext({},sel).rulesByProvider[id].results.word_digit_sequence.reason,'multi_digit_word_requires_explicit_packing_policy')
for(let i=0;i<27;i++)for(let j=0;j<27;j++){
 const c={frame,nakshatra:{index:j}},o={fields:['tara_ordinal','tara_raw_exclusion'],natalNakshatra:{index:i,frame}}
 const r=mart.evaluate(c,o).results,k=(j-i+27)%27%9+1
 eq(r.tara_ordinal.value,k);eq(r.tara_raw_exclusion.raw_match,[3,5,7].includes(k))
}
console.log('PASS '+checks+' Mala word-numeral and Martanda tara checks')
