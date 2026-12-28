'use strict'
const assert=require('node:assert/strict')
const F=require('../runtime/rational.cjs'),DV=require('../runtime/dipaka-vara.cjs'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const {createDiagnostics}=require('../runtime/diagnostics.cjs')
const {Q,add,sub,mul,div,cmp,str}=F
const dip=M.create('muhurta-dipaka')
const tables={varavela_active:[4,7,2,5,8,3,6],kulika_day_active:[14,12,10,8,6,4,2],kulika_night_active:[13,11,9,7,5,3,1]}
const keys=Object.keys(tables)
let checks=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const fail=f=>{assert.throws(f);checks++}
const ctx=t=>({day:str(t),day_axis:'model_day',frame:'conventional_equal_sidereal',phase:{half_tithi_index:6,tithi_30:4,elongation_deg:'36'}})
function geometry(w,d){
 return {policy:DV.POLICY,intervalPolicy:DV.INTERVAL_POLICY,axis:'model_day',source:'synthetic exact cycles',cycles:[-2,-1,0,1].map(i=>({sunrise:String(i),sunset:str(add(Q(i),d)),next_sunrise:String(i+1),weekday:(w+i+7)%7}))}
}
function evaluate(t,g,fields=keys){return dip.evaluate(ctx(t),{fields,dipakaVara:g}).results}
for(let w=0;w<7;w++)for(const d of [Q(1,3),Q(1,2),Q(7,12),Q(21,40)]){
 const g=geometry(w,d),offset=sub(div(d,Q(2)),Q(21,80)),next=add(Q(1),offset)
 for(const key of keys){
  const night=key==='kulika_night_active',a=night?d:Q(0),b=night?Q(1):d,n=key==='varavela_active'?8:15,width=div(sub(b,a),Q(n))
  for(let j=0;j<n;j++)for(const f of [Q(0),Q(1,2),Q(999,1000)]){
   const t=add(a,mul(width,add(Q(j),f))),r=evaluate(t,g,[key])[key],expected=cmp(t,offset)<0?(w+6)%7:cmp(t,next)>=0?(w+1)%7:w
   eq(r.status,'determined');eq(r.weekday,expected);eq(r.slot,tables[key][expected]);eq(r.physical_slot_at_instant,j+1)
   eq(r.raw_match,j+1===tables[key][expected]);eq(r.effective_match,null)
   if(r.window){eq(cmp(F.parse(r.window.start),F.parse(r.shifted_weekday_interval.start))>=0,true);eq(cmp(F.parse(r.window.end),F.parse(r.shifted_weekday_interval.end))<=0,true)}
  }
 }
}
// At the Sunday short-day transition, a nominal night window is clipped.
const short=geometry(0,Q(1,3)),cut=Q(217,240)
const a=evaluate(Q(9,10),short,['kulika_night_active']).kulika_night_active
eq(a.weekday,0);eq(a.slot,13);eq(a.nominal_window,{start:'13/15',end:'41/45'});eq(a.window.end,str(cut));eq(a.raw_match,true)
eq(evaluate(cut,short,['kulika_night_active']).kulika_night_active.weekday,1)
eq(evaluate(cut,short,['kulika_night_active']).kulika_night_active.raw_match,false)
const long=geometry(0,Q(7,12)),shift=Q(7,240)
eq(DV.resolve(ctx(Q(0)),{dipakaVara:long}).index,6)
eq(DV.resolve(ctx(shift),{dipakaVara:long}).index,0)
const equinox=geometry(0,Q(1,2))
eq(evaluate(Q(1,2),equinox,['varavela_active']).varavela_active.raw_match,false)
eq(evaluate(Q(0),equinox,['kulika_night_active']).kulika_night_active.raw_match,false)
eq(evaluate(Q(1,4),{...equinox,intervalPolicy:undefined},['varavela_active']).varavela_active.reason,'explicit_dipaka_interval_policy_required')
eq(dip.evaluate(ctx(Q(1,4)),{fields:'varavela_active'}).results.varavela_active.status,'unavailable')
eq(dip.fields().includes('varavela_active'),false);eq(dip.fields('all').includes('varavela_active'),true)
const uncertain={...equinox,cycles:equinox.cycles.map((x,i)=>i===2?{...x,sunset_error_days:'1/86400'}:x)}
eq(evaluate(Q(1,4),uncertain,['varavela_active']).varavela_active.reason,'exact_physical_cycle_boundaries_required')
eq(DV.resolve(ctx(Q(1,4)),{dipakaVara:uncertain}).status,'unavailable')
eq(DV.resolve(ctx(Q(1,4)),{dipakaVara:{...equinox,eventsComplete:false}}).status,'unavailable')
fail(()=>evaluate(Q(1,4),{...equinox,intervalPolicy:'invalid'},['varavela_active']))
fail(()=>evaluate(Q(1,4),{...equinox,axis:'julian_date_ut'},['varavela_active']))
fail(()=>evaluate(Q(1,4),{...equinox,cycles:equinox.cycles.map((x,i)=>i===2?{...x,sunset_error_days:'-1'}:x)},['varavela_active']))
fail(()=>dip.evaluate({...ctx(Q(1,4)),sunrise:{start:'0',end:'1',weekday:1,source:'wrong weekday'}},{fields:'varavela_active',dipakaVara:equinox}))
const selector=R.select({rules:['muhurta-cintamani','muhurta-dipaka'],ruleFields:{'muhurta-cintamani':'siddha_tithi','muhurta-dipaka':['siddha_tithi',...keys]},ruleInputs:{'muhurta-dipaka':{dipakaVara:equinox}},ruleContext:{ruleIdentities:true}})
const run=t=>R.evaluateContext({...ctx(t),sunrise:{start:'0',end:'1',weekday:0,source:'fixture'}},selector)
const r=run(Q(1,5)),s=run(Q(21,100)),v=run(Q(1,4)),rr=r.ruleIdentitiesByProvider['muhurta-dipaka']
eq(R.compareRecords(rr.siddha_tithi,r.ruleIdentitiesByProvider['muhurta-cintamani'].siddha_tithi),'incompatible_context')
eq(rr.varavela_active.dependencies,['dipaka_vara','dipaka_varavela_active_cell'])
eq(rr.varavela_active.value,true)
eq(R.compareRecords(rr.varavela_active,s.ruleIdentitiesByProvider['muhurta-dipaka'].varavela_active),'agreement')
eq(rr.varavela_active.snapshot_input_key===s.ruleIdentitiesByProvider['muhurta-dipaka'].varavela_active.snapshot_input_key,false)
eq(R.compareRecords(rr.varavela_active,v.ruleIdentitiesByProvider['muhurta-dipaka'].varavela_active),'input_difference')
const diag=createDiagnostics(true)
dip.evaluate(ctx(Q(1,5)),{fields:keys,dipakaVara:equinox},diag)
eq(diag.report().vm_calls,0)
console.log('PASS '+checks+' Dipaka weekday and physical-window assertions')
