'use strict'
const assert=require('node:assert/strict')
// Count real VM invocations, including all model and projection calls.
const vm=require('../runtime/svm.cjs')
const raw=vm.run
let calls=0,steps=0
vm.run=(...args)=>{const r=raw(...args);calls++;steps+=r.steps;return r}
const Khagola=require('../runtime/sky.cjs')
const L=require('../runtime/lagadha.cjs')
const sample={birth:{dateTime:'2026-12-26T14:30:00+05:30'},earth:{latitude:23.18,longitude:75.78}}
const engine=Khagola.create({model:'lagadha',epoch:'2000-01-01T06:00:00Z'})
let assertions=0
function eq(a,b){assert.deepEqual(a,b);assertions++}
const result=engine.birth({...sample,chartType:'all'})
eq(calls,3)
eq(steps,2137)
eq(result.layers.earth.calendar.intercalation.adhika,false)
eq(result.panchanga.tithi.tithi_30,28)
eq(result.panchanga.nakshatra.name,'Mula')
eq(Object.keys(result.charts).length,16)
calls=0;steps=0
const light=engine.birth({...sample,chartType:['D1','D9']})
eq(calls,3)
eq(steps,1629)
eq(Object.keys(light.charts),['D1','D9'])
eq(light.charts.D1,result.charts.D1)
eq(light.charts.D9,result.charts.D9)
eq(light.panchanga,result.panchanga)
eq(engine.birth({...sample,charts:[]}).charts,{})
calls=0;steps=0
const only=engine.birth({...sample,chartType:'D9'})
eq(calls,3);eq(steps,1621)
eq(Object.keys(only.charts),['D9'])
eq(Object.keys(only.layers.planets.bodies.sun.vargas),['D9'])
eq(only.charts.D9,result.charts.D9)
calls=0;steps=0
const calendar=engine.birth(sample)
eq(calls,3);eq(steps,1449)
eq(calendar.charts,{})
eq(calendar.layers.planets.bodies.sun.vargas,{})
eq(calendar.panchanga,result.panchanga)
eq(engine.birth({...sample,charts:[1,9]}).charts,light.charts)

calls=0
const snap=L.snapshot('915/62')
eq(calls,1)
eq(snap.phase.tithi_30,16)
eq(snap.intercalation.amanta,snap.state.amanta)
const ss=Khagola.create({model:'surya-siddhanta-mean'}).chart({day:'1/2',charts:[1,9]})
eq(ss.model,'surya-siddhanta-mean')
eq(ss.layers.earth.calendar,null)
eq(ss.layers.planets.bodies.sun.longitude_deg,'194400000/394479457')
eq(ss.layers.planets.bodies.mercury.source,'ss_mean_rotor_not_true_planet')
eq(ss.layers.planets.bodies.lagna.status,'not_computed')
eq(ss.panchanga.tithi.tithi_30,1)
eq(Object.keys(ss.charts),['D1','D9'])
for(const fn of [()=>engine.chart({model:'surya-siddhanta-mean',day:0}),()=>Khagola.chart({model:'not-a-model',day:0}),()=>engine.chart({day:0,charts:[1,1]}),()=>engine.chart({day:0,charts:[5]}),()=>engine.chart({day:0,chartType:'D5'}),()=>engine.chart({day:0,chartType:'D9',charts:[9]})]){assert.throws(fn);assertions++}
console.log('PASS '+assertions+' shared-engine assertions; sample 3 VM calls / 1621 instructions for D9')
