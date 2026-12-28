'use strict'
// Deterministic finite audit. Does not manufacture source text or auto-promote fields.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const P=require('../src/svm/classical-muhurta-profiles.json')
const Q=require('../data/classical-completion.json')
const M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const report=[]
for(const [id,w] of Object.entries(Q.providers)){
 const p=P[id];assert.ok(p,id);R.select({rules:id,ruleFields:'all'})
 const rows=Object.entries(p.fields),pending=rows.filter(([,v])=>v.kind==='pending').map(([k])=>k),metadata=rows.filter(([,v])=>v.kind==='metadata').length
 for(const [k,d] of rows)if(d.kind!=='pending'){assert.ok(d.verse,id+'.'+k+' needs verse');assert.ok(d.source||p.sources?.length,id+'.'+k+' needs source')}
 const result=M.create(id).evaluate({}, {fields:'all'}).results
 for(const key of pending)assert.equal(result[key].reason,'edition_collation_pending')
 report.push({id,executable_fields:rows.length-pending.length-metadata,metadata_fields:metadata.length,pending_fields:pending,source_coverage:w})
}
console.log(JSON.stringify({providers:report,complete:report.every(x=>x.source_coverage.status==='complete'&&x.source_coverage.reviewed===x.source_coverage.expected&&x.pending_fields.length===0)},null,2))
if(process.argv.includes('--test')){
 for(const file of ['tests/classical-muhurta.cjs','tests/solar-dagdha.cjs','tests/martanda-intervals.cjs','tests/martanda-house.cjs','tests/kalpadruma-year.cjs','tests/dipaka-cycles.cjs','tests/padavi-quoted.cjs','tests/mala-numerals.cjs']){
  const r=spawnSync(process.execPath,[file],{stdio:'inherit'});if(r.status!==0)process.exit(r.status??1)
 }
}
if(process.argv.includes('--require-complete')&&report.some(x=>x.source_coverage.status!=='complete'||x.source_coverage.reviewed!==x.source_coverage.expected||x.pending_fields.length))process.exitCode=2
