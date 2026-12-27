'use strict'
const assert=require('node:assert/strict')
const {study}=require('../runtime/synchronization-study.cjs')
const fixture=require('../data/synchronization-reference-2026-12.json'),options=require('../data/multi-rule-options-2026-12.json')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
const result=study({...fixture,...options},{diagnostics:true})
const base=result.referenceRuleEvaluation
eq(base.rulesByProvider.atharvana.results.vara.index,6)
eq(base.rulesByProvider.atharvana.results.karana.name,'Bālava')
eq(base.rulesByProvider['siddhantic-yoga'].results.nitya_yoga.index,0)
for(const x of [base,...result.rows.map(r=>r.ruleEvaluation)]){
 const by=x.rulesByProvider,a=by.atharvana.results,m=by['muhurta-cintamani'].results,y=by['siddhantic-yoga'].results.nitya_yoga
 eq(a.vara.index,6);eq(a.tithi.siddhartha_match,true);eq(m.siddha_tithi.raw_match,true)
 for(const k of ['visa','dagdha','hutasana','yamaghanta','sarvarthasiddhi','utpata','mrtyu','kana','siddhi'])eq(m[k].raw_match,false)
 eq(m.utpata_group.offset,24);eq(m.utpata_group.value,'none')
 eq(m.tithi_deity.value,'Gaṇeśa');eq(m.vinasa.status,'unavailable');eq(m.amritasiddhi.status,'unavailable')
 eq(y.index,0);eq(y.name,'Viṣkambha');eq(x.ruleComparisons.map(c=>c.status),['agreement','different_semantics'])
 console.log(by.atharvana.astronomical_provider+' '+a.karana.name+' '+y.sum_deg+' '+y.execution)
}
for(const row of result.rows)eq(row.authoritativeRuleEvaluation,base)
eq(result.rows.map(r=>r.ruleEvaluation.rulesByProvider.atharvana.results.karana.name),['Bālava','Bālava','Bava','Bava'])
eq(result.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,3)
eq(result.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='surya-siddhanta-mean').length,3)
eq(result.diagnostics.events.filter(e=>e.event==='rule_provider_complete').length,15)
eq(result.diagnostics.events.filter(e=>e.event==='invariant'&&!e.ok).length,0)
eq(result.diagnostics.dropped_events,0)
const noSun=study({...fixture,...options,providers:fixture.providers.slice(0,1),ruleContext:undefined})
eq(noSun.referenceRuleEvaluation.rulesByProvider.atharvana.results.vara.status,'unavailable')
eq(noSun.referenceRuleEvaluation.rulesByProvider['muhurta-cintamani'].results.siddha_tithi.status,'unavailable')
eq(noSun.referenceRuleEvaluation.rulesByProvider['siddhantic-yoga'].results.nitya_yoga.index,0)
console.log('PASS '+checks+' synchronized multi-rule integration assertions; '+result.diagnostics.vm_calls+' VM calls / '+result.diagnostics.vm_steps+' instructions')
