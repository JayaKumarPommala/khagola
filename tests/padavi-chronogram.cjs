'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),{decode,POLICY}=require('../runtime/padavi-chronogram.cjs')
const id='muhurta-padavi-subrahmanya',p=M.create(id),field='commentary_chronogram'
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const input=reading=>({policy:POLICY,reading,source:'synthetic selection of identified witness'})
const run=reading=>p.evaluate({}, {fields:field,padaviChronogram:input(reading)}).results[field]
const a=run('composition'),b=run('proposed_count')
eq(a.digits,[4,9,9,1,9,6,1]);eq(a.value,'1691994');eq(a.reading_status,'reported_reading');eq(a.research_only,true)
eq(b.value,'44');eq(b.reading_status,'editorial_restoration_proposal')
eq(a.source_tier,'secondary_quote_provisional')
const cols=[['ñ','n'],['k','ṭ','p','y'],['kh','ṭh','ph','r'],['g','ḍ','b','l'],['gh','ḍh','bh','v'],['ṅ','ṇ','m','ś'],['c','t','ṣ'],['ch','th','s'],['j','d','h'],['jh','dh']]
for(let n=0;n<cols.length;n++)for(const c of cols[n])eq(decode([c]).value,String(n))
const canonical=cols.map(x=>x[0])
for(let n=0;n<1000;n++){const tokens=String(n).split('').reverse().map(v=>canonical[Number(v)]);eq(decode(tokens).value,String(n))}
eq(decode(['v','n','n']).decimal_digits,'004')
eq(decode(['v','n','n']).value,'4')
A.throws(()=>decode(['vṛ']));checks++
A.throws(()=>decode([]));checks++
A.throws(()=>run('unknown'));checks++
eq(p.evaluate({},{}).results[field].status,'unavailable')
const sel=R.select({rules:[id],ruleFields:{[id]:field},ruleInputs:{[id]:{padaviChronogram:input('composition')}}})
eq(R.evaluateContext({},sel).rulesByProvider[id].results[field].value,'1691994')
const other=M.create('muhurta-darpana').evaluate({},{}).results
eq(other.trade_rules.reason,'edition_collation_pending');eq(other.trade_preview_candidates.source_tier,'translation_preview_unverified')
console.log('PASS '+checks+' Padavi chronogram and source-gating checks')
