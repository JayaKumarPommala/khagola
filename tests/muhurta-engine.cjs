'use strict'
const A=require('node:assert/strict')
const L=require('../runtime/lagadha.cjs'),K=require('../runtime/sky.cjs'),M=require('../runtime/muhurta-shastra.cjs'),P=require('../runtime/classical-muhurta.cjs')
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const fail=f=>{A.throws(f);checks++}
const day='915/62',req={day,chartType:'D9',diagnostics:true}
const plain=L.chart(req),base=L.muhurta({...req,modules:[{id:'dipaka',fields:[]}]})
eq(base.layers,plain.layers);eq(base.panchanga,plain.panchanga);eq(base.charts,plain.charts)
eq(base.diagnostics.vm_calls,plain.diagnostics.vm_calls);eq(base.diagnostics.vm_steps,plain.diagnostics.vm_steps)
eq(base.rulesByProvider['muhurta-dipaka'].results,{})
eq(base.muhurta_engine.astronomy_model,'lagadha')
eq(Object.keys(M.registry),['martanda','padavi','kalpadruma','mala','dipaka','darpana'])
const mods=[{id:'dipaka',fields:['solar_dagdha','nakshatra_nature']},{id:'martanda',fields:['nakshatra_nature','vishti_avoidance']}]
const r=L.muhurta({...req,modules:mods,ruleContext:{ruleIdentities:true}})
const legacy=K.chart({...req,model:'lagadha',rules:['muhurta-dipaka','muhurta-martanda'],ruleFields:{'muhurta-dipaka':mods[0].fields,'muhurta-martanda':mods[1].fields},ruleContext:{ruleIdentities:true}})
eq(r.layers,legacy.layers);eq(r.rulesByProvider,legacy.rulesByProvider);eq(r.ruleIdentitiesByProvider,legacy.ruleIdentitiesByProvider)
eq(r.diagnostics.vm_steps,legacy.diagnostics.vm_steps);eq(r.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(r.rulesByProvider['muhurta-dipaka'].results.solar_dagdha.raw_match,false)
eq(r.rulesByProvider['muhurta-dipaka'].results.nakshatra_nature.value,r.rulesByProvider['muhurta-martanda'].results.nakshatra_nature.value)
const all=L.muhurta({...req,modules:['martanda',{id:'padavi',witness:'purushottama'},'kalpadruma','mala','dipaka','darpana'].map(m=>typeof m==='string'?{id:m,fields:[]}:{...m,fields:[]})})
eq(all.muhurta_engine.modules.length,6);eq(all.diagnostics.vm_steps,plain.diagnostics.vm_steps)
eq(all.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
const both=L.muhurta({...req,modules:[{id:'padavi',witness:'purushottama',fields:[]},{id:'padavi',witness:'subrahmanya',fields:[]}]})
eq(Object.keys(both.rulesByProvider),['muhurta-padavi-purushottama','muhurta-padavi-subrahmanya'])
eq(L.createMuhurta().calculate({...req,modules:[{id:'dipaka',fields:[]}]}).layers,plain.layers)
for(const bad of [{modules:['padavi']},{modules:[{id:'padavi',witness:'unknown'}]},{modules:[{id:'padavi',witness:'purushottama'},{id:'padavi',witness:'purushottama'}]},{modules:['unknown']},{modules:['dipaka','dipaka']},{modules:[{id:'dipaka',witness:'other'}]},{modules:['dipaka'],rules:'atharvana'},{modules:['dipaka'],pipeline:[]},{modules:['dipaka'],astronomy_model:'surya-siddhanta-mean'}])fail(()=>L.muhurta({...req,...bad}))
// Shared data caches are scoped to a single request and do not contain weekday policies.
const C={day:'1/2',day_axis:'model_day',frame:'conventional_equal_sidereal',longitudes:{sun:'15',moon:'81'},phase:{elongation_deg:'66',half_tithi_index:11,tithi_30:6}}
const T=require('../runtime/muhurta-contracts.cjs');T.freeze(C)
const cache=T.createCache(C),d=P.create('muhurta-dipaka'),m=P.create('muhurta-martanda')
const x=d.evaluate(C,{fields:['solar_dagdha','nakshatra_nature']},null,cache),n=cache.size()
eq(cache.size(),3)
eq(m.evaluate(C,{fields:['nakshatra_nature']},null,cache),m.evaluate(C,{fields:['nakshatra_nature']}))
eq(cache.size(),n)
const empty=L.muhurta({...req,modules:[]});eq(empty.layers,plain.layers);eq(empty.diagnostics.vm_steps,plain.diagnostics.vm_steps);eq(empty.rulesByProvider,undefined)
eq(x.results.solar_dagdha.raw_match,true)
eq(d.evaluate({...C,longitudes:{sun:'45',moon:'111'}},{fields:'solar_dagdha'}).results.solar_dagdha.raw_match,false)
console.log('PASS '+checks+' Lagadha Muhurta Shastra extension assertions; '+plain.diagnostics.vm_steps+' base / '+r.diagnostics.vm_steps+' selected module VM steps')
