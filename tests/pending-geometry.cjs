'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs'),O=require('../runtime/observer-geometry.cjs'),P=require('../runtime/siddhantic-pata.cjs'),R=require('../runtime/rules.cjs'),M=require('../runtime/muhurta-cintamani.cjs')
const {createSS}=require('../runtime/ss-luminaries.cjs')
const {Q,add,sub,mul,cmp,str,parse}=F
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function ok(x){eq(Boolean(x),true)}
function fail(f){assert.throws(f);checks++}
const geo={latitude:'0',declination:'0',sine_error_bound:'1/1000000',source:'synthetic',frame:'test'}
const rows=[0,1,2].map(noon=>O.rotation({...geo,noon:String(noon)}))
eq(rows[1].horizon.relation,'intersects');eq(rows[1].thresholds.every(x=>x.relation==='intersects'),true)
const a=O.adapt('1',rows,{source:'test',weekdayAt:()=>6})
eq(a.sunrise.weekday,6);eq(a.shadow.eventsComplete,true);eq(a.ruleInputs.shadowEvents.crossings.length,14)
eq(O.rotation({...geo,noon:'0',latitude:'90',declination:'20'}).horizon.relation,'always_above')
eq(O.rotation({...geo,noon:'0',latitude:'90',declination:'-20'}).horizon.relation,'always_below')
eq(O.rotation({...geo,noon:'0',latitude:'32.81',declination:'18'}).thresholds.at(-1).relation,'always_below')
const b=O.adapt(rows[1].horizon.morning.midpoint,rows,{source:'test',weekdayAt:()=>6})
eq(b.ruleInputs.sunrise,undefined)
const c=O.adapt(rows[1].thresholds[0].morning.midpoint,rows,{source:'test',weekdayAt:()=>6})
eq(c.shadow.status,'underdetermined');eq(c.ruleInputs.shadowEvents,undefined)
const d=O.adapt('1',rows.map((_,i)=>O.rotation({...geo,noon:String(i),latitude:'90',declination:'20'})),{source:'test',weekdayAt:()=>6})
eq(d.sunrise.status,'unavailable')
const day='50569286171/27000',epoch='1176930579/2000',witness='GRETIL_NUMBER_WORDS'
const ss=createSS(witness),g=ss.geometry(day,1)
ok(cmp(g.obliquity,Q(24))===0)
const native=O.nativeSS({day,epoch_julian_date:epoch,latitude:'32.81',longitude:'-96.95',witness,ayanaSign:1})
eq(native.sunrise.weekday,6);eq(native.rotations.length,5)
eq(native.daylight.status,'unavailable')
eq(native.ruleInputs.geometry.declination_mode,'frozen_daily')
// A positive Lipschitz enclosure excludes all other cells, without promising
// uniqueness for sign-changing or tangent candidate intervals.
const root=P.isolate(t=>str(sub(parse(t),Q(1,3))),'0','1',{speed:'1',tolerance:'1/1024'})
eq(root.root_cover_complete,true);eq(root.candidate_intervals.length,1)
ok(cmp(parse(root.candidate_intervals[0].lower),Q(1,3))<=0);ok(cmp(parse(root.candidate_intervals[0].upper),Q(1,3))>=0)
const tangent=P.isolate(t=>{const x=sub(parse(t),Q(1,2));return str(mul(x,x))},'0','1',{speed:'1',tolerance:'1/1024'})
eq(tangent.candidate_intervals.length,1);eq(tangent.candidate_intervals[0].root_status,'exact_sample_equality');eq(tangent.candidate_intervals[0].unique_root_certified,false)
const two=P.isolate(t=>str(mul(sub(parse(t),Q(1,4)),sub(parse(t),Q(3,4)))),'0','1',{speed:'1',tolerance:'1/1024'})
eq(two.candidate_intervals.length,2)
eq(P.isolate(()=> '1','0','1',{speed:'1'}).candidate_intervals.length,0)
eq(P.isolate(()=> '0','0','1',{speed:'1',budget:1}).status,'underdetermined')
fail(()=>P.isolate(()=> '0','0','1',{speed:'0'}))
const report=P.search({start:'1872900',end:'1872930',witness,ayanaSign:1,tolerance:'1/1440'},{diagnostics:true})
eq(report.status,'computed');eq(report.eventsComplete,false);eq(report.branches.every(x=>x.root_cover_complete),true)
ok(report.branches.every(x=>x.candidate_intervals.length>0))
console.log('PATA '+JSON.stringify(report.branches.map(x=>({relation:x.relation,candidates:x.candidate_intervals.length,applicable:x.candidate_intervals.filter(e=>e.applicability==='determined').length,examined:x.examined}))))
// Region and cancellation branches preserve raw membership and do not
// collapse alternative opinions into one hidden universal rule.
const context={day:'1/2',frame:'lahiri_sidereal',phase:{half_tithi_index:6,elongation_deg:'36',tithi_30:4},sunrise:{start:'0',end:'1',weekday:0,source:'test'}}
const run=(region,cancellation,evidence)=>M.evaluate(context,{fields:'visa',applicabilityPolicy:{region,cancellation,evidence}}).results.visa
eq(run('huna','none').effective_match,true);eq(run('other','none').effective_match,false)
eq(run('unknown','none').effective_match,null);eq(run('huna','strong_moon',{moon_strong:true}).effective_match,false)
eq(run('huna','pure_lagna',{}).effective_status,'unavailable');eq(run('huna','travel_only',{not_travel:false}).effective_match,true)
eq(run('other','none').raw_match,true)
// Canonical comparison keys: representation independent, time-axis normalized.
const x={astronomical_provider:'lagadha',day:'1/2',day_axis:'model_day',epoch_julian_date:'1000',frame:'lahiri_sidereal',latitude:'1/2',longitude:'0',longitudes:{sun:'1/2',moon:'2'},phase:{elongation_deg:'3/2',half_tithi_index:0,tithi_30:1},nakshatra:{index:0},sunrise:{start:'0',end:'1',weekday:6}}
const y={...x,astronomical_provider:'ss',day:'1000.5',day_axis:'julian_date_ut',latitude:'0.50',longitudes:{sun:'0.5',moon:'2/1'},sunrise:{start:'1000',end:'1001',weekday:6}}
eq(R.identities(x),R.identities(y))
ok(R.identities(x).input_key!==R.identities({...y,longitudes:{...y.longitudes,moon:'3'}}).input_key)
ok(R.identities(x).context_key!==R.identities({...y,frame:'native_nirayana'}).context_key)
console.log('PASS '+checks+' observer, pata, applicability and identity assertions')
