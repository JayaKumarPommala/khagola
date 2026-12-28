'use strict'
// Textual arithmetic only, not architectural, financial or predictive guidance.
const missing=reason=>({status:'unavailable',reason})
function integer(x,lo,hi){let n;if(typeof x==='number'&&Number.isSafeInteger(x))n=BigInt(x);else if(typeof x==='string'&&/^(0|[1-9][0-9]{0,99})$/.test(x))n=BigInt(x);else throw Error('exact nonnegative integer required');if(n<lo||hi!==undefined&&n>hi)throw Error('integer outside textual input domain');return n}
function evaluate(key,o={}){
 const x=o.martandaHouse
 if(x==null)return missing('explicit_martanda_house_inputs_required')
 if(typeof x!=='object'||Array.isArray(x)||typeof x.source!=='string'||!x.source.trim())throw Error('house input provenance required')
 const result=v=>({status:'determined',...v,basis:'source_arithmetic_only',source_input:x.source})
 const absent=(...ks)=>ks.some(k=>x[k]==null)
 if(key==='house_kakini'){
  if(absent('group_a','group_b'))return missing('two_letter_group_ordinals_required')
  const a=integer(x.group_a,1n,8n),b=integer(x.group_b,1n,8n)
  return result({a_to_b:Number((2n*a+b)%8n),b_to_a:Number((2n*b+a)%8n),index_basis:'one_based_groups_raw_remainders'})
 }
 if(key==='house_area_residues'){
  if(absent('length','breadth','unit'))return missing('integer_dimensions_and_unit_required')
  if(typeof x.unit!=='string'||!x.unit.trim())throw Error('explicit counting unit required')
  const a=integer(x.length,1n)*integer(x.breadth,1n),r=8n*a%27n
  return result({area_count:String(a),length_unit:x.unit,aya_remainder:Number(a%8n),star_remainder:Number(r),vyaya_candidates:r===0n?[0,3]:[Number(r%8n)],zero_star_policy:r===0n?'unresolved_zero_vs_27':'not_needed'})
 }
 if(key==='house_star_sign'){
  if(absent('house_star_ordinal'))return missing('house_star_ordinal_required')
  let n=Number(integer(x.house_star_ordinal,1n,27n))-1
  for(let s=0;s<12;s++){const w=s%4===0?3:2;if(n<w)return result({value:s,index_basis:'zero_based_mesha_first'});n-=w}
  throw Error('house-star partition invariant')
 }
 if(key==='house_hall_code'){
  if(absent('halls'))return missing('four_ordered_hall_flags_required')
  if(!Array.isArray(x.halls)||x.halls.length!==4||x.halls.some(v=>typeof v!=='boolean'))throw Error('exactly four Boolean hall flags required')
  return result({value:1+x.halls.reduce((a,v,i)=>a+(v?2**i:0),0),index_basis:'one_based_configuration_source_order'})
 }
 if(key==='house_name_remainder'){
  if(absent('area_count','vyaya_count','name_syllables'))return missing('area_vyaya_and_syllable_counts_required')
  const a=integer(x.area_count,1n),v=integer(x.vyaya_count,0n,8n),n=integer(x.name_syllables,1n)
  return result({value:Number((a+v+n)%3n),index_basis:'raw_remainder'})
 }
 throw Error('unknown house arithmetic field')
}
module.exports={evaluate}
