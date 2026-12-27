'use strict'
const assert=require('node:assert/strict')
const {study}=require('../runtime/synchronization-study.cjs')
const fixture=require('../data/synchronization-reference-2026-12.json')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const logs=[],r=study(fixture,{diagnostics:true,logger:e=>logs.push(e)})
eq(r.reference.pada.index,4);eq(r.reference.nakshatra.index,8);eq(r.reference.half_tithi.index,37);eq(r.reference_rules.karana.name,'Bālava');eq(r.reference_rules.tithi.tithi_30,19)
eq(r.rows.length,4)
for(const p of r.rows){
 eq(p.predicted.pada.index,3)
 eq(p.matches.pada,false)
 eq(p.matches.nakshatra,true)
 eq(p.rule_matches.tithi,true)
 eq(p.authoritative_classification.pada.index,4)
 eq(p.authoritative_rules.karana.name,'Bālava')
 eq(p.authoritative_rules.deity.name,'Prajāpati')
 eq(p.authoritative_classification,r.reference)
}
eq(r.rows.map(p=>p.rules.karana.name),['Bālava','Bālava','Bava','Bava'])
eq(r.rows.map(p=>p.rule_matches.karana),[true,true,false,false])
eq(r.rows[2].predicted,r.rows[3].predicted)
eq(r.diagnostics.events.filter(e=>e.event==='invariant'&&!e.ok).length,0)
eq(r.diagnostics.events.filter(e=>e.event==='synchronization_comparison'&&e.near_karana_boundary).length,2)
eq(r.diagnostics.events.filter(e=>e.event==='synchronization_rule_comparison'&&!e.pada_match).length,4)
eq(logs,r.diagnostics.events)
eq(JSON.stringify(logs).includes(fixture.target.moon),false)
eq(JSON.stringify(logs).includes(fixture.target.day),false)
eq(study({...fixture,providers:fixture.providers.slice(0,1)}).diagnostics,undefined)
fail(()=>study({...fixture,target:{...fixture.target,frame:'tropical'}}))
fail(()=>study({...fixture,providers:[fixture.providers[0],fixture.providers[0]]}))
console.log('PASS '+checks+' synchronization study integration assertions')
