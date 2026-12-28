'use strict'
const assert=require('node:assert/strict')
const O=require('../runtime/continuous-observer.cjs')
const F=require('../runtime/rational.cjs')
const K=require('../runtime/sky.cjs')
const {Q,parse,str,add,sub,cmp}=F
const {q}=require('../runtime/rule-geometry.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function ok(x){eq(Boolean(x),true)}
function fail(f){assert.throws(f);checks++}
const num=x=>{const [n,d]=parse(x);return Number(n*1000000000000n/d)/1e12}
const dist=(a,b)=>Math.abs((a-b+540)%360-180)
const config={model:'ss-continuous',witness:'GRETIL_NUMBER_WORDS',ayanaSign:1}
const epoch='1176930579/2000',day='50569286171/27000',input={day,epoch_julian_date:epoch,latitude:'32.81',longitude:'-96.95',config}
// Independent horizon-plane and eastern-branch checks over the sphere.
for(const phi of [-89,-80,-66,-45,0,32,45,66,80,89]){
 for(let theta=0;theta<360;theta+=5){
  const a=O.ascendant({latitude:String(phi),theta:String(theta),obliquity:'24'})
  if(a.status!=='determined'){ok(Math.abs(phi)>=66);continue}
  const r=Math.PI/180,l=num(a.longitude_deg)*r,p=phi*r,t=theta*r,e=24*r
  const x=Math.cos(l),y=Math.sin(l)*Math.cos(e),z=Math.sin(l)*Math.sin(e)
  ok(Math.abs(Math.cos(p)*(x*Math.cos(t)+y*Math.sin(t))+Math.sin(p)*z)<2e-8)
  ok(-x*Math.sin(t)+y*Math.cos(t)>0)
 }
}
eq(O.ascendant({latitude:'90',theta:'0',obliquity:'24'}).status,'unavailable')
eq(O.ascendant({latitude:'66',theta:'270',obliquity:'24'}).status,'underdetermined')
eq(O.ascendant({latitude:'0',theta:'0',obliquity:'24'}).longitude_deg,'90')
const high=O.ascendant({latitude:'80',theta:'270',obliquity:'24'})
eq(high.status,'determined');ok(dist(num(high.longitude_deg),0)<0.000002)
fail(()=>O.validate({...config,ayanaSign:0}));fail(()=>O.validate({...config,budget:1}))
fail(()=>O.validate({...config,scope:'unknown'}));fail(()=>O.validate({...config,extra:true}))
fail(()=>O.nativeSS({...input,config:{...config,model:'ss-tabular'}}))
// A synthetic rotating unit solar vector permits exact crossing fixtures.
const synthetic={at:t=>{const h=2*Math.PI*num(t);return {altitude_sine:Math.cos(h),rotation_derivative:-Math.sin(h)}}}
const opts=O.validate(config)
const cross=O.crossings(synthetic,Q(-1,2),Q(1,2),0,opts,{examined:0})
eq(cross.relation,'intersects')
for(const [v,t] of [[cross.morning,Q(-1,4)],[cross.afternoon,Q(1,4)]]){
 ok(cmp(parse(v.lower),t)<=0);ok(cmp(parse(v.upper),t)>=0);eq(v.root_status,'unique_crossing_conditional')
}
const tangent=O.crossings(synthetic,Q(-1,2),Q(1,2),1,opts,{examined:0})
eq(tangent.status,'underdetermined')
const exhausted=O.crossings(synthetic,Q(-1,2),Q(1,2),0,{...opts,budget:1},{examined:0})
eq(exhausted.reason,'observer_search_budget_exhausted')
const full=O.nativeSS(input)
eq(full.status,'computed');eq(full.sunrise.weekday,6);eq(full.daylight.status,'unavailable');eq(full.rotations.length,3)
eq(full.lagna.longitude_deg,'9065763/50000')
// Swiss Ephemeris 2.10.03 houses_armc(64.51197010346895,32.81,24,b'E')
// with the identical native ARM angle and obliquity, not modern UT rotation.
ok(dist(full.lagna.tropical_longitude_deg,158.39979384832753)<1e-10)
eq(full.rotations[1].horizon.relation,'intersects')
eq(full.rotations[1].transit.unique_root_conditional,true)
const clock=O.makeClock({...input,witness:config.witness,ayanaSign:1})
for(const row of full.rotations){
 for(const [event,direction] of [[row.horizon.morning,1],[row.horizon.afternoon,-1]]){
  ok(clock.at(event.lower).altitude_sine*direction<0);ok(clock.at(event.upper).altitude_sine*direction>0)
 }
 ok(clock.at(row.transit.lower).hour_angle_deg<0);ok(clock.at(row.transit.upper).hour_angle_deg>0)
}
// Midpoint of a sunrise uncertainty bracket cannot own a sunrise weekday.
const boundary=O.nativeSS({...input,day:full.sunrise.end.midpoint})
eq(boundary.ruleInputs.sunrise,undefined)
const only=O.nativeSS({...input,config:{...config,scope:'lagna'}})
eq(only.lagna,full.lagna);eq(only.evaluations,1);eq(only.rotations.length,0)
const polar=O.nativeSS({...input,latitude:'90'})
eq(polar.lagna.status,'unavailable');eq(polar.sunrise.status,'unavailable')
ok(polar.rotations.every(r=>r.horizon.relation==='always_below'))
// Equatorial midday near an equinox: all seven shadow levels crossed.
const ss=require('../runtime/ss-luminaries.cjs').createSS(config.witness)
let near=null
for(let i=0;i<365;i++){const t=add(parse(day),Q(i)),g=ss.geometry(str(t),1),d=Math.abs(num(str(g.sunDeclination)));if(d<1){near=t;break}}
ok(near!==null)
const local=add(add(parse(epoch),near),F.div(q(input.longitude),Q(360)))
const midday=sub(sub(Q(F.floor(add(local,Q(1,2)))),parse(epoch)),F.div(q(input.longitude),Q(360)))
const equator=O.nativeSS({...input,latitude:'0',day:str(midday)})
eq(equator.daylight.status,'determined');eq(equator.shadow.eventsComplete,true);eq(equator.ruleInputs.shadowEvents.crossings.length,14)
// Chart integration: all vargas use the same native lagna; rule providers
// consume the precomputed observer report exactly once.
const E={dateTime:'-003101-02-18T00:00:00',calendar:'julian',clock:'local_mean',earth:{longitude:'75.78'}}
const req={birth:{dateTime:'2026-12-27T01:32:40-06:00'},earth:{latitude:'32.81',longitude:'-96.95'},chartType:'all',diagnostics:true}
const engine=K.create({model:'ss-full-gretil',epoch:E})
const base=engine.birth(req),r=engine.birth({...req,observerGeometry:config,rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],ruleFields:{atharvana:['vara','karana','tithi'],'muhurta-cintamani':['siddha_tithi'],'siddhantic-yoga':['nitya_yoga']}})
eq(r.status,'complete_positions');eq(r.layers.planets.bodies.lagna.longitude_deg,full.lagna.longitude_deg)
eq(r.charts.D1.ascendant_sign,6);eq(r.charts.D9.ascendant_sign,6)
eq(r.charts.D1.ascendant_sign_status,'determined');eq(r.charts.D9.ascendant_sign_status,'determined')
for(const [key,c] of Object.entries(r.charts)){eq(c.unknown,[]);eq(c.signs[c.ascendant_sign].bodies.includes('lagna'),true)}
for(const [id,b] of Object.entries(base.layers.planets.bodies))if(id!=='lagna')eq(r.layers.planets.bodies[id],b)
eq(r.panchanga.tithi,base.panchanga.tithi);eq(r.rulesByProvider.atharvana.results.vara.index,6)
eq(r.diagnostics.events.filter(e=>e.event==='observer_geometry').length,1)
eq(r.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='ss-planet').length,5)
const quick=engine.birth({...req,observerGeometry:{...config,scope:'lagna'}})
eq(quick.layers.earth.horizon_status,'ascendant_only');eq(quick.observerGeometry.evaluations,1);eq(quick.charts.D1.ascendant_sign,6)
eq(engine.chart({day:'1',observerGeometry:config}).observerGeometry.status,'unavailable')
fail(()=>engine.birth({...req,observerGeometry:config,longitudes:{lagna:'0'}}))
fail(()=>engine.birth({...req,observerGeometry:{...config,witness:'RANGANATHA_RECURRENCE'}}))
fail(()=>engine.birth({...req,observerGeometry:config,ruleContext:{observerGeometry:config}}))
console.log(JSON.stringify({lagna:full.lagna,weekday:full.sunrise.weekday,evaluations:full.evaluations,examined_cells:full.examined_cells,charts:Object.keys(r.charts).length,vm_steps:r.diagnostics.vm_steps}))
console.log('PASS '+checks+' continuous observer and Lagna assertions')
