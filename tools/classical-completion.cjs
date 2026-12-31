'use strict'
// Deterministic finite audit. Does not manufacture source text or auto-promote fields.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const P=require('../src/svm/classical-muhurta-profiles.json')
const Q=require('../data/classical-completion.json')
const M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const report=[]
const complete=x=>{const w=x.source_coverage;return w.status==='complete'&&Number.isSafeInteger(w.expected)&&w.expected>0&&Number.isSafeInteger(w.reviewed)&&w.reviewed===w.expected&&x.pending_fields.length===0}
for(const [id,w] of Object.entries(Q.providers)){
 const p=P[id];assert.ok(p,id);R.select({rules:id,ruleFields:'all'})
 const rows=Object.entries(p.fields),pending=rows.filter(([,v])=>v.kind==='pending').map(([k])=>k),metadata=rows.filter(([,v])=>v.kind==='metadata').length
 for(const [k,d] of rows)if(d.kind!=='pending'){assert.ok(d.verse,id+'.'+k+' needs verse');assert.ok(d.source||p.sources?.length,id+'.'+k+' needs source')}
 const result=M.create(id).evaluate({}, {fields:'all'}).results
 for(const key of pending)assert.equal(result[key].reason,'edition_collation_pending')
 const research=rows.filter(([,d])=>d.kind!=='pending'&&d.kind!=='metadata'&&d.research_only===true).length
 report.push({id,executable_fields:rows.length-pending.length-metadata,researched_notation_or_quoted_fields:research,other_executable_fields:rows.length-pending.length-metadata-research,metadata_fields:metadata,pending_fields:pending,source_coverage:w})
}
console.log(JSON.stringify({providers:report,complete:report.every(complete)},null,2))
if(process.argv.includes('--test')){
 for(const file of ['tests/classical-muhurta.cjs','tests/solar-dagdha.cjs','tests/martanda-intervals.cjs','tests/martanda-house.cjs','tests/kalpadruma-year.cjs','tests/dipaka-cycles.cjs','tests/dipaka-windows.cjs','tests/dipaka-ghata-vedha.cjs','tests/dipaka-activities.cjs','tests/dipaka-temporal.cjs','tests/muhurta-consolidated.cjs','tests/muhurta-source-recovery.cjs','tests/muhurta-corpus-continuation.cjs','tests/muhurta-candidate-closure.cjs','tests/muhurta-extraction-closure.cjs','tests/muhurta-nirnaya.cjs','tests/muhurta-activity-knowledge.cjs','tests/muhurta-bala.cjs','tests/muhurta-relief.cjs','tests/muhurta-parihara.cjs','tests/muhurta-moon-parihara.cjs','tests/muhurta-cintamani-gochara.cjs','tests/muhurta-cintamani-geometry.cjs','tests/muhurta-mala-lunar-gochara.cjs','tests/muhurta-architecture.cjs','tests/muhurta-engine.cjs','tests/shared-engine.cjs','tests/padavi-quoted.cjs','tests/mala-numerals.cjs','tests/padavi-chronogram.cjs','tests/muhurta-source-batch.cjs']){
  const r=spawnSync(process.execPath,[file],{stdio:'inherit'});if(r.status!==0)process.exit(r.status??1)
 }
}
if(process.argv.includes('--require-complete')&&!report.every(complete))process.exitCode=2
