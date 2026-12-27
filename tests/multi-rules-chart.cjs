'use strict'
const assert=require('node:assert/strict')
const K=require('../runtime/sky.cjs')
const R=require('../runtime/rules.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const rules=['atharvana','muhurta-cintamani','siddhantic-yoga'],sunrise={start:'14',end:'15',axis:'model_day',weekday:5,source:'synthetic native day interval'}
for(const model of ['lagadha','surya-siddhanta-mean']){
 const req={model,day:'915/62',chartType:'D9',diagnostics:true}
 const base=K.chart(req)
 const result=K.chart({...req,rules,ruleContext:{sunrise},ruleFields:{atharvana:['tithi','vara','yoga'],'muhurta-cintamani':['siddha_tithi','utpata_group'],'siddhantic-yoga':'nitya_yoga'}})
 const {rulesByProvider,ruleComparisons,ruleIdentity,diagnostics,...body}=result,{diagnostics:oldDiag,...old}=base
 eq(body,old)
 eq(Object.keys(rulesByProvider),rules)
 eq(ruleIdentity.input_key.length,64);eq(ruleIdentity.context_key.length,64)
 eq(rulesByProvider.atharvana.results.vara.index,5)
 eq(rulesByProvider.atharvana.results.tithi.siddhartha_match,model==='lagadha')
 eq(rulesByProvider['muhurta-cintamani'].results.siddha_tithi.raw_match,model==='lagadha')
 eq(ruleComparisons.map(x=>x.status),['agreement','different_semantics'])
 eq(diagnostics.events.filter(e=>e.event==='vm'&&e.program===model).length,1)
 eq(diagnostics.events.filter(e=>e.event==='vm'&&e.program==='sky').length,oldDiag.events.filter(e=>e.event==='vm'&&e.program==='sky').length)
 eq(diagnostics.vm_calls-oldDiag.vm_calls,3)
 eq(diagnostics.events.filter(e=>e.event==='rule_provider_complete').length,3)
 const empty=K.chart({...req,rules,ruleFields:Object.fromEntries(rules.map(id=>[id,[]]))})
 eq(empty.diagnostics.vm_steps,oldDiag.vm_steps);eq(empty.diagnostics.vm_calls,oldDiag.vm_calls)
 const single=K.chart({...req,rules:'atharvana',ruleFields:'tithi',ruleInputs:{sunrise}})
 eq(single.rules.results.tithi.siddhartha_match,model==='lagadha')
 eq(single.rulesByProvider,undefined);eq(single.rules.source_tier,undefined)
 console.log(model+' base '+oldDiag.vm_steps+' steps, multi-rule '+diagnostics.vm_steps+' steps; '+(diagnostics.vm_calls-oldDiag.vm_calls)+' added calls')
}
for(const invalid of [{rules:['atharvana','atharvana']},{rules:['unknown']},{rules:['atharvana'],ruleFields:{atharvana:'unknown'}},{rules:['atharvana'],ruleInputs:{'muhurta-cintamani':{}}}]){
 let caught;try{K.chart({day:'0',diagnostics:true,...invalid})}catch(e){caught=e}
 eq(Boolean(caught),true);eq(caught.diagnostics.vm_calls,0)
}
const absolute=K.create({model:'lagadha',epoch:'2000-01-01T06:00:00Z'}).birth({birth:{dateTime:'2026-12-27T01:32:40-06:00'},earth:{latitude:'32.81',longitude:'-96.95'},rules,ruleContext:{sunrise:{start:'1772208764/720',end:'3544418969/1440',axis:'julian_date_ut',weekday:6,source:'rounded Irving fixture'}},ruleFields:{atharvana:'vara','muhurta-cintamani':'visa','siddhantic-yoga':[]}})
eq(absolute.panchanga.vara,'Sunday');eq(absolute.rulesByProvider.atharvana.results.vara.index,6)
const inverse=K.chart({longitude:'90',rules})
eq(Object.keys(inverse.rulesByProvider),rules);eq(inverse.rulesByProvider.atharvana.status,'unavailable')
const s=R.select({rules:'atharvana',ruleFields:[]})
s.entries[0].p={evaluate(c,o){eq(Object.isFrozen(c),true);eq(Object.isFrozen(c.phase),true);eq(Object.isFrozen(o),true);fail(()=>{c.phase.half_tithi_index=9});return {results:{}}}}
const input={phase:{half_tithi_index:0}}
R.evaluateContext(input,s);eq(input.phase.half_tithi_index,0)
console.log('PASS '+checks+' multi-rule chart integration assertions')
