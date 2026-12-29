'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const id='muhurta-padavi-purushottama',p=M.create(id),other=M.create('muhurta-padavi-subrahmanya')
const fields=['rikta_tithi_exclusion','ashtami_tithi_exclusion','vishti_karana_exclusion','fixed_karana_exclusion']
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
function c(h,error='0'){return {frame:'conventional_equal_sidereal',phase:{half_tithi_index:h,tithi_30:Math.floor(h/2)+1,elongation_deg:String(h*6+3),elongation_error_deg:error}}}
const expected=h=>[[3,8,13].includes(Math.floor(h/2)%15),Math.floor(h/2)%15===7,h>0&&h<57&&h%7===0,h===0||h>=57]
for(let h=0;h<60;h++){
 const r=p.evaluate(c(h),{fields}).results
 const e=expected(h)
 fields.forEach((k,i)=>{eq(r[k].raw_match,e[i]);eq(r[k].effective_match,null);eq(r[k].source_tier,'secondary_quote_provisional')})
 eq(e[2]&&e[3],false)
 // Explicitly cross the next half-tithi boundary, with no two-sided second-neighbor reach.
 const u=p.evaluate(c(h,'4'),{fields}).results
 const adj=[expected((h+59)%60),e,expected((h+1)%60)]
 fields.forEach((k,i)=>{const unanimous=adj.every(x=>x[i]===e[i]);eq(u[k].status,unanimous?'determined':'underdetermined');eq(u[k].raw_match,unanimous?e[i]:null)})
}
const all=p.evaluate({}, {fields:'all'}).results
for(const k of fields)eq(all[k].status,'unavailable')
eq(all.nityadosha_factor_inventory.value.length,21)
for(const k of ['calendar_rules','activity_rules','calendar_boundary'])eq(all[k].reason,'edition_collation_pending')
A.throws(()=>other.fields('rikta_tithi_exclusion'));checks++
const sel=R.select({rules:[id,'muhurta-padavi-subrahmanya'],ruleFields:{[id]:fields},ruleContext:{ruleIdentities:true}})
const r=R.evaluateContext(c(7),sel)
eq(r.rulesByProvider[id].results.rikta_tithi_exclusion.raw_match,true)
eq(r.rulesByProvider[id].results.vishti_karana_exclusion.raw_match,true)
eq(r.ruleIdentitiesByProvider[id].rikta_tithi_exclusion.dependencies,['tithi15'])
eq(r.ruleIdentitiesByProvider[id].fixed_karana_exclusion.dependencies,['half_tithi'])
const sr=r.rulesByProvider['muhurta-padavi-subrahmanya'].results
// The independent witness gained metadata and a gated research-only
// chronogram after this fixture was first written. Neither imports rules.
for(const k of fields)eq(Object.hasOwn(sr,k),false)
for(const k of ['calendar_rules','activity_rules','calendar_boundary'])eq(sr[k].reason,'edition_collation_pending')
eq(sr.witness_count_variants.status,'determined')
eq(sr.commentary_chronogram.reason,'explicit_padavi_chronogram_policy_required')
console.log('PASS '+checks+' Padavi quoted lunar membership and independence checks')
