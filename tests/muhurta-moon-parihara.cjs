'use strict'
const A=require('node:assert/strict'),F=require('../runtime/rational.cjs'),G=require('../runtime/rule-geometry.cjs'),B=require('../runtime/muhurta-bala-operators.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),L=require('../runtime/lagadha.cjs'),MT=require('../runtime/muhurta-modules/martanda-bala.cjs')
const {Q,add,sub,mod,str}=F,frame='conventional_equal_sidereal',id='muhurta-martanda',m=M.create(id)
let count=0,cat='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
function fail(f){A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const pos=(longitude_deg,angular_error_deg='0',source='synthetic position')=>({longitude_deg:String(longitude_deg),angular_error_deg,source,frame})
const att=(body,value,source='synthetic independent source-scoped evidence')=>({body,value,status:'determined',source})
const geometry=(lagna,delta=90)=>({policy:MT.POLICY,axis:'model_day',day:'1',frame,mc_deg:String((lagna-delta+360)%360),mc_error_deg:'0',source:'synthetic MC'})
const evidence={policy:MT.MOON_POLICY,axis:'model_day',day:'1',frame,moon_varga:att('moon','favorable'),moon_aspect:att('moon','favorable'),jupiter_bala:att('jupiter','strong'),venus_bala:att('venus','strong')}
const bNature=(body,value='saumya')=>({policy:MT.BENEFIC_POLICY,axis:'model_day',day:'1',frame,...att(body,value)})
const mk=(lagna,moon,jupiter=lagna,venus=(lagna+60)%360,phase={elongation_deg:'90'})=>({frame,day:'1',day_axis:'model_day',activity:{id:'marriage'},phase,longitudes:{moon:String(moon)},planet_positions:{lagna:pos(lagna),...(jupiter==null?{}:{jupiter:pos(jupiter)}),...(venus==null?{}:{venus:pos(venus)})}})
const defs=[6,12].map(h=>{const stem='marriage_moon_'+(h===6?'sixth':'twelfth');return {h,raw:stem+'_bhava_restriction',relief:stem+'_specific_relief',j:stem+'_parihara'}})
const bk='marriage_selected_benefic_eighth_bhava_restriction',bj='marriage_selected_benefic_eighth_indication'
const run=(k,c,o)=>m.evaluate(c,{fields:k,...o}).results[k]
const assess=(d,c,o)=>{
 const raw=m.evaluate(c,{fields:[d.raw,d.relief],...o})
 return {raw,r:N.evaluate(N.select(id,d.j),raw).results[d.j]}
}
cat='moon_geometry'
for(const d of defs)for(let j=0;j<12;j++)for(let h=1;h<=12;h++){
 const lagna=30*j,moon=30*((j+h-1)%12),c=mk(lagna,moon),o={martandaBhava:geometry(lagna),martandaMoonRelief:evidence}
 const target=h===d.h,{raw,r}=assess(d,c,o)
 eq(raw.results[d.raw].raw_match,target);eq(raw.results[d.raw].house,h);eq(raw.results[d.raw].fraction,'1')
 eq(raw.results[d.relief].raw_match,target);eq(r.status,'determined');eq(r.target_resolution.target_field,d.raw)
 eq(r.target_resolution.disposition,target?'relieved_by_listed_exception':'target_absent')
 eq(r.traditional_phala[0]?.value??null,target?'favorable_moon_under_listed_exception':null)
 eq(raw.results[d.raw].effective_match,null)
 const edge=mk(lagna,(moon+15)%360)
 eq(run(d.raw,edge,o).raw_match,false);eq(run(d.relief,edge,o).raw_match,false)
}
for(const d of defs)for(const delta of [30,60,120,150])for(const lagna of [0,359]){
 const g=B.cardinalTrisection(String(lagna),String((lagna-delta+360)%360)),abs=x=>str(mod(add(Q(lagna),x),Q(360)))
 const c=mk(lagna,abs(g.centers[d.h-1]),null,lagna),o={martandaBhava:geometry(lagna,delta),martandaMoonRelief:evidence}
 const {raw,r}=assess(d,c,o)
 eq(raw.results[d.raw].raw_match,true);eq(raw.results[d.relief].raw_match,true);eq(r.target_resolution.disposition,'relieved_by_listed_exception')
 eq(run(d.raw,mk(lagna,abs(g.sandhis[d.h-1])),o).raw_match,false)
}
cat='logical_conditions'
// Independent exhaustive three-state oracle; no nominal true when a
// required fact is missing. Known false dominates AND; true dominates OR.
const T=[true,false,null],AND=xs=>xs.includes(false)?false:xs.includes(null)?null:true,OR=xs=>xs.includes(true)?true:xs.includes(null)?null:false
const d=defs[0],c=mk(0,150,0,0)
for(const phase of T)for(const varga of T)for(const aspect of T)for(const jup of T)for(const ven of T){
 const ev={...evidence,moon_varga:varga===null?undefined:att('moon',varga?'favorable':'not_favorable'),moon_aspect:aspect===null?undefined:att('moon',aspect?'favorable':'not_favorable'),jupiter_bala:jup===null?undefined:att('jupiter',jup?'strong':'not_strong'),venus_bala:ven===null?undefined:att('venus',ven?'strong':'not_strong')}
 const cc={...c,phase:phase===null?undefined:{elongation_deg:phase?'90':'270'}}
 const {raw,r}=assess(d,cc,{martandaBhava:geometry(0),martandaMoonRelief:ev})
 const expected=AND([phase,varga,aspect,OR([jup,ven])])
 eq(raw.results[d.relief].raw_match,expected)
 eq(r.status,expected===null?'unavailable':'determined')
 eq(r.target_resolution.disposition,expected===null?null:expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
}
cat='evidence_guards'
const o={martandaBhava:geometry(0),martandaMoonRelief:evidence}
eq(run(d.relief,mk(0,150,60,90),o).raw_match,false)
eq(run(d.relief,mk(0,150,15,90),o).raw_match,false)
eq(run(d.relief,mk(0,150,60,0),o).raw_match,true)
eq(run(d.relief,mk(0,150,null,0),o).raw_match,true)
eq(run(d.relief,mk(0,150,null,90),o).status,'unavailable')
eq(run(d.relief,{...c,phase:{elongation_deg:'180',elongation_error_deg:'1/3600'}},o).status,'underdetermined')
eq(run(d.relief,{...c,phase:{elongation_deg:'180',elongation_error_deg:'1/3600'}},{...o,martandaMoonRelief:{...evidence,moon_varga:att('moon','not_favorable')}}).raw_match,false)
const uncertain={...mk(0,150,0,90),planet_positions:{...mk(0,150,0,90).planet_positions,jupiter:pos(0,'1/3600')}}
eq(run(d.relief,uncertain,o).status,'underdetermined')
eq(run(d.relief,{...uncertain,planet_positions:{...uncertain.planet_positions,venus:pos(0)}},o).raw_match,true)
for(const patch of [{day:'2'},{frame:'lahiri_sidereal'},{axis:'julian_date_ut'},{policy:'other'},{moon_varga:att('venus','favorable')},{moon_aspect:{...att('moon','favorable'),source:''}},{jupiter_bala:{...att('jupiter','strong'),status:'underdetermined'}}]){
 eq(run(d.relief,mk(0,150,0,60),{...o,martandaMoonRelief:{...evidence,...patch}}).status,'unavailable')
}
for(const k of [d.raw,d.relief,bk]){
 eq(run(k,c,{}).status,'unavailable')
 const opt=k===bk?{...o,martandaBeneficNature:bNature('jupiter')}:o
 eq(run(k,c,{...opt,martandaBhava:{...geometry(0),mc_error_deg:'1/3600'}}).status,'underdetermined')
 eq(run(k,{...c,activity:{id:'travel'}},opt).status,'unavailable')
 fail(()=>run(k,c,{...opt,martandaBhava:{...geometry(0),mc_deg:'180'}}))
}
cat='selected_benefic'
for(const body of ['moon','mercury','jupiter','venus','saturn','sun'])for(let h=1;h<=12;h++)for(const nature of ['saumya','anya',null]){
 const lon=30*(h-1),ctx=mk(0,150)
 if(body==='moon'||body==='sun')ctx.longitudes[body]=String(lon)
 else ctx.planet_positions[body]=pos(lon)
 const ev={...bNature(body),...(nature===null?{status:'underdetermined'}:{value:nature})}
 const raw=m.evaluate(ctx,{fields:bk,martandaBhava:geometry(0),martandaBeneficNature:ev}),x=raw.results[bk]
 const expected=h!==8?false:nature===null?null:nature==='saumya'
 eq(x.raw_match,expected);eq(x.selected_body,body)
 eq(x.status,expected===null?'unavailable':'determined')
 const z=N.evaluate(N.select(id,bj),raw).results[bj]
 eq(z.value,expected===null?null:expected?'selected_benefic_eighth_indication':'selected_benefic_target_not_matched')
 eq(z.full_activity_suitability,'not_evaluated')
}
eq(run(bk,c,{...o,martandaBeneficNature:bNature('mars')}).status,'unavailable')
eq(run(bk,c,{...o,martandaBeneficNature:{...bNature('jupiter'),day:'2'}}).status,'unavailable')
eq(run(bk,c,o).status,'unavailable')
cat='integration'
// Derive the synthetic geometry from a real Lagadha phase/longitude,
// then supply the non-luminary positions in the explicit sidereal frame.
let day='1',p0=L.chart({day})
if(p0.layers.planets.phase.tithi_30>15){day='2';p0=L.chart({day})}
eq(p0.layers.planets.phase.tithi_30<=15,true)
const moon=G.q(p0.layers.planets.bodies.moon.longitude_deg),lagna=mod(sub(moon,Q(150)),Q(360)),mc=mod(sub(lagna,Q(90)),Q(360))
const req={day,frame:'sidereal',diagnostics:true,longitudes:{lagna:str(lagna),jupiter:str(lagna),venus:str(mod(add(lagna,Q(60)),Q(360))),mercury:str(mod(add(lagna,Q(210)),Q(360)))}}
const inputs={martandaBhava:{...geometry(0),day,mc_deg:str(mc)},martandaMoonRelief:{...evidence,day},martandaBeneficNature:{...bNature('mercury'),day}}
const ji={marriage_25_view:'selected',marriage_benefic_eighth_view:'selected'},rc={activity:{id:'marriage'},ruleIdentities:true}
const base=L.chart(req),r=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs,judgmentInputs:ji}],ruleContext:rc})
eq(r.layers,base.layers);eq(r.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
const n=r.nirnayaByProvider[id]
eq(n.results[d.j].target_resolution.disposition,'relieved_by_listed_exception')
eq(n.results[defs[1].j].target_resolution.disposition,'target_absent')
eq(n.results[bj].value,'selected_benefic_eighth_indication')
eq(n.activity_assessment.target_resolutions.length,4)
eq(n.activity_assessment.full_activity_suitability,'not_evaluated')
eq(r.ruleIdentitiesByProvider[id][d.relief].value,true)
eq(r.ruleIdentitiesByProvider[id][bk].value,true)
const changed=L.muhurta({...req,modules:[{id:'martanda',judgments:d.j,inputs:{...inputs,martandaMoonRelief:{...inputs.martandaMoonRelief,moon_aspect:att('moon','not_favorable')}}}],ruleContext:rc})
eq(changed.nirnayaByProvider[id].results[d.j].target_resolution.disposition,'not_relieved_by_listed_exception')
eq(changed.ruleIdentitiesByProvider[id][d.relief].input_key===r.ruleIdentitiesByProvider[id][d.relief].input_key,false)
const newSource=L.muhurta({...req,modules:[{id:'martanda',judgments:d.j,inputs:{...inputs,martandaMoonRelief:{...inputs.martandaMoonRelief,moon_aspect:att('moon','favorable','different attested source')}}}],ruleContext:rc})
eq(newSource.ruleIdentitiesByProvider[id][d.relief].input_key,r.ruleIdentitiesByProvider[id][d.relief].input_key)
eq(newSource.ruleIdentitiesByProvider[id][d.relief].snapshot_input_key===r.ruleIdentitiesByProvider[id][d.relief].snapshot_input_key,false)
for(const k of [...defs.flatMap(x=>[x.raw,x.relief]),bk])eq(m.fields().includes(k),false)
eq(M.manifest(id).outputs[d.relief].dependencies.includes('martandaMoonRelief'),true)
eq(M.manifest(id).outputs[bk].dependencies.includes('martandaBeneficNature'),true)
console.log('PASS '+count+' Moon Parihara and selected benefic assertions '+JSON.stringify(counts))
