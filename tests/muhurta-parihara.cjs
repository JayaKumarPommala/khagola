'use strict'
const A=require('node:assert/strict'),F=require('../runtime/rational.cjs'),B=require('../runtime/muhurta-bala-operators.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),R=require('../runtime/rules.cjs'),L=require('../runtime/lagadha.cjs'),MT=require('../runtime/muhurta-modules/martanda-bala.cjs')
const id='muhurta-martanda',frame='conventional_equal_sidereal',m=M.create(id)
const {Q,add,sub,mod,str}=F
let count=0,cat='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
function fail(f){A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const pos=(longitude_deg,error='0')=>({longitude_deg:String(longitude_deg),angular_error_deg:error,source:'synthetic supplied position',frame})
const geometry={policy:MT.POLICY,axis:'model_day',day:'1',frame,mc_deg:'270',mc_error_deg:'0',source:'synthetic MC',body:'venus'}
const combustion=value=>({body:'mars',frame,axis:'model_day',day:'1',status:'determined',value,source:'synthetic independent evidence'})
const def=[
 {body:'venus',h:6,signs:[3,4,5,8],raw:'marriage_venus_sixth_bhava_restriction',relief:'marriage_venus_sixth_specific_relief',j:'marriage_venus_sixth_parihara'},
 {body:'mars',h:8,signs:[2,3,5],raw:'marriage_mars_eighth_bhava_restriction',relief:'marriage_mars_eighth_specific_relief',j:'marriage_mars_eighth_parihara'}
]
const context=(lagna,body,lon)=>({frame,day:'1',day_axis:'model_day',activity:{id:'marriage'},longitudes:{},planet_positions:{lagna:pos(lagna),[body]:pos(lon)}})
const run=(k,c,o)=>m.evaluate(c,{fields:k,...o}).results[k]
const assess=(d,c,o)=>{
 const raw=m.evaluate(c,{fields:[d.raw,d.relief],...o})
 return {raw,r:N.evaluate(N.select(id,d.j),raw).results[d.j]}
}
cat='exact_targets'
// Equal quadrants are used only for the exhaustive expected-value
// fixture; existing unequal-quadrant geometry is reused by runtime.
for(const d of def)for(let j=0;j<12;j++)for(let h=1;h<=12;h++){
 const lagna=30*j,lon=30*((j+h-1)%12),c=context(lagna,d.body,lon)
 const o={martandaBhava:{...geometry,mc_deg:String((lagna+270)%360)},martandaMarsCombustion:combustion('not_combust')}
 const target=h===d.h,relief=target&&d.signs.includes(lon/30)
 const {raw,r}=assess(d,c,o)
 eq(raw.results[d.raw].raw_match,target);eq(raw.results[d.raw].house,h);eq(raw.results[d.raw].fraction,'1')
 eq(raw.results[d.relief].raw_match,relief)
 eq(r.status,'determined');eq(r.target_resolution.target_field,d.raw)
 eq(r.target_resolution.disposition,!target?'target_absent':relief?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(r.traditional_phala[0]?.value??null,!target?null:relief?'not_adverse_under_listed_exception':'sorrow_indication_in_selected_rule')
 eq(r.full_activity_suitability,'not_evaluated')
 eq(raw.results[d.raw].effective_match,null)
 const edge=context(lagna,d.body,(lon+15)%360)
 eq(run(d.raw,edge,o).raw_match,false);eq(run(d.relief,edge,o).raw_match,false)
}
// Unequal quadrants, exact centers and junctions, preserving the
// supplied MC and the strict cardinal arc domain.
for(const d of def)for(const delta of [30,60,120,150])for(const lagna of [0,359]){
 const mc=(lagna-delta+360)%360,g=B.cardinalTrisection(String(lagna),String(mc)),absolute=x=>str(mod(add(Q(lagna),x),Q(360)))
 const o={martandaBhava:{...geometry,mc_deg:String(mc)},martandaMarsCombustion:combustion('not_combust')}
 const c=context(lagna,d.body,absolute(g.centers[d.h-1]))
 const {raw,r}=assess(d,c,o)
 eq(raw.results[d.raw].raw_match,true);eq(raw.results[d.raw].fraction,'1');eq(raw.results[d.relief].raw_match,d.signs.includes(raw.results[d.relief].identity_input.sign))
 eq(r.target_resolution.disposition,raw.results[d.relief].raw_match?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(run(d.raw,context(lagna,d.body,absolute(g.sandhis[d.h-1])),o).raw_match,false)
}
cat='combustion_and_guards'
const v=def[0],d=def[1],c=context(0,'mars',210),o={martandaBhava:geometry}
for(const [value,expected] of [['combust',true],['not_combust',false]]){
 const {raw,r}=assess(d,c,{...o,martandaMarsCombustion:combustion(value)})
 eq(raw.results[d.relief].raw_match,expected)
 eq(r.target_resolution.disposition,expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(raw.results[d.relief].relief_basis,expected?'attested_combustion':null)
}
let missing=assess(d,c,o)
eq(missing.raw.results[d.relief].status,'unavailable');eq(missing.raw.results[d.raw].raw_match,true);eq(missing.r.status,'unavailable');eq(missing.r.target_resolution.disposition,null);eq(missing.r.traditional_phala,[])
for(const patch of [{day:'2'},{frame:'lahiri_sidereal'},{body:'venus'},{axis:'julian_date_ut'},{status:'underdetermined'},{source:''},{value:'unknown'}]){
 const r=assess(d,c,{...o,martandaMarsCombustion:{...combustion('combust'),...patch}}).r
 eq(r.status,'unavailable');eq(r.target_resolution.disposition,null)
}
// Sign exception is sufficient for this branch even without combustion.
const signC=context(210,'mars',60),signO={martandaBhava:{...geometry,mc_deg:'120'}}
eq(assess(d,signC,signO).r.target_resolution.disposition,'relieved_by_listed_exception')
for(const x of def){
 const z=context(0,x.body,(x.h-1)*30)
 for(const key of [x.raw,x.relief]){
  eq(run(key,z,{}).status,'unavailable')
  eq(run(key,z,{martandaBhava:{...geometry,mc_error_deg:'1/3600'}}).status,'underdetermined')
  eq(run(key,{...z,activity:{id:'travel'}},o).status,'unavailable')
  fail(()=>run(key,z,{martandaBhava:{...geometry,mc_deg:'180'}}))
 }
}
cat='activity_resolution'
const input={marriage_25_view:'selected'},plan=N.planActivity(id,{id:'marriage'},input)
eq(plan.named.ids,[...def.map(x=>x.j),'marriage_moon_sixth_parihara','marriage_moon_twelfth_parihara'])
eq(N.planActivity(id,{id:'marriage'}).named,null)
const bool=raw_match=>({status:'determined',raw_match})
const results={marriage_venus_house_core_exclusion:bool(true),marriage_mars_house_core_exclusion:bool(true),marriage_moon_house_core_exclusion:bool(true),[v.raw]:bool(true),[v.relief]:bool(true),[d.raw]:bool(true),[d.relief]:{status:'unavailable'}}
const a=N.evaluateActivity(plan,{provider:id,results}).activity_assessment
eq(a.target_resolutions.map(x=>[x.target_field,x.status,x.disposition]),[[v.raw,'determined','relieved_by_listed_exception'],[d.raw,'unavailable',null],['marriage_moon_sixth_bhava_restriction','unavailable',null],['marriage_moon_twelfth_bhava_restriction','unavailable',null]])
eq(a.indications.find(x=>x.field===v.raw).state,'matched')
eq(a.indications.find(x=>x.field==='marriage_venus_house_core_exclusion').state,'matched')
eq(a.indications.find(x=>x.field==='marriage_moon_house_core_exclusion').state,'matched')
eq(a.status,'partial');eq(a.full_activity_suitability,'not_evaluated')
eq(results[v.raw].raw_match,true)
fail(()=>N.select(id,v.j,{marriage_25_view:'automatic'}))
fail(()=>N.evaluateActivity(plan,{provider:'muhurta-mala',results}))
cat='identity_and_facade'
const request={day:'915/62',frame:'sidereal',diagnostics:true,longitudes:{lagna:'90',venus:'240',mars:'300'}}
const reqGeometry={...geometry,day:request.day,mc_deg:'0'}
const reqComb={...combustion('not_combust'),day:request.day}
const plain=L.chart(request)
const result=L.muhurta({...request,modules:[{id:'martanda',judgments:'activity',inputs:{martandaBhava:reqGeometry,martandaMarsCombustion:reqComb},judgmentInputs:input}],ruleContext:{activity:{id:'marriage'},ruleIdentities:true}})
eq(result.layers,plain.layers);eq(result.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
const nr=result.nirnayaByProvider[id]
eq(nr.results[v.j].target_resolution.disposition,'relieved_by_listed_exception')
eq(nr.results[d.j].target_resolution.disposition,'not_relieved_by_listed_exception')
eq(nr.activity_assessment.target_resolutions.length,4)
eq(nr.activity_assessment.full_activity_suitability,'not_evaluated')
eq(result.ruleIdentitiesByProvider[id][v.raw].value,true)
eq(result.ruleIdentitiesByProvider[id][d.relief].value,false)
const alt=L.muhurta({...request,modules:[{id:'martanda',judgments:d.j,inputs:{martandaBhava:reqGeometry,martandaMarsCombustion:{...reqComb,value:'combust'}}}],ruleContext:{activity:{id:'marriage'},ruleIdentities:true}})
eq(alt.nirnayaByProvider[id].results[d.j].target_resolution.disposition,'relieved_by_listed_exception')
eq(alt.ruleIdentitiesByProvider[id][d.relief].value,true)
eq(alt.ruleIdentitiesByProvider[id][d.relief].input_key===result.ruleIdentitiesByProvider[id][d.relief].input_key,false)
for(const x of def)for(const k of [x.raw,x.relief])eq(m.fields().includes(k),false)
eq(M.manifest(id).outputs[d.relief].dependencies.includes('martandaMarsCombustion'),true)
console.log('PASS '+count+' source-specific Parihara and Phala assertions '+JSON.stringify(counts))
