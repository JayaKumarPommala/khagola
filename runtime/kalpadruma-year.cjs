'use strict'
// Attributed post-colophon Ratnamala quotation, not a native calendar engine.
const POLICY='ratnamala_quoted_current_saka'
function evaluate(o,d){
 const x=o.kalpadrumaYear
 if(x==null)return {status:'unavailable',reason:'explicit_current_saka_year_required'}
 if(!x||typeof x!=='object'||Array.isArray(x)||x.policy!==POLICY||typeof x.source!=='string'||!x.source.trim())throw Error('explicit quoted Ratnamala policy and input provenance required')
 const v=x.current_saka_year
 if(!(typeof v==='number'&&Number.isSafeInteger(v)&&v>=1)&&!(typeof v==='string'&&/^[1-9][0-9]{0,99}$/.test(v)))throw Error('positive exact current Saka year required')
 const y=BigInt(v),c=d.constants
 if(c.multiplier!==22||c.addend!==4291||c.divisor!==1875||c.cycle!==60)throw Error('unexpected quoted source constants')
 const n=22n*y+4291n,q=n/1875n,r=n%1875n,total=y+q,raw=total%60n
 return {status:'determined',current_saka_year:String(y),numerator:String(n),quotient:String(q),division_remainder:Number(r),cycle_total:String(total),cycle_remainder:Number(raw),value:Number(raw||60n),index_basis:'one_based_prabhava_zero_maps_to_60',policy:POLICY,attribution:d.attribution,corroboration:d.corroboration,source_input:x.source}
}
module.exports={evaluate,POLICY}
