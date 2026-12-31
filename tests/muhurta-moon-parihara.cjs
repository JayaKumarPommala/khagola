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

{
const raw='marriage_moon_association_restriction',relief='marriage_moon_association_specific_relief',judgment='marriage_moon_association_parihara'
const associates=['sun','mars','venus','saturn','rahu','ketu']
const aspect=value=>({policy:MT.ASSOCIATED_POLICY,frame,axis:'model_day',day:'1',body:'jupiter',target:'moon',value,status:'determined',source:'synthetic source-scoped aspect evidence'})
const put=(c,b,lon,error='0')=>{if(b==='sun'){c.longitudes.sun=String(lon);(c.angular_error_deg??={}).sun=error}else c.planet_positions[b]=pos(lon,error)}
const context=(moon=1)=>{
 const c=mk(27,moon,27,121),m=Number(F.floor(F.div(G.q(moon),Q(30)))),off=(m+3)%12
 for(const b of associates)put(c,b,30*off+1)
 put(c,'mercury',moon);return c
}
const bool=value=>({status:'determined',raw_match:value})
const evaluate=(c,o={})=>m.evaluate(c,{fields:[raw,relief],...o})
const judge=(c,o={})=>N.evaluate(N.select(id,judgment),evaluate(c,o)).results[judgment]
const options=(lagna=27,aspectValue='aspects')=>({martandaBhava:{...geometry(0),mc_deg:str(mod(sub(G.q(lagna),Q(90)),Q(360)))},martandaAssociatedMoonRelief:aspect(aspectValue)})
cat='associated_moon_contacts'
for(let ms=0;ms<12;ms++)for(const b of associates)for(let s=0;s<12;s++){
 const c=context(30*ms+1);put(c,b,30*s+1)
 const r=run(raw,c,{})
 eq(r.status,'determined');eq(r.raw_match,ms===s);eq(r.association_branches[0].contacts[b].value,ms===s)
}
const excluded=context(1);put(excluded,'jupiter',1)
eq(run(raw,excluded,{}).raw_match,false)
eq(run(relief,excluded,{}).raw_match,false)
eq(judge(excluded).target_resolution.disposition,'target_absent')
eq(run(raw,excluded,{}).excluded_associates,['mercury','jupiter'])
const missing=context(1);delete missing.planet_positions.rahu
eq(run(raw,missing,{}).status,'unavailable');eq(run(raw,missing,{}).raw_match,null)
put(missing,'mars',1);eq(run(raw,missing,{}).raw_match,true)
const uncertain=context(1);put(uncertain,'mars',30,'1/3600')
eq(run(raw,uncertain,{}).status,'underdetermined')
eq(run(raw,uncertain,{}).raw_match,null)
const lunarBoundary=context(30);lunarBoundary.angular_error_deg.moon='1/3600';put(lunarBoundary,'mars',1);put(lunarBoundary,'venus',31)
eq(run(raw,lunarBoundary,{}).raw_match,true)
eq(run(raw,{...lunarBoundary,longitudes:{}},{}).status,'unavailable')
eq(run(raw,{...excluded,activity:{id:'travel'}},{}).status,'unavailable')
cat='associated_moon_geometry'
for(let cell=0;cell<108;cell++)for(let h=1;h<=12;h++){
 const jup=F.add(F.mul(Q(cell),Q(10,3)),Q(1)),lagna=mod(sub(jup,Q(30*(h-1))),Q(360)),c=context(1)
 put(c,'mars',1);put(c,'jupiter',str(jup));put(c,'lagna',str(lagna))
 const o=options(str(lagna)),rr=evaluate(c,o),v=rr.results[relief],own=[8,11].includes(cell%12),kendra=[1,4,7,10].includes(h),expected=own&&kendra
 eq(rr.results[raw].raw_match,true);eq(v.status,'determined');eq(v.raw_match,expected)
 eq(v.condition_trace.jupiter_kendra.house,h);eq(v.condition_trace.jupiter_own_navamsa.navamsa_signs,[cell%12])
 eq(v.condition_trace.jupiter_kendra.value,kendra);eq(v.condition_trace.jupiter_own_navamsa.value,own)
 const r=N.evaluate(N.select(id,judgment),rr).results[judgment]
 eq(r.target_resolution.disposition,expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(r.traditional_phala[0].value,expected?'favorable_associated_moon_under_jupiter_exception':'adverse_associated_moon_indication')
}
cat='associated_moon_guards'
const active=context(1);put(active,'mars',1)
for(const [value,expected] of [['aspects',true],['does_not_aspect',false]]){
 const rr=evaluate(active,options(27,value)),v=rr.results[relief]
 eq(v.condition_trace.jupiter_kendra.value,true);eq(v.condition_trace.jupiter_own_navamsa.value,true);eq(v.raw_match,expected)
}
const a=options(),noAspect={martandaBhava:a.martandaBhava}
eq(run(relief,active,noAspect).status,'unavailable');eq(judge(active,noAspect).traditional_phala,[])
eq(run(relief,active,{martandaAssociatedMoonRelief:aspect('aspects')}).status,'unavailable')
eq(run(relief,active,{...a,martandaBhava:{...a.martandaBhava,mc_error_deg:'1/3600'}}).status,'underdetermined')
fail(()=>run(relief,active,{...a,martandaBhava:{...a.martandaBhava,mc_error_deg:'-1'}}))
fail(()=>run(relief,active,{...a,martandaBhava:{...a.martandaBhava,mc_deg:'27'}}))
for(const patch of [{day:'2'},{body:'venus'},{target:'sun'},{axis:'julian_date_ut'},{frame:'lahiri_sidereal'},{source:''},{status:'underdetermined'},{value:'unknown'}]){
 const v=run(relief,active,{...a,martandaAssociatedMoonRelief:{...aspect('aspects'),...patch}})
 eq(v.status,'unavailable');eq(v.raw_match,null)
}
const navBoundary=context(1);put(navBoundary,'mars',1);put(navBoundary,'jupiter','80/3','1/3600')
const u=run(relief,navBoundary,a)
eq(u.status,'underdetermined');eq(u.condition_trace.jupiter_own_navamsa.navamsa_signs,[7,8])
const nonOwn=context(1);put(nonOwn,'mars',1);put(nonOwn,'jupiter',1)
eq(run(relief,nonOwn,{}).raw_match,false)
const noJupiter=context(1);put(noJupiter,'mars',1);delete noJupiter.planet_positions.jupiter
eq(run(relief,noJupiter,a).status,'unavailable')
eq(run(relief,noJupiter,{...a,martandaAssociatedMoonRelief:aspect('does_not_aspect')}).raw_match,false)
cat='associated_moon_activity'
const selected=N.planActivity(id,{id:'marriage'},{marriage_associated_moon_view:'selected'})
eq(selected.named.ids,[judgment])
eq(N.planActivity(id,{id:'marriage'}).named,null)
const rawResults={...evaluate(active,a).results,marriage_moon_house_core_exclusion:bool(true),marriage_moon_sixth_bhava_restriction:bool(true)}
const ar=N.evaluateActivity(selected,{provider:id,results:rawResults}).activity_assessment
const summary=ar.resolution_summary
eq(summary.resolved_under_selected_opinions,[raw])
eq(summary.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(summary.remaining_listed_restrictions.includes('marriage_moon_sixth_bhava_restriction'),true)
eq(summary.traditional_phala[0].target_field,raw)
eq(summary.full_activity_suitability,'not_evaluated')
eq(rawResults[raw].raw_match,true)
fail(()=>N.select(id,judgment,{marriage_associated_moon_view:'automatic'}))
cat='associated_moon_facade'
const day='7',plain=L.chart({day}),moon=G.q(plain.layers.planets.bodies.moon.longitude_deg),ms=Number(F.floor(F.div(moon,Q(30)))),js=(ms+8)%12
const cell=Array.from({length:9},(_,i)=>9*js+i).find(i=>[8,11].includes(i%12))
const jl=F.add(F.mul(Q(cell),Q(10,3)),Q(1)),mc=mod(sub(jl,Q(90)),Q(360))
const req={day,frame:'sidereal',diagnostics:true,longitudes:{lagna:str(jl),jupiter:str(jl),mars:str(moon),venus:String(((ms+3)%12)*30+1),saturn:String(((ms+3)%12)*30+1),rahu:String(((ms+3)%12)*30+1),ketu:String(((ms+9)%12)*30+1),mercury:str(moon)}}
const inputs={martandaBhava:{...geometry(0),day,mc_deg:str(mc)},martandaAssociatedMoonRelief:{...aspect('aspects'),day}}
const out=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs,judgmentInputs:{marriage_associated_moon_view:'selected'}}],ruleContext:{activity:{id:'marriage'},ruleIdentities:true}})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(out.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'relieved_by_listed_exception')
eq(out.nirnayaByProvider[id].activity_assessment.resolution_summary.resolved_under_selected_opinions.includes(raw),true)
eq(out.ruleIdentitiesByProvider[id][raw].value,true);eq(out.ruleIdentitiesByProvider[id][relief].value,true)
const change=L.muhurta({...req,modules:[{id:'martanda',judgments:judgment,inputs:{...inputs,martandaAssociatedMoonRelief:{...inputs.martandaAssociatedMoonRelief,value:'does_not_aspect'}}}],ruleContext:{activity:{id:'marriage'},ruleIdentities:true}})
eq(change.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'not_relieved_by_listed_exception')
eq(change.ruleIdentitiesByProvider[id][relief].input_key===out.ruleIdentitiesByProvider[id][relief].input_key,false)
eq(M.manifest(id).outputs[raw].dependencies.includes('martandaBhava'),false)
eq(M.manifest(id).outputs[relief].dependencies.includes('martandaAssociatedMoonRelief'),true)
eq(m.fields().includes(raw),false);eq(m.fields().includes(relief),false)
}


{
const raw='marriage_mahapata_restriction',relief='marriage_mahapata_luminary_relief',judgment='marriage_mahapata_luminary_parihara'
const pos=(longitude_deg,error='0')=>({longitude_deg:String(longitude_deg),angular_error_deg:error,source:'synthetic position',frame})
const cx=(day='1')=>({frame,day,day_axis:'model_day',activity:{id:'marriage'},longitudes:{sun:'0',moon:'60'},planet_positions:{lagna:pos('90')}})
const event=(kind,start,end)=>({kind,start,end,start_error_days:'0',end_error_days:'0',source:'synthetic event evidence'})
const cover=(events=[event('vyatipata','1','2')])=>({policy:MT.MAHAPATA_POLICY,frame,axis:'model_day',start:'0',end:'3',start_error_days:'0',end_error_days:'0',eventsComplete:true,source:'synthetic complete coverage',events})
const strength=(day='1',sun='strong',moon='strong')=>({policy:MT.LUMINARY_POLICY,frame,axis:'model_day',day,sun:sun===null?undefined:att('sun',sun),moon:moon===null?undefined:att('moon',moon)})
const opts=(day='1',sun='strong',moon='strong',events)=>({martandaMahapata:cover(events),martandaLuminaryStrength:strength(day,sun,moon)})
const evaluate=(c,o)=>m.evaluate(c,{fields:[raw,relief],...o})
const judge=(c,o)=>N.evaluate(N.select(id,judgment),evaluate(c,o)).results[judgment]
cat='mahapata_interval'
for(const kind of ['vyatipata','vaidhrtipata'])for(const start of [1,2])for(const width of ['1/12','1/3','1/2']){
 const lo=Q(start),hi=add(lo,G.q(width)),eps=Q(1,86400),events=[event(kind,str(lo),str(hi))]
 for(const [time,expected] of [[sub(lo,eps),false],[lo,true],[add(lo,eps),true],[sub(hi,eps),true],[hi,false],[add(hi,eps),false]]){
  const day=str(time),r=evaluate(cx(day),opts(day,'strong','strong',events)).results
  eq(r[raw].status,'determined');eq(r[raw].raw_match,expected)
  eq(r[raw].active_mahapata_types,expected?[kind]:[]);eq(r[relief].raw_match,expected)
  eq(judge(cx(day),opts(day,'strong','strong',events)).target_resolution.disposition,expected?'relieved_by_listed_exception':'target_absent')
 }
}
const overlap=[event('vyatipata','1','2'),event('vaidhrtipata','1','5/2')]
eq(run(raw,cx(),opts('1','strong','strong',overlap)).active_mahapata_types,['vaidhrtipata','vyatipata'])
eq(run(raw,cx(),{martandaMahapata:cover([])}).raw_match,false)
eq(run(relief,cx(),{martandaMahapata:cover([])}).raw_match,false)
eq(run(raw,cx('3'),opts('3')).status,'unavailable')
eq(run(raw,cx(),{}).status,'unavailable')
cat='mahapata_strength'
for(const sun of ['strong','not_strong',null])for(const moon of ['strong','not_strong',null]){
 const r=evaluate(cx(),opts('1',sun,moon)).results
 const expected=sun==='not_strong'||moon==='not_strong'?false:sun===null||moon===null?null:true
 eq(r[raw].raw_match,true);eq(r[relief].raw_match,expected)
 eq(r[relief].status,expected===null?'unavailable':'determined')
 const n=judge(cx(),opts('1',sun,moon))
 eq(n.status,expected===null?'unavailable':'determined')
 eq(n.target_resolution.disposition,expected===null?null:expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(n.traditional_phala.length,expected===true?1:0)
}
for(const patch of [{eventsComplete:false},{policy:'other'},{frame:'lahiri_sidereal'},{axis:'julian_date_ut'},{source:''},{start_error_days:'1/86400'},{end_error_days:null}]){
 eq(run(raw,cx(),{martandaMahapata:{...cover(),...patch}}).status,'unavailable')
}
for(const patch of [{start_error_days:'1/86400'},{end_error_days:null}]){
 eq(run(raw,cx(),{martandaMahapata:cover([{...event('vyatipata','1','2'),...patch}])}).status,'unavailable')
}
for(const patch of [{start_error_days:'-1'},{end:'0'}])fail(()=>run(raw,cx(),{martandaMahapata:{...cover(),...patch}}))
for(const patch of [{kind:'nitya_yoga'},{start:'3'},{end:'0'},{source:''},{start_error_days:'-1'}])fail(()=>run(raw,cx(),{martandaMahapata:cover([{...event('vyatipata','1','2'),...patch}])}))
for(const patch of [{day:'2'},{policy:'other'},{axis:'julian_date_ut'},{frame:'lahiri_sidereal'},{sun:att('mars','strong')},{moon:att('moon','strong','')}]){
 eq(run(relief,cx(),{...opts(),martandaLuminaryStrength:{...strength(),...patch}}).status,'unavailable')
}
const noLagna=cx();delete noLagna.planet_positions.lagna
eq(run(relief,noLagna,opts()).status,'unavailable')
eq(run(relief,noLagna,opts('1','not_strong','strong')).raw_match,false)
eq(run(raw,{...cx(),activity:{id:'travel'}},opts()).status,'unavailable')
cat='mahapata_activity_facade'
const plan=N.planActivity(id,{id:'marriage'},{marriage_mahapata_view:'selected'})
eq(plan.named.ids,[judgment])
const rawResults={...evaluate(cx(),opts()).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}
const r=N.evaluateActivity(plan,{provider:id,results:rawResults}).activity_assessment.resolution_summary
eq(r.resolved_under_selected_opinions,[raw]);eq(r.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(r.traditional_phala[0].target_field,raw);eq(r.full_activity_suitability,'not_evaluated')
const req={day:'1',frame:'sidereal',longitudes:{lagna:'90'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const out=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs:opts(),judgmentInputs:{marriage_mahapata_view:'selected'}}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(out.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'relieved_by_listed_exception')
eq(out.ruleIdentitiesByProvider[id][raw].value,true);eq(out.ruleIdentitiesByProvider[id][relief].value,true)
const changed=L.muhurta({...req,modules:[{id:'martanda',judgments:judgment,inputs:opts('1','not_strong','strong')}],ruleContext:rc})
eq(changed.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'not_relieved_by_listed_exception')
eq(changed.ruleIdentitiesByProvider[id][relief].input_key===out.ruleIdentitiesByProvider[id][relief].input_key,false)
const prov=opts();prov.martandaLuminaryStrength.sun.source='different strength evidence'
const other=L.muhurta({...req,modules:[{id:'martanda',judgments:judgment,inputs:prov}],ruleContext:rc})
eq(other.ruleIdentitiesByProvider[id][relief].input_key,out.ruleIdentitiesByProvider[id][relief].input_key)
eq(other.ruleIdentitiesByProvider[id][relief].snapshot_input_key===out.ruleIdentitiesByProvider[id][relief].snapshot_input_key,false)
eq(M.manifest(id).outputs[raw].dependencies.includes('martandaBhava'),false)
eq(M.manifest(id).outputs[relief].dependencies.includes('martandaLuminaryStrength'),true)
eq(m.fields().includes(raw),false);eq(m.fields().includes(relief),false)
}


{
const V=require('../runtime/muhurta-modules/martanda-visha-relief.cjs'),raw='marriage_visha_interval_restriction',relief='marriage_visha_specific_relief',judgment='marriage_visha_parihara'
const ks=[50,24,30,40,14,21,30,20,32,30,20,18,21,20,14,14,10,14,56,24,20,10,10,18,16,24,30]
const lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const grahas=[...new Set(lords)]
const put=(c,b,lon,error='0')=>{if(['sun','moon'].includes(b)){c.longitudes[b]=String(lon);(c.angular_error_deg??={})[b]=error}else c.planet_positions[b]=pos(lon,error)}
const make=(moon='1',lagna='0')=>{const n=Number(F.floor(F.div(G.q(moon),Q(40,3)))),day=str(Q(ks[n],60)),c={frame,day,day_axis:'model_day',activity:{id:'marriage'},longitudes:{sun:'60',moon:String(moon)},planet_positions:{lagna:pos(lagna)}};for(const b of grahas.filter(x=>!['sun','moon'].includes(x)))put(c,b,'60');return c}
const transit=c=>({frame,axis:'model_day',start:'0',end:'1',index:Number(F.floor(F.div(G.q(c.longitudes.moon),Q(40,3)))),eventsComplete:true,start_error_days:'0',end_error_days:'0',source:'synthetic exact transit'})
const aspect=value=>({...att('moon',value),scope:'all_other_classical_grahas'})
const ev=c=>({policy:V.POLICY,frame,axis:'model_day',day:c.day,lord_nature:Object.fromEntries(grahas.map(b=>[b,att(b,'anya')])),moon_aspect:aspect('qualifying_absent'),lagna_lord_strength:Object.fromEntries(grahas.map(b=>[b,att(b,'not_strong')])),lagna_lord_location:{}})
const options=c=>({martandaNakshatraInterval:transit(c),martandaBhava:{...geometry(0),day:c.day,mc_deg:str(mod(sub(G.q(c.planet_positions.lagna.longitude_deg),Q(90)),Q(360)))},martandaVishaRelief:ev(c)})
const pair=(c,o=options(c))=>m.evaluate(c,{fields:[raw,relief],...o})
const j=(c,o=options(c))=>N.evaluate(N.select(id,judgment),pair(c,o)).results[judgment]
const trace=(c,o=options(c))=>run(relief,c,o).condition_trace
cat='visha_interval'
for(let i=0;i<27;i++)for(const width of ['1','3/2','2']){
 const moon=str(add(F.mul(Q(i),Q(40,3)),Q(1))),c=make(moon),w=G.q(width),start=Q(2),end=add(start,w),lo=add(start,F.mul(w,Q(ks[i],60))),hi=add(lo,F.mul(w,Q(4,60))),eps=Q(1,86400)
 for(const [t,expected] of [[sub(lo,eps),false],[lo,true],[add(lo,eps),true],[sub(hi,eps),true],[hi,false]]){
  if(F.cmp(t,end)>=0)continue
  c.day=str(t);const o={martandaNakshatraInterval:{...transit(c),start:str(start),end:str(end)}}
  const v=run(raw,c,o),legacy=run('nakshatra_visha_interval',c,o)
  eq(v.status,'determined');eq(v.raw_match,expected);eq(v.raw_match,legacy.raw_match)
  eq(v.start,str(lo));eq(v.end,str(hi))
  if(!expected){eq(run(relief,c,o).raw_match,false);eq(j(c,o).target_resolution.disposition,'target_absent')}
 }
}
const c=make(),o=options(c)
eq(run(raw,c,{}).status,'unavailable')
for(const patch of [{start_error_days:undefined},{end_error_days:'1/86400'},{eventsComplete:false},{frame:'lahiri_sidereal'},{index:1}])eq(run(raw,c,{martandaNakshatraInterval:{...transit(c),...patch}}).status,'unavailable')
fail(()=>run(raw,c,{martandaNakshatraInterval:{...transit(c),start_error_days:'-1'}}))
eq(run(raw,{...c,activity:{id:'travel'}},o).status,'unavailable')
cat='visha_alternatives'
for(let i=0;i<108;i++){
 const c=make(str(add(F.mul(Q(i),Q(10,3)),Q(1)))),o=options(c),t=trace(c,o)
 eq(t.moon_own_navamsa.value,i%12===3);eq(t.moon_own_navamsa.navamsa_cells,[i])
 eq(t.benefic_moon_sign_lord.lords,[lords[Math.floor(i/9)]])
}
for(let sign=0;sign<12;sign++)for(const value of ['saumya','anya',null]){
 const c=make(String(30*sign+1)),o=options(c),b=lords[sign]
 if(value===null)delete o.martandaVishaRelief.lord_nature[b];else o.martandaVishaRelief.lord_nature[b]=att(b,value)
 const r=trace(c,o).benefic_moon_sign_lord
 eq(r.value,value===null?null:value==='saumya');eq(r.status,value===null?'unavailable':'determined')
}
for(let h=1;h<=12;h++){
 const c=make('1',str(mod(sub(Q(1),Q(30*(h-1))),Q(360)))),t=trace(c)
 eq(t.moon_permitted_house.house,h);eq(t.moon_permitted_house.value,[4,5,9,10].includes(h))
}
for(let sign=0;sign<12;sign++)for(let h=1;h<=12;h++){
 const lagna=30*sign+1,body=lords[sign],lon=(lagna+30*(h-1))%360,c=make(body==='moon'?String(lon):'1',String(lagna))
 put(c,body,lon);const o=options(c)
 o.martandaVishaRelief.lagna_lord_strength[body]=att(body,'strong')
 o.martandaVishaRelief.lagna_lord_location[body]={...att(body,'permitted'),house:h}
 const t=trace(c,o).strong_lagna_lord_permitted_house
 const expected=[1,4,5,9,10].includes(h)&&!(body==='moon'&&h===1)&&!(body==='mercury'&&h===10)
 eq(t.branches[0].body,body);eq(t.branches[0].location.house,h);eq(t.value,expected)
}
// Isolate each sufficient branch, including the geometry-only own D9.
const falseBase=make(),fo=options(falseBase)
eq(run(relief,falseBase,fo).raw_match,false)
eq(j(falseBase,fo).target_resolution.disposition,'not_relieved_by_listed_exception')
for(const key of ['nature','aspect','own','house','lord']){
 let c=make(),o=options(c)
 if(key==='nature')o.martandaVishaRelief.lord_nature.mars=att('mars','saumya')
 if(key==='aspect')o.martandaVishaRelief.moon_aspect=aspect('qualifying_present')
 if(key==='own'){c=make('11');o=options(c)}
 if(key==='house'){c=make('1','241');o=options(c)}
 if(key==='lord'){put(c,'mars',120);o=options(c);o.martandaVishaRelief.lagna_lord_strength.mars=att('mars','strong');o.martandaVishaRelief.lagna_lord_location.mars={...att('mars','permitted'),house:5}}
 const r=run(relief,c,o)
 eq(r.raw_match,true);eq(j(c,o).target_resolution.disposition,'relieved_by_listed_exception')
 eq(j(c,o).traditional_phala[0].value,'vishaghatika_relief_under_listed_exception')
}
cat='visha_guards'
const u=make(),uo=options(u)
delete uo.martandaVishaRelief.lord_nature.mars
eq(run(relief,u,uo).status,'unavailable');eq(j(u,uo).traditional_phala,[])
uo.martandaVishaRelief.moon_aspect=aspect('qualifying_present');eq(run(relief,u,uo).raw_match,true)
const a=make('10'),ao=options(a);a.angular_error_deg={moon:'1/3600'}
eq(run(relief,a,ao).status,'underdetermined')
eq(trace(a,ao).moon_own_navamsa.navamsa_cells,[2,3])
const d=make(),doo=options(d);put(d,'mars',120);doo.martandaVishaRelief.lagna_lord_strength.mars=att('mars','strong')
eq(run(relief,d,doo).status,'unavailable')
doo.martandaVishaRelief.lagna_lord_location.mars={...att('mars','permitted'),house:4}
eq(run(relief,d,doo).status,'unavailable')
doo.martandaVishaRelief.lagna_lord_location.mars={...att('mars','prohibited'),house:5}
eq(run(relief,d,doo).raw_match,false)
const f=make(),fO=options(f)
fO.martandaVishaRelief.moon_aspect={...aspect('qualifying_absent'),scope:'selected_jupiter'}
eq(run(relief,f,fO).status,'unavailable')
eq(run(relief,c,{...o,martandaVishaRelief:{...ev(c),day:'2'}}).status,'unavailable')
const seventh=make('1','181'),so=options(seventh)
eq(trace(seventh,so).moon_permitted_house.value,false)
eq(run(relief,make('11'),{martandaNakshatraInterval:transit(make('11'))}).raw_match,true)
cat='visha_activity_facade'
const plan=N.planActivity(id,{id:'marriage'},{marriage_visha_view:'selected'})
eq(plan.named.ids,[judgment])
const good=make(),go=options(good);go.martandaVishaRelief.moon_aspect=aspect('qualifying_present')
const r=N.evaluateActivity(plan,{provider:id,results:{...pair(good,go).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}}).activity_assessment.resolution_summary
eq(r.resolved_under_selected_opinions,[raw]);eq(r.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(r.traditional_phala[0].target_field,raw);eq(r.full_activity_suitability,'not_evaluated')
const day='7',plain=L.chart({day}),moon=G.q(plain.layers.planets.bodies.moon.longitude_deg),n=Number(F.floor(F.div(moon,Q(40,3)))),start=sub(G.q(day),Q(ks[n],60))
const req={day,frame:'sidereal',longitudes:{lagna:'0',mars:'60'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const inputs={martandaNakshatraInterval:{...transit(make()),index:n,start:str(start),end:str(add(start,Q(1)))},martandaVishaRelief:{...ev(good),day,moon_aspect:aspect('qualifying_present')}}
const out=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs,judgmentInputs:{marriage_visha_view:'selected'}}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(out.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'relieved_by_listed_exception')
eq(out.ruleIdentitiesByProvider[id][raw].value,true);eq(out.ruleIdentitiesByProvider[id][relief].value,true)
const different={...inputs,martandaVishaRelief:{...inputs.martandaVishaRelief,moon_aspect:{...aspect('qualifying_present'),source:'different source'}}}
const alt=L.muhurta({...req,modules:[{id:'martanda',judgments:judgment,inputs:different}],ruleContext:rc})
eq(alt.ruleIdentitiesByProvider[id][relief].input_key,out.ruleIdentitiesByProvider[id][relief].input_key)
eq(alt.ruleIdentitiesByProvider[id][relief].snapshot_input_key===out.ruleIdentitiesByProvider[id][relief].snapshot_input_key,false)
eq(M.manifest(id).outputs[raw].dependencies.includes('martandaNakshatraInterval'),true)
eq(M.manifest(id).outputs[relief].dependencies.includes('martandaVishaRelief'),true)
eq(m.fields().includes(raw),false);eq(m.fields().includes(relief),false)

cat='martanda_graha_nature'
const MG=require('../runtime/muhurta-modules/martanda-graha.cjs')
const allBodies=['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const fixedPapa=['sun','mars','saturn','rahu','ketu']
const setupGraha=(moon='1')=>{
 const c=make(moon)
 c.phase={elongation_deg:'150'}
 for(const b of allBodies.filter(b=>b!=='moon'))put(c,b,'61')
 return c
}
for(let t=0;t<30;t++){
 const c=setupGraha();c.phase={elongation_deg:String(12*t+1)}
 const r=MG.nature(c),v=r.papa.moon,b=[7,22].includes(t)
 eq(v.value,b?null:t<7||t>22);eq(v.status,b?'unavailable':'determined')
 eq(v.tithi30,[t]);eq(v.possible_papa,b?[false,true]:[t<7||t>22])
 for(const b of fixedPapa)eq(r.papa[b].value,true)
 for(const b of ['jupiter','venus'])eq(r.saumya[b].value,true)
}
for(let m=0;m<12;m++)for(let other=0;other<12;other++)for(const body of [...fixedPapa,'moon','jupiter','venus'])for(const phase of ['30','150']){
 const c=setupGraha(String(((m+3)%12)*30+1));c.phase={elongation_deg:phase}
 for(const b of allBodies.filter(x=>x!=='moon'))put(c,b,String(((m+3)%12)*30+1))
 put(c,'mercury',30*m+1);put(c,body,30*other+1)
 const v=MG.nature(c).papa.mercury
 const expected=(fixedPapa.includes(body)||body==='moon'&&phase==='30')&&other===m
 eq(v.value,expected);eq(v.status,'determined')
}
for(const phase of ['90','270']){
 const c=setupGraha();put(c,'mercury',1);c.phase={elongation_deg:phase}
 const r=MG.nature(c)
 eq(r.papa.moon.reason,'ashtami_boundary_ownership_unresolved');eq(r.papa.mercury.status,'unavailable');eq(r.papa.mercury.value,null)
 put(c,'rahu',1);eq(MG.nature(c).papa.mercury.value,true)
}
const mc=setupGraha();put(mc,'mercury',1);delete mc.planet_positions.rahu
eq(MG.nature(mc).papa.mercury.status,'unavailable')
put(mc,'rahu',30,'1/3600');eq(MG.nature(mc).papa.mercury.status,'underdetermined')
put(mc,'sun',1);eq(MG.nature(mc).papa.mercury.value,true)
eq(MG.moonNature({...mc,phase:undefined}).status,'unavailable')
eq(MG.nature({...mc,frame:'tropical'}),null)
cat='martanda_friendship_aspects'
const mat=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO'],lbl={O:'own',F:'friend',E:'enemy',N:'neutral'}
for(let i=0;i<7;i++)for(let k=0;k<7;k++)eq(MG.friendship(MG.CLASSICAL[i],MG.CLASSICAL[k]),lbl[mat[i][k]])
eq(MG.friendship('moon','rahu'),null)
const special={mars:[4,8],jupiter:[5,9],saturn:[3,10]},baseFraction={3:'1/4',10:'1/4',5:'1/2',9:'1/2',4:'3/4',8:'3/4',7:'1'}
for(const b of MG.CLASSICAL)for(let from=0;from<12;from++)for(let to=0;to<12;to++){
 const house=(to-from+12)%12+1,v=(special[b]??[]).includes(house)?'1':baseFraction[house]??'0'
 eq(MG.aspectFraction(b,from,to),v)
 eq(MG.aspectMatch([from],[to],b,MG.NONZERO).value,v!=='0')
 eq(MG.aspectMatch([from],[to],b,MG.FULL).value,v==='1')
}
fail(()=>MG.aspectFraction('rahu',0,1));fail(()=>MG.aspectMatch([0],[1],'jupiter','unknown'))
eq(MG.aspectMatch(null,[1],'jupiter',MG.FULL).status,'unavailable')
eq(MG.aspectMatch([0],[4,5],'jupiter',MG.FULL).status,'underdetermined')
eq(MG.aspectMatch([0],[4,6],'jupiter',MG.FULL).value,true)
cat='martanda_visha_computed'
const computedOpts=(c,aspectPolicy=MG.NONZERO,direction='moon_to_aspector')=>{
 const o=options(c)
 delete o.martandaVishaRelief.lord_nature
 if(aspectPolicy)delete o.martandaVishaRelief.moon_aspect
 o.martandaVishaRelief.graha_policy={nature:MG.NATURE,...(aspectPolicy?{aspect:aspectPolicy,friendship_direction:direction}:{}),source:'synthetic selected printed source reconstruction'}
 return o
}
for(let sign=0;sign<12;sign++){
 const c=setupGraha(String(30*sign+1)),o=computedOpts(c,null),r=run(relief,c,o),body=lords[sign]
 eq(r.condition_trace.benefic_moon_sign_lord.value,MG.nature(c).saumya[body].value)
 eq(r.graha_trace.policy.nature,MG.NATURE)
}
const mercury=setupGraha();put(mercury,'mercury',301)
let co=computedOpts(mercury),rv=run(relief,mercury,co)
eq(rv.condition_trace.benefic_moon_sign_lord.value,false)
eq(rv.condition_trace.friendly_benefic_aspect.value,true)
eq(rv.condition_trace.friendly_benefic_aspect.agents.find(x=>x.body==='mercury').aspect.fractions,['1/4'])
eq(rv.raw_match,true);eq(j(mercury,co).target_resolution.disposition,'relieved_by_listed_exception')
eq(run(relief,mercury,computedOpts(mercury,MG.FULL)).raw_match,false)
eq(run(relief,mercury,computedOpts(mercury,MG.NONZERO,'aspector_to_moon')).raw_match,false)
put(mercury,'rahu',301);eq(run(relief,mercury,computedOpts(mercury)).raw_match,false)
put(mercury,'rahu',61);put(mercury,'jupiter',121)
eq(run(relief,mercury,computedOpts(mercury,MG.FULL,'aspector_to_moon')).raw_match,true)
delete mercury.planet_positions.jupiter
eq(run(relief,mercury,computedOpts(mercury,MG.FULL,'aspector_to_moon')).status,'unavailable')
const boundary=setupGraha('94');boundary.phase={elongation_deg:'90'}
eq(trace(boundary,computedOpts(boundary,null)).benefic_moon_sign_lord.status,'unavailable')
const invalid=computedOpts(mercury)
invalid.martandaVishaRelief.graha_policy.friendship_direction='unknown'
eq(run(relief,mercury,invalid).status,'unavailable')
const conflict=computedOpts(mercury);conflict.martandaVishaRelief.moon_aspect=aspect('qualifying_present')
fail(()=>run(relief,mercury,conflict))
const conflictNature=computedOpts(mercury);conflictNature.martandaVishaRelief.lord_nature={}
fail(()=>run(relief,mercury,conflictNature))
cat='martanda_aspect_reuse'
const ar='marriage_moon_association_restriction',rr='marriage_moon_association_specific_relief',jr='marriage_moon_association_parihara'
const assoc=(moon,policy)=>{
 const c=mk(27,moon,27,121);put(c,'mars',moon)
 const o={martandaBhava:geometry(27),martandaAssociatedMoonRelief:{policy:MT.ASSOCIATED_POLICY,frame,axis:'model_day',day:'1',body:'jupiter',target:'moon',aspect_policy:policy,source:'selected Martanda p.66 aspect'}}
 const r=m.evaluate(c,{fields:[ar,rr],...o}),jud=N.evaluate(N.select(id,jr),r).results[jr]
 return {c,o,r,jud}
}
for(const [moon,policy,expected,fraction] of [[121,MG.FULL,true,'1'],[91,MG.FULL,false,'3/4'],[91,MG.NONZERO,true,'3/4'],[31,MG.NONZERO,false,'0']]){
 const z=assoc(moon,policy)
 eq(z.r.results[ar].raw_match,true);eq(z.r.results[rr].raw_match,expected)
 eq(z.r.results[rr].condition_trace.jupiter_aspect.fractions,[fraction])
 eq(z.jud.target_resolution.disposition,expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
}
const ac=assoc(121,MG.FULL);ac.o.martandaAssociatedMoonRelief.value='aspects'
fail(()=>run(rr,ac.c,ac.o))
cat='martanda_graha_facade'
const cp=computedOpts(make(),MG.NONZERO).martandaVishaRelief
const ci={martandaNakshatraInterval:inputs.martandaNakshatraInterval,martandaVishaRelief:{...cp,day}}
const cv=L.muhurta({...req,modules:[{id:'martanda',judgments:judgment,inputs:ci}],ruleContext:rc})
eq(cv.layers,out.layers);eq(cv.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
const vr=cv.rulesByProvider[id].results[relief]
eq(vr.graha_trace.policy.nature,MG.NATURE);eq(vr.graha_trace.policy.aspect,MG.NONZERO)
eq(vr.condition_trace.friendly_benefic_aspect.agents.length,6)

}


{
const S=require('../runtime/muhurta-modules/martanda-shadvarga.cjs'),VC=require('../runtime/varga-cells.cjs'),SK=require('../runtime/sky.cjs'),MG=require('../runtime/muhurta-modules/martanda-graha.cjs')
const key='marriage_lagna_shadvarga_restriction',divisions=[1,2,3,9,12,30],lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const oracle=longitude=>{
 const a=G.q(longitude),s=Number(F.floor(F.div(a,Q(30)))),l=sub(a,Q(30*s)),i=d=>Number(F.floor(F.div(F.mul(l,Q(d)),Q(30))))
 const h=i(2),cuts=s%2?[5,12,20,25]:[5,10,18,25],k=cuts.filter(x=>F.cmp(l,Q(x))>=0).length
 const d30=(s%2?[1,5,11,9,7]:[0,10,8,2,6])[k]
 return {D1:s,D2:s%2?3+h:4-h,D3:(s+4*i(3))%12,D9:(9*s+i(9))%12,D12:(s+i(12))%12,D30:d30}
}
const lordList=longitude=>Object.values(oracle(longitude)).map(i=>lords[i])
const points=VC.representatives('0','180')
cat='shadvarga_projection'
// Independent exhaustive sixth-degree grid detects all changes in the
// joint signature (all source boundaries lie on this exact grid).
let previous='',expected=[]
for(let i=0;i<2160;i++){
 const x=str(Q(i,6)),v=JSON.stringify(oracle(x))
 if(v!==previous)expected.push(x)
 previous=v
}
eq(points,expected)
for(let i=0;i<points.length;i++){
 const a=G.q(points[i]),b=G.q(points[i+1]??'360'),middle=F.div(add(a,b),Q(2)),inside=sub(b,Q(1,3600))
 for(const p of [a,middle,inside]){
  const v=oracle(str(p)),actual=SK.projectVargas(str(p),divisions)
  eq(actual,v)
  eq(S.lordVector(str(p)).map(x=>x.sign),Object.values(v))
 }
}
eq(VC.representatives('5','0'),['5'])
eq(VC.representatives('0','1/3600'),['0','1295999/3600'])
eq(VC.representatives('5','1/3600'),['17999/3600','5'])
eq(VC.representatives('0','360'),points)
eq(VC.representatives('15/2','0'),['15/2'])
fail(()=>VC.representatives('360','0'));fail(()=>VC.representatives('0','-1'))
fail(()=>SK.projectVargas('0',[1,1]));fail(()=>SK.projectVargas('0',[5]))
cat='shadvarga_count'
const ctx=(longitude='1',error='0',phase='150')=>{
 const c=mk(longitude,'1')
 c.longitudes.sun='61';c.phase=phase===null?undefined:{elongation_deg:phase};c.planet_positions.lagna=pos(longitude,error)
 for(const b of ['mars','saturn','rahu','ketu'])c.planet_positions[b]=pos('91')
 for(const b of ['jupiter','venus','mercury'])c.planet_positions[b]=pos('121')
 return c
}
const opts=(qualification='benefic_lords',direction)=>({martandaShadvarga:{policy:S.POLICY,qualification,source:'synthetic selected opinion',...(direction?{friendship_direction:direction}:{})}})
const benefics=['moon','mercury','jupiter','venus'],countAt=x=>lordList(x).filter(b=>benefics.includes(b)).length
const mf=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO'],grahas=['sun','moon','mars','mercury','jupiter','venus','saturn']
for(const p of points){
 const r=run(key,ctx(p),opts()),k=countAt(p)
 eq(r.raw_match,k<4);eq(r.qualification_match,k>=4);eq(r.possible_favorable_counts,[k]);eq(r.status,'determined')
 eq(r.branches[0].vargas.map(x=>x.lord),lordList(p))
 for(const d of ['lagna_lord_to_varga_lord','varga_lord_to_lagna_lord']){
  const ll=grahas.indexOf(lordList(p)[0])
  const count=lordList(p).filter(b=>{const z=grahas.indexOf(b);return(d==='lagna_lord_to_varga_lord'?mf[ll][z]:mf[z][ll])==='F'}).length
  const a=run(key,ctx(p),opts('natural_friend_lords',d))
  eq(a.possible_favorable_counts,[count]);eq(a.raw_match,count<4)
 }
}
const three=points.find(p=>countAt(p)===3),four=points.find(p=>countAt(p)===4)
eq(typeof three,'string');eq(typeof four,'string')
eq(run(key,ctx(three),opts()).raw_match,true)
eq(run(key,ctx(four),opts()).raw_match,false)
const mock=['moon','moon','moon','venus','venus','mars'].map((lord,i)=>({lord,division:divisions[i]}))
const unknown={status:'unavailable',value:null}
const coupled=S.countPossibilities(mock,b=>b==='moon'?unknown:{status:'determined',value:b==='venus'})
eq(coupled.counts,[2,5]);eq(coupled.status,'unavailable')
const definite=S.countPossibilities(mock,b=>b==='mars'?unknown:{status:'determined',value:true})
eq(definite.counts,[5,6]);eq(definite.status,'determined');eq(definite.possible,[false])
cat='shadvarga_uncertainty'
const edge=points.find((p,i)=>i>0&&(countAt(p)<4)!==(countAt(points[i-1])<4))
const uncertain=run(key,ctx(edge,'1/3600'),opts())
eq(uncertain.status,'underdetermined');eq(uncertain.raw_match,null)
eq(uncertain.possible,[false,true])
eq(uncertain.possible_favorable_counts,[...new Set(VC.representatives(edge,'1/3600').map(countAt))].sort((a,b)=>a-b))
const all=run(key,ctx('0','180'),opts()),globalCounts=[...new Set(points.map(countAt))].sort((a,b)=>a-b)
eq(all.possible_favorable_counts,globalCounts);eq(all.branches.length,points.length)
eq(all.status,'underdetermined')
const phasePoint=points.find(p=>{const ls=lordList(p),low=ls.filter(b=>['mercury','jupiter','venus'].includes(b)).length;return low<4&&countAt(p)>=4})
eq(typeof phasePoint,'string')
for(const phase of ['90','270',null]){
 const r=run(key,ctx(phasePoint,'0',phase),opts())
 eq(r.status,'unavailable');eq(r.raw_match,null);eq(r.possible,[false,true])
}
eq(run(key,ctx(),{}).reason,'explicit_shadvarga_opinion_required')
eq(run(key,ctx(),opts('natural_friend_lords')).status,'unavailable')
eq(run(key,ctx(),opts('unknown')).status,'unavailable')
fail(()=>run(key,ctx(),opts('benefic_lords','lagna_lord_to_varga_lord')))
const noLagna=ctx();delete noLagna.planet_positions.lagna
eq(run(key,noLagna,opts()).status,'unavailable')
eq(run(key,{...ctx(),frame:'tropical'},opts()).status,'unavailable')
eq(run(key,{...ctx(),activity:{id:'travel'}},opts()).status,'unavailable')
cat='shadvarga_facade'
const day='7',req={day,frame:'sidereal',chartType:divisions,longitudes:{lagna:four,mercury:'121',jupiter:'121',venus:'121',mars:'91',saturn:'91',rahu:'91',ketu:'91'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const out=L.muhurta({...req,modules:[{id:'martanda',fields:[key],inputs:opts('natural_friend_lords','lagna_lord_to_varga_lord')}],ruleContext:rc})
const plain=L.chart(req),r=out.rulesByProvider[id].results[key]
eq(out.layers,plain.layers);eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(r.branches[0].vargas.map(v=>v.sign),divisions.map(d=>plain.layers.planets.bodies.lagna.vargas['D'+d]))
eq(out.ruleIdentitiesByProvider[id][key].value,r.raw_match)
const alternate=L.muhurta({...req,modules:[{id:'martanda',fields:[key],inputs:opts('natural_friend_lords','varga_lord_to_lagna_lord')}],ruleContext:rc})
eq(alternate.ruleIdentitiesByProvider[id][key].input_key===out.ruleIdentitiesByProvider[id][key].input_key,false)
const source=opts('natural_friend_lords','lagna_lord_to_varga_lord');source.martandaShadvarga.source='another provenance'
const other=L.muhurta({...req,modules:[{id:'martanda',fields:[key],inputs:source}],ruleContext:rc})
eq(other.ruleIdentitiesByProvider[id][key].input_key,out.ruleIdentitiesByProvider[id][key].input_key)
eq(other.ruleIdentitiesByProvider[id][key].snapshot_input_key===out.ruleIdentitiesByProvider[id][key].snapshot_input_key,false)
eq(M.manifest(id).outputs[key].dependencies.includes('martandaShadvarga'),true)
eq(M.manifest(id).outputs[key].dependencies.includes('lagna_longitude'),true)
eq(m.fields().includes(key),false)
const a=N.planActivity(id,{id:'marriage'})
const active=N.evaluateActivity(a,{provider:id,results:{[key]:run(key,ctx(three),opts())}}).activity_assessment.resolution_summary
eq(active.remaining_listed_restrictions.includes(key),true);eq(active.full_activity_suitability,'not_evaluated')
}


{
const D=require('../runtime/muhurta-modules/martanda-dignity.cjs')
const raw='marriage_jupiter_natal_adverse_restriction',relief='marriage_jupiter_natal_dignity_relief',judgment='marriage_jupiter_natal_dignity_parihara',generic='graha_own_or_exalted_sign'
const grahas=['sun','moon','mars','mercury','jupiter','venus','saturn'],exalt=[0,1,9,5,3,11,6],own=[[4],[3],[0,7],[2,5],[8,11],[1,6],[9,10]]
const put=(c,b,lon,error='0')=>{if(['sun','moon'].includes(b)){c.longitudes[b]=String(lon);(c.angular_error_deg??={})[b]=error}else c.planet_positions[b]=pos(lon,error)}
const ctx=()=>{const c=mk(0,1);c.longitudes.sun='1';return c}
const opts=body=>({martandaDignity:{policy:D.POLICY,body,source:'synthetic selected dignity interpretation'}})
const natal=index=>({index,frame,convention:'equal_sidereal_12_v1',source:'synthetic bride birth Moon sign'})
const jo=index=>({janmaRashi:natal(index),martandaJupiterMarriage:{policy:D.BRIDE,source:'explicit bride natal reference'}})
const pair=(c,o)=>m.evaluate(c,{fields:[raw,relief],...o})
cat='martanda_dignity_signs'
for(let i=0;i<7;i++)for(let sign=0;sign<12;sign++){
 const b=grahas[i],c=ctx();put(c,b,30*sign+1)
 const r=run(generic,c,opts(b)),v=r.branches[0]
 eq(r.status,'determined');eq(v.sign,sign);eq(v.exalted,sign===exalt[i]);eq(v.debilitated,sign===(exalt[i]+6)%12)
 eq(v.own,own[i].includes(sign));eq(r.raw_match,own[i].includes(sign)||sign===exalt[i])
 eq(r.exaltation_sign,exalt[i]);eq(r.own_signs,own[i])
}
cat='martanda_jupiter_dignity_target'
for(let n=0;n<12;n++)for(let s=0;s<12;s++){
 const c=ctx();put(c,'jupiter',30*s+1)
 const r=pair(c,jo(n)),h=(s-n+12)%12+1,a=[4,8,12].includes(h),f=a&&[3,8,11].includes(s)
 eq(r.results[raw].raw_match,a);eq(r.results[raw].branches[0].natal_house,h);eq(r.results[relief].raw_match,f)
 const j=N.evaluate(N.select(id,judgment),r).results[judgment]
 eq(j.status,'determined');eq(j.target_resolution.disposition,!a?'target_absent':f?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(j.traditional_phala.length,f?1:0)
}
cat='martanda_dignity_guards'
const c=ctx();put(c,'jupiter','90','1/3600')
eq(run(generic,c,opts('jupiter')).status,'underdetermined')
eq(run(generic,c,opts('jupiter')).possible,[false,true])
eq(run(relief,c,jo(0)).status,'underdetermined')
eq(run(relief,c,jo(1)).raw_match,false)
eq(run(raw,c,jo(0)).status,'underdetermined')
// Mercury is both own and exalted in Virgo; it is still one predicate.
const mer=ctx();put(mer,'mercury','150')
eq(run(generic,mer,opts('mercury')).branches[0].own,true)
eq(run(generic,mer,opts('mercury')).branches[0].exalted,true)
eq(run(generic,mer,opts('mercury')).raw_match,true)
eq(run(generic,ctx(),{}).status,'unavailable')
eq(run(generic,ctx(),{martandaDignity:{...opts('sun').martandaDignity,policy:'other'}}).status,'unavailable')
fail(()=>run(generic,ctx(),opts('rahu')))
eq(run(raw,ctx(),{janmaRashi:natal(0)}).status,'unavailable')
eq(run(raw,ctx(),{martandaJupiterMarriage:jo(0).martandaJupiterMarriage}).status,'unavailable')
eq(run(raw,ctx(),{...jo(0),janmaRashi:{...natal(0),frame:'lahiri_sidereal'}}).status,'unavailable')
eq(run(raw,{...ctx(),activity:{id:'travel'}},jo(0)).status,'unavailable')
const absent=ctx();delete absent.planet_positions.jupiter
eq(run(raw,absent,jo(0)).status,'unavailable')
cat='martanda_dignity_facade'
const req={day:'7',frame:'sidereal',longitudes:{jupiter:'91',lagna:'0'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const o=jo(0),out=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs:o,judgmentInputs:{marriage_jupiter_dignity_view:'selected'}}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(out.nirnayaByProvider[id].results[judgment].target_resolution.disposition,'relieved_by_listed_exception')
eq(out.nirnayaByProvider[id].activity_assessment.resolution_summary.resolved_under_selected_opinions.includes(raw),true)
eq(out.ruleIdentitiesByProvider[id][raw].value,true);eq(out.ruleIdentitiesByProvider[id][relief].value,true)
const q=ctx();put(q,'jupiter',91)
const plan=N.planActivity(id,{id:'marriage'},{marriage_jupiter_dignity_view:'selected'})
const z=N.evaluateActivity(plan,{provider:id,results:{...pair(q,o).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}}).activity_assessment.resolution_summary
eq(z.resolved_under_selected_opinions,[raw]);eq(z.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(z.full_activity_suitability,'not_evaluated')
eq(M.manifest(id).outputs[relief].dependencies.includes('janma_rashi'),true)
eq(m.fields().includes(raw),false);eq(m.fields().includes(relief),false);eq(m.fields().includes(generic),false)
}


{
const AD=require('../runtime/muhurta-modules/martanda-activity-dignity.cjs')
const thread='upanayana_selected_graha_dignity_support',travel='travel_selected_natal_dignity_support'
const grahas=['sun','moon','mars','mercury','jupiter','venus','saturn']
const exalt=[0,1,9,5,3,11,6],own=[[4],[3],[0,7],[2,5],[8,11],[1,6],[9,10]]
const lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const mat=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO']
const put=(c,b,lon,error='0')=>{if(['sun','moon'].includes(b)){c.longitudes[b]=String(lon);(c.angular_error_deg??={})[b]=error}else c.planet_positions[b]=pos(lon,error)}
const ctx=(activity='marriage',lagna='1',moon='1')=>{
 const c=mk(lagna,moon,31,31,{elongation_deg:'150'});c.activity={id:activity}
 for(const b of [...grahas,'rahu','ketu'].filter(b=>b!=='moon'))put(c,b,'31')
 return c
}
const to=(veda)=>({martandaThreadDignity:{policy:AD.UPANAYANA,role:'veda_lord',veda,source:'synthetic selected source'}})
cat='activity_dignity_thread'
for(const [veda,body] of Object.entries({rgveda:'jupiter',yajurveda:'venus',samaveda:'mars',atharvaveda:'mercury'}))for(let cell=0;cell<108;cell++)for(const h of [1,2,4,7,9,12]){
 const s=Math.floor(cell/9),l=(s-h+13)%12,c=ctx('upanayana',String(30*l+1)),longitude=str(add(F.mul(Q(cell),Q(10,3)),Q(1))),i=grahas.indexOf(body)
 put(c,body,longitude)
 const r=run(thread,c,to(veda)),expected=[1,4,5,7,9,10].includes(h)&&(own[i].includes(s)||exalt[i]===s||own[i].includes(cell%12))
 eq(r.raw_match,expected);eq(r.condition_trace.body,body);eq(r.condition_trace.branches[0].house,h)
}
const tc=ctx('upanayana','1');put(tc,'jupiter','1')
const b=(body)=>({martandaThreadDignity:{policy:AD.UPANAYANA,role:'benefic',body,source:'synthetic selected benefic'}})
put(tc,'mars','1');eq(run(thread,tc,b('mars')).raw_match,false)
put(tc,'jupiter','121');eq(run(thread,tc,b('jupiter')).status,'determined')
eq(run(thread,tc,{}).status,'unavailable')
fail(()=>run(thread,tc,to('unknown')))
fail(()=>run(thread,tc,{martandaThreadDignity:{...to('rgveda').martandaThreadDignity,body:'venus'}}))
eq(run(thread,{...tc,activity:{id:'travel'}},to('rgveda')).status,'unavailable')
const tb=ctx('upanayana','61');put(tb,'mercury','60','1/3600')
eq(run(thread,tb,to('atharvaveda')).status,'underdetermined')
cat='activity_dignity_travel'
const tr=(body,index)=>({martandaTravelDignity:{policy:AD.TRAVEL,body,source:'explicit selected natal scope',natal:{body,index,frame,convention:'equal_sidereal_12_v1',source:'independent synthetic birth sign'}}})
for(const body of ['sun','mars','saturn'])for(let natal=0;natal<12;natal++)for(let current=0;current<12;current++){
 const c=ctx('travel');put(c,body,30*current+1)
 const i=grahas.indexOf(body),qualified=own[i].includes(natal)||exalt[i]===natal||mat[i][grahas.indexOf(lords[natal])]==='F'
 const r=run(travel,c,tr(body,natal))
 eq(r.raw_match,current===0&&qualified)
 eq(r.condition_trace.natal_qualification.value,qualified)
 eq(r.condition_trace.current_lagna_occupancy.value,current===0)
}
const tc2=ctx('travel');put(tc2,'mars','1')
eq(run(travel,tc2,tr('mars',0)).raw_match,true);eq(run(travel,tc2,tr('mars',5)).raw_match,false)
const overlapDignity=run(travel,tc2,tr('mars',3));eq(overlapDignity.condition_trace.natal_dignity.debilitated,true);eq(overlapDignity.raw_match,true)
const bad=tr('mars',0);bad.martandaTravelDignity.natal.body='sun'
eq(run(travel,tc2,bad).status,'unavailable')
put(tc2,'mars','31');eq(run(travel,tc2,bad).raw_match,false)
put(tc2,'mars','30','1/3600');eq(run(travel,tc2,tr('mars',0)).status,'underdetermined')
fail(()=>run(travel,tc2,tr('rahu',0)))
eq(run(travel,tc2,{}).status,'unavailable')
cat='activity_jamitra'
const jo={martandaJamitra:{policy:AD.JAMITRA,source:'explicit selected classical whole-sign reconstruction'}}
const raw=ref=>'marriage_jamitra_'+ref+'_restriction',relief=ref=>'marriage_jamitra_'+ref+'_specific_relief',judgment=ref=>'marriage_jamitra_'+ref+'_parihara'
for(const ref of ['lagna','moon'])for(let s=0;s<12;s++)for(const body of grahas.filter(b=>b!==ref))for(let p=0;p<12;p++){
 const other=(s+1)%12,c=ctx('marriage',String(s*30+1),String(s*30+1))
 for(const b of grahas.filter(b=>b!==ref))put(c,b,String(other*30+1))
 put(c,body,30*p+1)
 const r=run(raw(ref),c,jo)
 eq(r.status,'determined');eq(r.raw_match,p===(s+6)%12)
}
const c=ctx();put(c,'mars','181')
const evalPair=(ref,c)=>m.evaluate(c,{fields:[raw(ref),relief(ref)],...jo})
const assessJ=(ref,c)=>N.evaluate(N.select(id,judgment(ref)),evalPair(ref,c)).results[judgment(ref)]
eq(run(raw('lagna'),c,jo).raw_match,true)
eq(run(relief('lagna'),c,jo).raw_match,false)
eq(assessJ('lagna',c).target_resolution.disposition,'not_relieved_by_listed_exception')
const solar=ctx();put(solar,'mars',181);put(solar,'sun',61)
let r=run(relief('lagna'),solar,jo)
eq(r.raw_match,true);eq(r.condition_trace.branches[0].solar_upachaya.value,true)
eq(assessJ('lagna',solar).target_resolution.disposition,'relieved_by_listed_exception')
const dignified=ctx();put(dignified,'mars',181);put(dignified,'jupiter','203/3')
r=run(relief('lagna'),dignified,jo)
eq(r.raw_match,true);eq(r.condition_trace.branches[0].dignity_full_aspect.value,true)
eq(r.condition_trace.branches[0].solar_upachaya.value,false)
const moonAspect=ctx();put(moonAspect,'mars',181);put(moonAspect,'jupiter',121)
r=run(relief('lagna'),moonAspect,jo)
eq(r.raw_match,true);eq(r.condition_trace.branches[0].benefic_full_moon_aspect.value,true)
const split=ctx('marriage','1','31');put(split,'mars',181);put(split,'sun',61)
eq(run(raw('lagna'),split,jo).raw_match,true);eq(run(raw('moon'),split,jo).raw_match,false)
eq(run(relief('moon'),split,jo).raw_match,false)
const missing=ctx();delete missing.planet_positions.mars
eq(run(raw('lagna'),missing,jo).status,'unavailable')
put(missing,'venus',181);eq(run(raw('lagna'),missing,jo).raw_match,true)
const uncertain=ctx();put(uncertain,'mars',180,'1/3600')
eq(run(raw('lagna'),uncertain,jo).status,'underdetermined')
eq(run(raw('lagna'),ctx(),{}).status,'unavailable')
const plan=N.planActivity(id,{id:'marriage'},{marriage_jamitra_view:'selected'})
eq(plan.named.ids,[judgment('lagna'),judgment('moon')])
const results={...evalPair('lagna',solar).results,...evalPair('moon',solar).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}
const summary=N.evaluateActivity(plan,{provider:id,results}).activity_assessment.resolution_summary
eq(summary.resolved_under_selected_opinions.includes(raw('lagna')),true)
eq(summary.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(summary.full_activity_suitability,'not_evaluated')
cat='activity_dignity_facade'
const req={day:'7',frame:'sidereal',longitudes:{lagna:'1',mars:'181',mercury:'31',jupiter:'31',venus:'31',saturn:'31',rahu:'31',ketu:'31'},diagnostics:true}
const rc={activity:{id:'marriage'},ruleIdentities:true}
const out=L.muhurta({...req,modules:[{id:'martanda',fields:[raw('lagna'),relief('lagna')],inputs:jo}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(out.ruleIdentitiesByProvider[id][raw('lagna')].value,true)
eq(M.manifest(id).outputs[thread].dependencies.includes('martandaThreadDignity'),true)
eq(M.manifest(id).outputs[travel].dependencies.includes('martandaTravelDignity'),true)
eq(M.manifest(id).outputs[relief('lagna')].dependencies.includes('martandaJamitra'),true)
for(const k of [thread,travel,raw('lagna'),relief('lagna'),raw('moon'),relief('moon')])eq(m.fields().includes(k),false)
}


{
const K=require('../runtime/muhurta-modules/martanda-kartari.cjs')
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const fixed=['sun','mars','saturn','rahu','ketu']
const raw=r=>'marriage_kartari_'+r+'_restriction',maha=r=>'marriage_mahakartari_'+r+'_match',relief=r=>'marriage_kartari_'+r+'_specific_relief',judgment=r=>'marriage_kartari_'+r+'_parihara'
const put=(c,b,lon,error='0')=>{if(['sun','moon'].includes(b)){c.longitudes[b]=String(lon);(c.angular_error_deg??={})[b]=error}else c.planet_positions[b]=pos(lon,error)}
const deg=s=>30*((s+12)%12)+1
const ctx=(r=0,ref='lagna')=>{
 const l=ref==='lagna'?r:(r+4)%12,m=ref==='moon'?r:(r+4)%12,c=mk(deg(l),deg(m),deg(l+2),deg(l+2),{elongation_deg:'150'})
 for(const b of bodies.filter(b=>b!=='moon'))put(c,b,deg(r+2))
 return c
}
const opts=(motions={},patch={})=>({martandaKartari:{policy:K.POLICY,source:'synthetic selected Kartari scope',relief_reference:'current_lagna',motion:{frame,axis:'model_day',day:'1',bodies:Object.fromEntries(Object.entries(motions).map(([b,v])=>[b,att(b,v)])),...patch}}})
const evaluate=(ref,c,o=opts())=>m.evaluate(c,{fields:[raw(ref),maha(ref),relief(ref)],...o})
const judge=(ref,c,o=opts())=>N.evaluate(N.select(id,judgment(ref)),evaluate(ref,c,o)).results[judgment(ref)]
cat='kartari_pairs'
for(const ref of ['lagna','moon'])for(let r=0;r<12;r++)for(const left of fixed)for(const right of fixed){
 if(left===right)continue
 const c=ctx(r,ref);put(c,left,deg(r-1));put(c,right,deg(r+1))
 const o=opts({[left]:'direct',[right]:'retrograde'})
 const t=run(raw(ref),c,o),h=run(maha(ref),c,o)
 eq(t.status,'determined');eq(t.raw_match,true)
 eq(t.condition_trace.branches[0].pairs.filter(p=>p.active.value===true).map(p=>[p.twelfth,p.second]),[[left,right]])
 eq(h.status,'determined');eq(h.raw_match,true)
 // The same body cannot occupy both sides.
 put(c,right,deg(r+2))
 eq(run(raw(ref),c,o).raw_match,false);eq(run(maha(ref),c,o).raw_match,false)
}
const isolated=ctx();put(isolated,'mars',deg(11));put(isolated,'saturn',deg(1))
for(const l of ['direct','retrograde','stationary',null])for(const r of ['direct','retrograde','stationary',null]){
 const motion={};if(l)motion.mars=l;if(r)motion.saturn=r
 const expected=l&&l!=='direct'||r&&r!=='retrograde'?false:l===null||r===null?null:true
 const v=run(maha('lagna'),isolated,opts(motion))
 eq(v.raw_match,expected);eq(v.status,expected===null?'unavailable':'determined')
}
for(const patch of [{day:'2'},{frame:'lahiri_sidereal'}]){const o=opts({mars:'direct',saturn:'retrograde'});Object.assign(o.martandaKartari.motion,patch);eq(run(maha('lagna'),isolated,o).status,'unavailable')}
const wrong=opts({mars:'direct',saturn:'retrograde'});wrong.martandaKartari.motion.bodies.mars.body='sun'
eq(run(maha('lagna'),isolated,wrong).status,'unavailable')
cat='kartari_relief'
eq(run(relief('lagna'),isolated,opts()).raw_match,false)
eq(judge('lagna',isolated).target_resolution.disposition,'not_relieved_by_listed_exception')
for(const [key,changes] of [
 ['jupiter_twelfth',{jupiter:11}],
 ['benefic_lagna',{venus:0}],
 ['moon_second',{moon:1}],
 ['benefic_second',{venus:1}],
 ['jupiter_venus_mercury_kendra_trikona',{jupiter:3,venus:4,mercury:9}]
]){
 const c=ctx();put(c,'mars',deg(11));put(c,'saturn',deg(1))
 for(const [b,s] of Object.entries(changes))put(c,b,deg(s))
 const v=run(relief('lagna'),c,opts())
 eq(v.condition_trace.branches[0].common_exceptions[key].value,true)
 eq(v.raw_match,true);eq(judge('lagna',c).target_resolution.disposition,'relieved_by_listed_exception')
 eq(judge('lagna',c).traditional_phala[0].value,'kartari_relief_under_listed_exception')
}
const incomplete=ctx();put(incomplete,'mars',deg(11));put(incomplete,'saturn',deg(1));put(incomplete,'jupiter',deg(3));put(incomplete,'venus',deg(4))
eq(run(relief('lagna'),incomplete,opts()).condition_trace.branches[0].common_exceptions.jupiter_venus_mercury_kendra_trikona.value,false)
// No pair of known classical adverse debilitation signs differs by 2.
const debil={sun:6,moon:7,mars:3,mercury:11,saturn:0}
for(const [a,l] of Object.entries(debil))for(const [b,r] of Object.entries(debil))if(a!==b)eq((r-l+12)%12===2,false)
// Node dignity stays unknown when material. A definite nondebilitated
// cause still establishes that pair's dignity exception false.
const node=ctx(4);put(node,'mars',deg(3));put(node,'rahu',deg(5))
eq(run(relief('lagna'),node,opts()).status,'unavailable')
put(node,'jupiter',deg(3));eq(run(relief('lagna'),node,opts()).raw_match,true)
const multi=ctx(4);put(multi,'mars',deg(3));put(multi,'rahu',deg(5));put(multi,'saturn',deg(5))
eq(run(relief('lagna'),multi,opts()).raw_match,false)
cat='kartari_guards'
// An uncertain body alone cannot fill both adjacent signs.
const only=ctx();put(only,'mars','0','30');eq(run(raw('lagna'),only,opts()).raw_match,false)
const missing=ctx();put(missing,'mars',deg(11));delete missing.planet_positions.saturn
eq(run(raw('lagna'),missing,opts()).status,'unavailable')
put(missing,'rahu',deg(1));eq(run(raw('lagna'),missing,opts()).raw_match,true)
const edge=ctx();put(edge,'mars',deg(11));put(edge,'saturn','30','1/3600')
eq(run(raw('lagna'),edge,opts()).status,'underdetermined')
const boundary=ctx();put(boundary,'mars',deg(11));put(boundary,'moon',deg(1));boundary.phase={elongation_deg:'90'}
eq(run(raw('lagna'),boundary,opts()).status,'unavailable')
eq(run(raw('lagna'),ctx(),{}).status,'unavailable')
eq(run(raw('lagna'),{...ctx(),activity:{id:'travel'}},opts()).status,'unavailable')
const split=ctx(0);put(split,'mars',deg(11));put(split,'saturn',deg(1))
eq(run(raw('lagna'),split,opts()).raw_match,true);eq(run(raw('moon'),split,opts()).raw_match,false)
put(split,'venus',deg(0))
eq(run(relief('lagna'),split,opts()).raw_match,true);eq(run(relief('moon'),split,opts()).raw_match,false)
const lunar=ctx(0,'moon');put(lunar,'mars',deg(11));put(lunar,'saturn',deg(1));put(lunar,'venus',deg(4))
eq(run(raw('moon'),lunar,opts()).raw_match,true);eq(run(raw('lagna'),lunar,opts()).raw_match,false)
eq(run(relief('moon'),lunar,opts()).raw_match,true)
cat='kartari_facade'
const plan=N.planActivity(id,{id:'marriage'},{marriage_kartari_view:'selected'})
eq(plan.named.ids,[judgment('lagna'),judgment('moon')])
const summary=N.evaluateActivity(plan,{provider:id,results:{...evaluate('lagna',split).results,...evaluate('moon',split).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}}).activity_assessment.resolution_summary
eq(summary.resolved_under_selected_opinions.includes(raw('lagna')),true)
eq(summary.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(summary.full_activity_suitability,'not_evaluated')
const req={day:'7',frame:'sidereal',longitudes:{lagna:'1',mars:'331',saturn:'31',venus:'1',mercury:'61',jupiter:'61',rahu:'61',ketu:'241'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const out=L.muhurta({...req,modules:[{id:'martanda',fields:[raw('lagna'),relief('lagna')],inputs:opts()}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(out.ruleIdentitiesByProvider[id][raw('lagna')].value,true)
eq(out.ruleIdentitiesByProvider[id][relief('lagna')].value,true)
eq(M.manifest(id).outputs[maha('lagna')].dependencies.includes('martandaKartari'),true)
for(const ref of ['lagna','moon'])for(const k of [raw(ref),maha(ref),relief(ref)])eq(m.fields().includes(k),false)
}


{
const P=require('../runtime/muhurta-modules/martanda-pancaka.cjs'),I=require('../runtime/martanda-intervals.cjs')
const category='martanda_pancaka_category',raw='martanda_pancaka_context_restriction',relief='martanda_pancaka_lagna_relief',judgment='martanda_pancaka_qualification'
const labels=['none','mrtyu','agni','none','raja','none','chora','none','roga']
const ctx=(t,s,activity='marriage',day='1')=>({...mk(30*s+1,1,61,91,{elongation_deg:String(12*t+1)}),day,activity:{id:activity}})
const evidence=(day,value,body)=>({frame,axis:'model_day',day,status:'determined',value,source:'synthetic independent evidence',...(body?{body}:{})})
const opts=(c,w=0,part='day',twilight=false,strength='weak')=>{
 const day=c.day,start=part==='night'?'1/4':'3/4',sunset=part==='night'?'3/4':'5/4',end=part==='night'?'5/4':'7/4'
 return {sunrise:{axis:'model_day',start,end,weekday:w,source:'synthetic sunrise'},
 martandaDayNight:{policy:I.DAY_NIGHT_POLICY,axis:'model_day',start,sunset,end,start_error_days:'0',sunset_error_days:'0',end_error_days:'0',eventsComplete:true,source:'synthetic exact cycle'},
 martandaPancaka:{policy:P.POLICY,source:'synthetic selected Pancaka interpretation',twilight:evidence(day,twilight?'twilight':'not_twilight'),lagna_strength:evidence(day,strength,'lagna')}}
}
const pair=(c,o)=>m.evaluate(c,{fields:[category,raw,relief],...o})
const judge=(c,o)=>N.evaluate(N.select(id,judgment),pair(c,o)).results[judgment]
cat='martanda_pancaka_arithmetic'
for(let t=0;t<30;t++)for(let s=0;s<12;s++){
 const c=ctx(t,s),v=run(category,c,opts(c)),r=(t+s+1)%9
 eq(v.status,'determined');eq(v.value,labels[r]);eq(v.possible_remainders,[r])
 eq(v.branches,[{completed_tithis:t,lagna_ordinal:s+1,remainder:r,category:labels[r]}])
}
eq(run(category,ctx(14,7),opts(ctx(14,7))).value,'raja')
eq(run(category,ctx(0,0),opts(ctx(0,0))).value,'mrtyu')
eq(run(category,ctx(15,0),opts(ctx(15,0))).value,'none')
fail(()=>P.category(30,0));fail(()=>P.category(0,12))
cat='martanda_pancaka_context'
const contexts={roga:{w:[0],a:['upanayana'],part:'night'},agni:{w:[2],a:['house_building','pillar_raising','house_entry'],part:'day'},raja:{w:[6,1],a:['service'],part:'day'},chora:{w:[4,2],a:['travel']},mrtyu:{w:[5,3],a:['marriage'],twilight:true}}
const acts=['marriage','upanayana','house_building','pillar_raising','house_entry','service','travel','naming']
for(let r=0;r<9;r++)for(let w=0;w<7;w++)for(const a of acts)for(const part of ['day','night'])for(const tw of [false,true]){
 const c=ctx((r+8)%9,0,a),o=opts(c,w,part,tw),k=labels[r],d=contexts[k]
 const expected=!!d&&(d.w.includes(w)||d.a.includes(a)||d.part===part||d.twilight===true&&tw)
 const v=run(raw,c,o),v2=run(relief,c,o)
 eq(v.status,'determined');eq(v.raw_match,expected);eq(v2.raw_match,false)
 const j=judge(c,o)
 eq(j.target_resolution.disposition,expected?'not_relieved_by_listed_exception':'target_absent')
 eq(j.traditional_phala.map(x=>x.value),expected?[k]:[])
}
cat='martanda_pancaka_uncertainty'
const c=ctx(0,0,'marriage'),weak=opts(c,0,'day',false,'weak'),strong=opts(c,0,'day',false,'not_weak')
eq(run(raw,c,weak).raw_match,true);eq(run(relief,c,strong).raw_match,true)
eq(judge(c,strong).target_resolution.disposition,'relieved_by_listed_exception')
const noStrength=opts(c);delete noStrength.martandaPancaka.lagna_strength
eq(run(raw,c,noStrength).raw_match,true);eq(run(relief,c,noStrength).status,'unavailable')
eq(judge(c,noStrength).traditional_phala,[])
for(const patch of [{body:'jupiter'},{day:'2'},{frame:'lahiri_sidereal'},{axis:'julian_date_ut'},{source:''},{status:'underdetermined'}]){
 const o=opts(c);Object.assign(o.martandaPancaka.lagna_strength,patch)
 eq(run(relief,c,o).status,'unavailable')
}
const absent=ctx(2,0),minimal={martandaPancaka:{policy:P.POLICY,source:'synthetic'}}
eq(run(raw,absent,minimal).raw_match,false);eq(run(relief,absent,minimal).raw_match,false)
eq(run(raw,c,minimal).raw_match,true)
const fire=ctx(1,0,'naming'),fo=opts(fire,0,'night',false)
eq(run(raw,fire,fo).raw_match,false)
delete fo.martandaDayNight
eq(run(raw,fire,fo).status,'unavailable')
fo.sunrise.weekday=2;eq(run(raw,fire,fo).raw_match,true)
const dusk=ctx(0,0,'naming'),do_=opts(dusk,0,'day',false)
eq(run(raw,dusk,do_).raw_match,false);delete do_.martandaPancaka.twilight
eq(run(raw,dusk,do_).status,'unavailable')
do_.sunrise.weekday=5;eq(run(raw,dusk,do_).raw_match,true)
const t=ctx(0,0);t.phase={elongation_deg:'12',elongation_error_deg:'1/3600'}
const o=opts(t,0,'night',false)
eq(run(category,t,o).possible,['agni','mrtyu']);eq(run(category,t,o).status,'underdetermined')
eq(run(raw,t,o).status,'underdetermined')
o.sunrise.weekday=2;eq(run(raw,t,o).raw_match,true)
eq(judge(t,o).status,'underdetermined') // category-specific Phala cannot be chosen
o.martandaPancaka.lagna_strength.value='not_weak';eq(judge(t,o).target_resolution.disposition,'relieved_by_listed_exception')
const l=ctx(0,0);l.planet_positions.lagna=pos('30','1/3600')
eq(run(category,l,opts(l)).possible,['agni','mrtyu'])
const cycle=ctx(29,0);cycle.phase={elongation_deg:'0',elongation_error_deg:'1/3600'}
eq(run(category,cycle,opts(cycle)).possible,['agni','mrtyu'])
eq(run(category,c,{}).status,'unavailable')
eq(run(category,{...c,frame:'tropical'},weak).status,'unavailable')
cat='martanda_pancaka_facade'
for(const act of ['marriage','upanayana','travel','house_building','vedic_study']){
 const plan=N.planActivity(id,{id:act},{martanda_pancaka_view:'selected'})
 eq(plan.named.ids,[judgment]);eq(plan.plan.roles.classification.includes(category),true)
 eq(plan.plan.roles.restriction.includes(raw),true);eq(plan.plan.roles.waiver_candidate.includes(relief),true)
}
const plan=N.planActivity(id,{id:'marriage'},{martanda_pancaka_view:'selected'})
const summary=N.evaluateActivity(plan,{provider:id,results:{...pair(c,strong).results,marriage_moon_house_core_exclusion:{status:'determined',raw_match:true}}}).activity_assessment.resolution_summary
eq(summary.resolved_under_selected_opinions,[raw]);eq(summary.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
eq(summary.full_activity_suitability,'not_evaluated')
const day='7',plain=L.chart({day}),mt=plain.layers.phase?.tithi_30??null
const req={day,frame:'sidereal',longitudes:{lagna:'1'},diagnostics:true},rc={activity:{id:'marriage'},ruleIdentities:true}
const facadeOpts={martandaPancaka:{policy:P.POLICY,source:'synthetic facade'}}
const out=L.muhurta({...req,modules:[{id:'martanda',fields:[category],inputs:facadeOpts}],ruleContext:rc})
eq(out.layers,L.chart(req).layers);eq(out.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
const rr=out.rulesByProvider[id].results[category]
eq(rr.status,'determined');eq(out.ruleIdentitiesByProvider[id][category].value,rr.value)
eq(M.manifest(id).outputs[category].type,'categorical_classification')
eq(M.manifest(id).outputs[relief].dependencies.includes('martandaPancaka'),true)
for(const k of [category,raw,relief])eq(m.fields().includes(k),false)
}

console.log('PASS '+count+' Moon Parihara and selected benefic assertions '+JSON.stringify(counts))
