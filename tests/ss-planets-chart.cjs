'use strict'
const assert=require('node:assert/strict')
const K=require('../runtime/sky.cjs')
const {create}=require('../runtime/ss-planets.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
const ids=['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const epoch={dateTime:'-003101-02-18T00:00:00',calendar:'julian',clock:'local_mean',earth:{longitude:'75.78'}}
const birth={dateTime:'2026-12-27T01:32:40-06:00'},earth={latitude:'32.81',longitude:'-96.95'}
for(const [model,witness,luminary] of [['ss-full-gretil','GRETIL_NUMBER_WORDS','ss-true-gretil'],['ss-full-ranganatha','RANGANATHA_RECURRENCE','ss-true-ranganatha']]){
 const req={birth,earth,chartType:['D1','D9'],diagnostics:true}
 const full=K.create({model,epoch}).birth({...req,rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],ruleContext:{observerGeometry:{model:'ss-tabular',witness,ayanaSign:1}},ruleFields:{atharvana:['vara','karana','tithi'],'muhurta-cintamani':['siddha_tithi','utpata_group'],'siddhantic-yoga':['nitya_yoga']}})
 const lum=K.create({model:luminary,epoch}).birth(req)
 const b=full.layers.planets.bodies
 for(const id of ids){eq(b[id].status,'known');eq(typeof b[id].angular_error_deg,'string');eq(b[id].angular_certainty.divisional_positions,'nominal');eq(full.charts.D1.signs[b[id].vargas.D1].bodies.includes(id),true);eq(full.charts.D9.signs[b[id].vargas.D9].bodies.includes(id),true)}
 for(const id of ['mars','mercury','jupiter','venus','saturn']){eq(b[id].native_details.stages_deg.length,4);eq(b[id].native_details.latitude_basis,'nominal_source_approximation')}
 eq(full.charts.D1.unknown,['lagna']);eq(full.charts.D9.unknown,['lagna'])
 eq(full.panchanga.tithi,lum.panchanga.tithi);eq(full.panchanga.nakshatra,lum.panchanga.nakshatra)
 eq(full.rulesByProvider.atharvana.results.vara.index,6)
 eq(full.rulesByProvider.atharvana.results.karana.name,'Bālava')
 eq(full.rulesByProvider['muhurta-cintamani'].results.siddha_tithi.raw_match,true)
 eq(full.rulesByProvider['muhurta-cintamani'].results.utpata_group.offset,24)
 eq(full.ruleComparisons[0].status,'agreement')
 eq(full.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='ss-planet').length,5)
 eq(full.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='ss-manda').length,1)
 eq(full.diagnostics.events.filter(e=>e.event==='invariant'&&!e.ok).length,0)
 assert.throws(()=>K.chart({model,day:'1',frame:'sidereal',longitudes:{mars:'0'}}));checks++
 console.log(JSON.stringify({model,bodies:Object.fromEntries(ids.map(id=>[id,{longitude:b[id].longitude_deg,D1:b[id].vargas.D1,D9:b[id].vargas.D9}])),phase:full.panchanga.tithi,moon:full.panchanga.nakshatra,vara:full.rulesByProvider.atharvana.results.vara.weekday,yoga:full.rulesByProvider['siddhantic-yoga'].results.nitya_yoga.name,vm_calls:full.diagnostics.vm_calls,vm_steps:full.diagnostics.vm_steps}))
}
console.log('PASS '+checks+' full-planet chart integration assertions')
