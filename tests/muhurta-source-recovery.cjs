'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),L=require('../runtime/lagadha.cjs'),F=require('../runtime/rational.cjs'),Y=require('../runtime/muhurta-yoga-window.cjs'),Q=require('../data/classical-completion.json')
const frame='conventional_equal_sidereal',D=M.create('muhurta-dipaka'),B=M.create('muhurta-martanda'),m=M.create('muhurta-mala')
let checks=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);checks++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);checks++;counts[cat]=(counts[cat]??0)+1}
const base=(i,t)=>({frame,day:F.str(t),day_axis:'model_day',longitudes:{sun:'0',moon:F.str(F.Q(40*i+1,3))}})
const transit=i=>({policy:Y.POLICY,frame,axis:'model_day',index:i,start:'0',end:'1',source:'synthetic exact yoga transit',eventsComplete:true})
cat='named_yoga'
const tables=[{p:D,k:'yoga_initial_window',dur:{0:3,5:9,8:5,9:6,12:9,14:3},full:[16,26]},{p:B,k:'yoga_initial_ghati',dur:{0:3,5:6,8:5,9:6,12:9,14:9},full:[]}]
for(const {p,k,dur,full} of tables)for(let i=0;i<27;i++){
 const end=full.includes(i)?F.Q(1):i===18?F.Q(1,2):F.Q(dur[i]??0,60)
 const run=t=>p.evaluate(base(i,t),{fields:k,yogaTransit:transit(i)}).results[k]
 for(const t of [F.Q(0),F.Q(1,120),F.Q(1,10),F.Q(1,2),F.Q(999,1000),...(F.cmp(end,F.Q(1))<0?[end]:[])]){
  const r=run(t);eq(r.status,'determined');eq(r.raw_match,F.cmp(t,end)<0);eq(r.duration_days,F.str(end));eq(r.yoga_index,i)
 }
}
const kr='yoga_initial_window',run=(c,o)=>D.evaluate(c,{fields:kr,...o}).results[kr]
eq(run(base(0,F.Q(1,10)),{}).status,'unavailable')
eq(run(base(0,F.Q(1,10)),{yogaTransit:{...transit(0),start_error_days:'1/86400'}}).reason,'exact_yoga_event_times_required')
eq(run({...base(0,F.Q(1,10)),longitudes:{sun:'0',moon:'40/3'},angular_error_deg:{moon:'1/3600'}},{yogaTransit:transit(1)}).reason,'unique_current_yoga_required')
eq(run(base(0,F.Q(1)),{yogaTransit:transit(0)}).reason,'outside_enclosing_yoga_transit')
eq(run(base(0,F.Q(0)),{yogaTransit:{...transit(0),end:'1/100'}}).reason,'transit_shorter_than_fixed_window')
fail(()=>run(base(0,F.Q(0)),{yogaTransit:transit(1)}))
const sel=R.select({rules:['muhurta-dipaka','muhurta-martanda'],ruleFields:{'muhurta-dipaka':kr,'muhurta-martanda':'yoga_initial_ghati'},ruleInputs:{'muhurta-dipaka':{yogaTransit:transit(5)},'muhurta-martanda':{yogaTransit:transit(5)}},ruleContext:{ruleIdentities:true}})
const out=R.evaluateContext(base(5,F.Q(1,8)),sel)
eq(out.rulesByProvider['muhurta-dipaka'].results[kr].raw_match,true)
eq(out.rulesByProvider['muhurta-martanda'].results.yoga_initial_ghati.raw_match,false)
eq(out.ruleIdentitiesByProvider['muhurta-dipaka'][kr].value,true)
eq(out.ruleIdentitiesByProvider['muhurta-martanda'].yoga_initial_ghati.value,false)
cat='mala'
const mr=(k,c,o={})=>m.evaluate({frame,...c},{fields:k,...o}).results[k]
for(let t=0;t<30;t++){
 const c={phase:{elongation_deg:String(t*12+1)}}
 eq(mr('tithi_class',c).value,['nanda','bhadra','jaya','rikta','purna'][t%5])
 eq(mr('paksha_tithi_grade',c).value,['adhama','madhyama','shreshtha','shreshtha','madhyama','adhama'][Math.floor(t/5)])
}
for(let h=0;h<60;h++)eq(mr('karana_nature',{phase:{elongation_deg:String(6*h+1)}}).value,h===57?'shakuni_conditional':h===0||h>=58?'fixed_restricted':h%7===0?'vishti':'preferred')
for(let w=0;w<7;w++)for(let n=0;n<27;n++)eq(mr('amritasiddhi_weekday_star',{day:'1/2',sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'},nakshatra:{index:n}}).raw_match,[12,4,0,16,7,26,3][w]===n)
eq(mr('amritasiddhi_weekday_star',{nakshatra:{index:12}}).status,'unavailable')
eq(mr('paksha_tithi_grade',{phase:{elongation_deg:'60',elongation_error_deg:'1/3600'}}).status,'underdetermined')
for(const k of ['tithi_class','paksha_tithi_grade','karana_nature','amritasiddhi_weekday_star']){eq(m.fields().includes(k),false);eq(m.fields('all').includes(k),true)}
cat='waiver'
const k='visha_moon_house_waiver_match',hp={housePolicy:'whole_sign_relative_from_declared_ascendant'}
for(let a=0;a<12;a++)for(let b=0;b<12;b++){
 const c={frame,activity:{id:'marriage'},longitudes:{moon:String(30*b+1)},planet_positions:{lagna:{longitude_deg:String(30*a+1),source:'supplied'}}}
 const r=B.evaluate(c,{fields:k,...hp}).results[k];eq(r.raw_match,[4,5,7,9,10].includes((b-a+12)%12+1));eq(r.effective_match,null)
}
eq(B.evaluate({frame,activity:{id:'marriage'}},{fields:k,...hp}).results[k].status,'unavailable')
const v=R.select({rules:['muhurta-martanda'],ruleFields:{'muhurta-martanda':k},ruleInputs:{'muhurta-martanda':hp},ruleContext:{ruleIdentities:true,activity:{id:'marriage'}}})
const rr=R.evaluateContext({frame,longitudes:{moon:'120'},planet_positions:{lagna:{longitude_deg:'1',source:'supplied'}}},v)
eq(rr.ruleIdentitiesByProvider['muhurta-martanda'][k].value,true)
cat='sources'
const e=L.muhurta({day:'915/62',modules:[{id:'padavi',witness:'eap908'}],diagnostics:true})
eq(e.rulesByProvider['muhurta-padavi-eap908'].source_tier,'catalog_only')
eq(Object.values(e.rulesByProvider['muhurta-padavi-eap908'].results).every(x=>x.reason==='edition_collation_pending'),true)
eq(e.diagnostics.vm_steps,L.chart({day:'915/62',diagnostics:true}).diagnostics.vm_steps)
eq(Q.providers['muhurta-padavi-eap908'].expected,179)
eq(Q.providers['muhurta-padavi-eap1320'].reported_verses,35)
eq(Q.providers['muhurta-padavi-eap1320'].expected,null)
for(const [id,w] of Object.entries(Q.providers)){eq(typeof w.source_access,'string');eq(w.blockers.length>0,true);eq(typeof w.next_action,'string');eq(w.status==='complete',false);eq(M.manifest(id).id,id)}
console.log('PASS '+checks+' source recovery and named-yoga assertions '+JSON.stringify(counts))
