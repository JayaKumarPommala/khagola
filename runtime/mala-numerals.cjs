'use strict'
// Literal secondary-quoted word-number vocabulary. No Sanskrit compound parser.
const missing=reason=>({status:'unavailable',reason})
const POLICY='mala_quoted_word_numerals'
function evaluate(key,o,profile){
 const x=o.malaNumerals
 if(x==null)return missing('explicit_mala_numeral_input_required')
 if(typeof x!=='object'||Array.isArray(x)||x.policy!==POLICY||typeof x.source!=='string'||!x.source.trim())throw Error('explicit Mala numeral policy and input provenance required')
 const map=new Map()
 for(const [n,terms] of Object.entries(profile.fields.word_numeral_value.groups)){
  const value=Number(n);if(!Number.isInteger(value)||value<1||value>49)throw Error('invalid numeral table')
  for(const t of terms){if(map.has(t))throw Error('ambiguous numeral table');map.set(t,value)}
 }
 const term=t=>{if(typeof t!=='string'||!t.length||t.length>80||t!==t.trim())throw Error('explicit segmented numeral token required');return t.normalize('NFC')}
 const base={policy:POLICY,source_input:x.source,basis:'secondary_quoted_lexical_mapping'}
 if(key==='word_numeral_value'){
  if(x.token==null)return missing('one_numeral_token_required')
  const token=term(x.token),v=map.get(token)
  return v===undefined?missing('word_not_established_in_selected_witness'):{status:'determined',value:v,token,...base}
 }
 if(key==='word_digit_sequence'){
  if(x.tokens==null)return missing('segmented_numeral_tokens_required')
  if(!Array.isArray(x.tokens)||!x.tokens.length||x.tokens.length>128)throw Error('1..128 explicit numeral tokens required')
  const digits=[],origins=[]
  for(const raw of x.tokens){
   const t=term(raw),literal=/^[0-9]$/.test(t),v=literal?Number(t):map.get(t)
   if(v===undefined)return {...missing('word_not_established_in_selected_witness'),token:t}
   if(v>9)return {...missing('multi_digit_word_requires_explicit_packing_policy'),token:t,word_value:v}
   digits.push(v);origins.push(literal?'caller_literal_digit':'quoted_word')
  }
  const ordered=digits.slice().reverse().join('')
  return {status:'determined',value:BigInt(ordered).toString(),decimal_digits:ordered,source_order_digits:digits,token_origins:origins,order:'units_first',...base}
 }
 throw Error('unknown Mala numeral field')
}
module.exports={evaluate,POLICY}
