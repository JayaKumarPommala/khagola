'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),{POLICY}=require('../runtime/kalpadruma-year.cjs')
const p=M.create('muhurta-kalpadruma'),field='quoted_ratnamala_year'
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const options=y=>({policy:POLICY,current_saka_year:y,source:'synthetic exact year fixture'})
const run=y=>p.evaluate({}, {fields:field,kalpadrumaYear:options(y)}).results[field]
for(let y=1;y<=3750;y++){
 const r=run(y),n=22*y+4291,q=Math.floor(n/1875),raw=(y+q)%60
 eq(r.quotient,String(q));eq(r.division_remainder,n%1875);eq(r.cycle_remainder,raw);eq(r.value,raw||60)
 eq(run(y+1875).cycle_remainder,(raw+37)%60)
 eq(run(y+112500).value,r.value)
}
eq(run('1000000000000000000000000').numerator,'22000000000000000000004291')
eq(p.evaluate({},{}).results[field].reason,'explicit_current_saka_year_required')
eq(run(1948).source_tier,'catalog_excerpt_provisional')
for(const bad of [0,-1,1.25,'01','-1','1e3',Number.MAX_SAFE_INTEGER+1]){A.throws(()=>run(bad));checks++}
const sel=R.select({rules:['muhurta-kalpadruma'],ruleFields:{'muhurta-kalpadruma':field},ruleInputs:{'muhurta-kalpadruma':{kalpadrumaYear:options(1948)}}})
eq(R.evaluateContext({},sel).rulesByProvider['muhurta-kalpadruma'].results[field].value,run(1948).value)
eq(p.evaluate({},{}).results.regional_year_remainder.reason,'edition_collation_pending')
console.log('PASS '+checks+' attributed Ratnamala arithmetic and adapter checks')
