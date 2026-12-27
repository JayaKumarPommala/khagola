'use strict'
const assert=require('node:assert/strict')
const K=require('../runtime/sky.cjs')
const A=require('../runtime/atharvana.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
for(const model of ['lagadha','surya-siddhanta-mean']){
 const req={model,day:'915/62',chartType:'D9'}
 const base=K.chart(req)
 const {rules,diagnostics,...same}=K.chart({...req,rules:'atharvana',ruleFields:'all',ruleInputs:{natalNakshatra:{index:0,frame:A.FRAME}},diagnostics:true})
 eq(same,base)
 eq(rules.astronomical_provider,model)
 eq(rules.results.karana.half_tithi_index,base.panchanga.tithi.half_tithi_index)
 eq(rules.results.vara.status,'unavailable')
 eq(rules.results.gnomon.status,'unavailable')
 eq(rules.results.tara.status,'determined')
 eq(diagnostics.events.filter(e=>e.event==='vm'&&e.program==='atharvana').length,1)
}
const plain=K.chart({day:'0',diagnostics:true})
eq(plain.diagnostics.vm_calls,3);eq(plain.rules,undefined)
const weights=K.chart({day:'0',diagnostics:true,rules:'atharvana',ruleFields:['weights','yoga']})
eq(weights.diagnostics.vm_calls,3);eq(weights.rules.results.yoga.status,'unavailable')
eq(K.chart({longitude:'90',rules:'atharvana'}).rules.status,'unavailable')
console.log('PASS '+checks+' Atharvana chart integration assertions')
