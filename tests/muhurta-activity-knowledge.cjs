'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),S=require('../runtime/muhurta-shastra.cjs'),L=require('../runtime/lagadha.cjs'),R=require('../runtime/rules.cjs')
const dip='muhurta-dipaka',mart='muhurta-martanda',mala='muhurta-mala',pad='muhurta-padavi-purushottama',kal='muhurta-kalpadruma'
let count=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const bool=v=>v===null?{status:'unavailable'}:v==='mixed'?{status:'underdetermined'}:{status:'determined',raw_match:v}
const frame='conventional_equal_sidereal'
cat='activity_inventory'
let distinctFields=new Set(),plans=0
for(const id of [dip,mart,mala,pad,kal]){
 const cat=N.activityManifest(id).catalogue,p=M.profiles[id],manifest=M.manifest(id)
 for(const [act,def] of Object.entries({...cat.activities,...(cat.general?{marriage:cat.general}:{})})){
  plans++
  const plan=N.planActivity(id,{id:act}),roles=Object.values(def.roles).flat()
  eq(plan.provider,id);eq(plan.activity.id,act);eq(Object.isFrozen(plan),true)
  eq(new Set(plan.fields).size,plan.fields.length)
  for(const f of roles){eq(plan.fields.includes(f),true);eq(manifest.outputs[f].availability,'implemented_subset');distinctFields.add(id+'.'+f)}
  for(const [k,v] of Object.entries(p.fields).filter(([,d])=>d.activity===act))eq(plan.fields.includes(k),true)
  const raw=M.create(id).evaluate({activity:{id:act}},{fields:plan.fields})
  const r=N.evaluateActivity(plan,raw).activity_assessment
  eq(r.indications.map(x=>x.field),roles)
  eq(r.full_activity_suitability,'not_evaluated');eq(r.empirical_prediction_status,'not_established')
  eq(r.unresolved_source_conditions.length>0,true)
 }
}
eq(plans,55)
eq(N.planActivity(dip,{id:'marriage'}).fields.includes('pancaka_category'),true)
eq(N.planActivity(dip,{id:'marriage'}).fields.includes('boat_travel_nakshatra_match'),false)
eq(N.planActivity(dip,{id:'travel'}).fields.includes('marriage_rikta_exclusion'),false)
eq(N.planActivity(mart,{id:'marriage'}).fields.includes('gochara_sun_raw_match'),false)
eq(N.planActivity(mart,{id:'vedic_study'}).fields.includes('vedic_study_magha_tithi_core_exclusion'),true)
eq(N.planActivity(mart,{id:'ear_piercing'}).fields,[]) // source scopes not silently aliased
eq(N.planActivity('muhurta-darpana',{id:'marriage'}).fields,[])
for(const id of ['muhurta-padavi-subrahmanya','muhurta-padavi-eap1320','muhurta-padavi-eap908','muhurta-darpana']){
 const x=N.planActivity(id,{id:'marriage'}),r=N.evaluateActivity(x,{provider:id,results:{}}).activity_assessment
 eq(r.status,'unavailable');eq(r.reason,'no_registered_activity_plan');eq(r.indications,[])
}
fail(()=>N.planActivity(dip))
fail(()=>N.planActivity(dip,{id:'Marriage'}))
fail(()=>N.planActivity(dip,{id:'marriage'},{region:'huna',region_source:'synthetic'}))
fail(()=>N.evaluateActivity(N.planActivity(mart,{id:'marriage'}),{provider:dip,results:{}}))
cat='role_and_conflict'
const mplan=N.planActivity(mart,{id:'marriage'})
const raw={provider:mart,results:{marriage_nakshatra_match:bool(true),marriage_moon_house_core_exclusion:bool(true),marriage_mercury_waiver_house_match:bool(true),marriage_venus_waiver_house_match:bool('mixed')}}
let a=N.evaluateActivity(mplan,raw).activity_assessment
const at=k=>a.indications.find(x=>x.field===k)
eq(a.status,'partial')
eq(at('marriage_nakshatra_match').role,'support');eq(at('marriage_nakshatra_match').state,'matched')
eq(at('marriage_moon_house_core_exclusion').state,'matched');eq(at('marriage_moon_house_core_exclusion').role,'restriction')
eq(at('marriage_mercury_waiver_house_match').role,'waiver_candidate');eq(at('marriage_mercury_waiver_house_match').state,'matched')
eq(at('marriage_venus_waiver_house_match').state,'underdetermined')
eq(at('marriage_mars_house_core_exclusion').state,'unavailable')
eq(a.judgment_relations,[]);eq(a.full_activity_suitability,'not_evaluated')
eq(raw.results.marriage_moon_house_core_exclusion.raw_match,true)
const allFalse=Object.fromEntries(mplan.fields.map(k=>[k,k==='martanda_pancaka_category'?{status:'determined',value:'none'}:k==='marriage_geometric_hora_lord'?{status:'determined',value:'sun'}:bool(false)]))
a=N.evaluateActivity(mplan,{provider:mart,results:allFalse}).activity_assessment
eq(a.status,'evaluated_subset');eq(a.full_activity_suitability,'not_evaluated')
eq(a.indications.filter(x=>x.role!=='classification').every(x=>x.state==='not_matched'),true)
 eq(a.indications.filter(x=>x.role==='classification').map(x=>x.field),['marriage_mahakartari_lagna_match','marriage_mahakartari_moon_match','martanda_pancaka_category','marriage_geometric_hora_lord','marriage_godhuli_window_match'])
 eq(a.indications.filter(x=>x.role==='classification').every(x=>x.state==='classified'&&(x.field==='martanda_pancaka_category'?x.result.value==='none':x.field==='marriage_geometric_hora_lord'?x.result.value==='sun':x.result.raw_match===false)),true)
const ka=N.planActivity(kal,{id:'door_installation'})
const kr=N.evaluateActivity(ka,{provider:kal,results:{quoted_door_cakra_sector:{status:'determined',value:'head'}}}).activity_assessment
eq(kr.indications[0].role,'classification');eq(kr.indications[0].state,'classified');eq(kr.indications[0].result.value,'head')
eq(kr.full_activity_suitability,'not_evaluated')
cat='printed_alternate'
const opinion='krakaca_lunar_strength_view',good={lunar_bala:'strong',lunar_bala_source:'synthetic independent strength assessment',performer_gochara:'favorable',performer_gochara_source:'synthetic performer transit assessment'}
function view(k,input){return N.evaluate(N.select(mala,opinion,input),{provider:mala,results:{krakacha_tithi_match:bool(k)}}).results[opinion]}
for(const strength of ['strong','not_strong'])for(const transit of ['favorable','not_favorable'])for(const active of [true,false]){
 const r=view(active,{...good,lunar_bala:strength,performer_gochara:transit})
 eq(r.status,'determined')
 eq(r.value,active?(strength==='strong'&&transit==='favorable'?'not_censured_under_selected_opinion':'waiver_not_established'):'no_listed_krakaca')
 eq(r.empirical_prediction_status,'not_established');eq(r.full_activity_suitability,'not_evaluated');eq(r.traditional_phala,[])
}
eq(view(true,{}).status,'unavailable')
eq(view(true,{lunar_bala:'strong',lunar_bala_source:'fixture'}).status,'unavailable')
eq(view(true,{lunar_bala:'not_strong',lunar_bala_source:'fixture'}).value,'waiver_not_established')
eq(view(false,{}).value,'no_listed_krakaca')
eq(view(null,good).status,'unavailable');eq(view('mixed',good).status,'underdetermined')
eq(view(true,good).source_references[0].pdf_pages,[69,70])
fail(()=>N.select(mala,opinion,{lunar_bala:'strong'}))
fail(()=>N.select(mala,opinion,{performer_gochara_source:'fixture'}))
fail(()=>N.select(mala,opinion,{...good,lunar_bala:'unknown'}))
fail(()=>N.select(mala,opinion,{...good,performer_gochara:'favorable',performer_gochara_source:' '}))
const reg={region:'huna',region_source:'synthetic historical convention'}
const defaultM=N.planActivity(mala,{id:'marriage'},reg)
eq(defaultM.named.ids,['yoga_precedence','pushkara_phala','lunar_age_primary_view'])
const opted=N.planActivity(mala,{id:'marriage'},{...reg,...good})
eq(opted.named.ids,['yoga_precedence','pushkara_phala','lunar_age_primary_view',opinion])
const rawM={provider:mala,results:{krakacha_tithi_match:bool(true),sarvartha_siddhi_weekday_star:bool(false),tripushkara_match:bool(false),dvipushkara_match:bool(false)}}
const synthesis=N.evaluateActivity(opted,rawM)
eq(synthesis.results.yoga_precedence.value,'adverse_indication')
eq(synthesis.results[opinion].value,'not_censured_under_selected_opinion')
eq(synthesis.activity_assessment.indications.find(x=>x.field==='krakacha_tithi_match').state,'matched')
eq(synthesis.activity_assessment.judgment_relations.length,4)
eq(synthesis.activity_assessment.full_activity_suitability,'not_evaluated')
cat='same_snapshot'
const b={day:'915/62',diagnostics:true}
const ctx={activity:{id:'marriage'},ruleIdentities:true,sunrise:{start:'14',end:'15',weekday:0,source:'synthetic'}}
const modules=[{id:'dipaka',judgments:'activity'},{id:'martanda',judgments:'activity',fields:['nakshatra_nature']},{id:'mala',judgments:'activity',judgmentInputs:reg},{id:'padavi',witness:'purushottama',judgments:'activity'},{id:'darpana',judgments:'activity'}]
const plain=L.chart(b),r=L.muhurta({...b,modules,ruleContext:ctx})
eq(r.layers,plain.layers);eq(r.panchanga,plain.panchanga)
eq(r.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(Object.keys(r.nirnayaByProvider),[dip,mart,mala,pad,'muhurta-darpana'])
for(const [id,judgment] of Object.entries(r.nirnayaByProvider)){
 eq(judgment.astronomy_snapshot_identity,r.ruleIdentity)
 eq(judgment.activity_assessment.activity.id,'marriage')
 eq(judgment.activity_assessment.full_activity_suitability,'not_evaluated')
 const selected=N.planActivity(id,ctx.activity,id===mala?reg:{})
 eq(Object.keys(r.rulesByProvider[id].results),id===mart?['nakshatra_nature',...selected.fields]:selected.fields)
 for(const x of judgment.activity_assessment.indications)eq(x.result,r.rulesByProvider[id].results[x.field])
}
eq(r.nirnayaByProvider['muhurta-darpana'].activity_assessment.status,'unavailable')
eq(r.rulesByProvider['muhurta-darpana'].results,{})
eq(r.nirnayaByProvider[dip].results.pancaka_activity.status,'unavailable')
eq(r.nirnayaByProvider[mart].activity_assessment.indications.some(x=>x.field==='nakshatra_nature'),false)
const legacy=L.muhurta({...b,modules:[{id:'mala',fields:['solar_dagdha']}]})
eq(legacy.nirnayaByProvider,undefined)
const empty=L.muhurta({...b,modules:[]});eq(empty.diagnostics.vm_steps,plain.diagnostics.vm_steps)
fail(()=>L.muhurta({...b,modules:[{id:'mala',judgments:'activity'}]}))
fail(()=>L.muhurta({...b,modules:[{id:'mala',judgments:'activity',fields:['unknown']}],ruleContext:ctx}))
eq(S.activityManifest('darpana').catalogue,{})
eq(Object.keys(S.activityManifest('dipaka').catalogue.activities).length,25)

cat='target_opinions'
const krak='krakacha_tithi_match',siddhi='sarvartha_siddhi_weekday_star',cited='krakaca_cintamani_141_relief_view'
const resolve=(provider,inputs,results,activity='marriage')=>N.evaluateActivity(N.planActivity(provider,{id:activity},inputs),{provider,results}).activity_assessment
const summary=(inputs,results)=>resolve(mala,inputs,results).resolution_summary
const targetOf=(s,field=krak)=>s.restriction_outcomes.find(x=>x.field===field)
const dispositions={relief:'relieved_by_listed_exception',negative:'not_relieved_by_listed_exception',adverse:'adverse_indication_under_selected_opinion',regional:'not_applicable_under_selected_region',precedence:'superseded_under_selected_precedence'}
const setVal=(value)=>({status:'determined',value})
const mk=(k,si)=>({[krak]:bool(k),[siddhi]:bool(si),tripushkara_match:bool(false),dvipushkara_match:bool(false)})
const favorableStrength={...good}
const weakStrength={...good,lunar_bala:'not_strong'}
for(const region of ['huna','vanga','khasha','other',null])for(const k of [true,false,null,'mixed'])for(const si of [true,false,null,'mixed']){
 const ctx=region===null?{}:{region,region_source:'synthetic source scope'}
 const rr=resolve(mala,ctx,mk(k,si)),z=rr.resolution_summary,x=targetOf(z),op=x.selected_opinions[0]
 eq(x.raw_state,k===true?'matched':k===false?'not_matched':k==='mixed'?'underdetermined':'unavailable')
 eq(x.unselected_opinions.includes(cited),true)
 if(k===false){eq(x.state,'target_absent');eq(z.absent_targets.includes(krak),true)}
 else if(k!==true){eq(x.state,'raw_unresolved');eq(z.unresolved_restrictions.includes(krak),true)}
 else if(region===null||si===null||si==='mixed'){eq(x.state,'resolution_unresolved');eq(op.disposition,null)}
 else if(region==='other'){eq(x.state,'resolved_under_selected_opinions');eq(op.disposition,dispositions.regional)}
 else if(si===true){eq(x.state,'resolved_under_selected_opinions');eq(op.disposition,dispositions.precedence)}
 else{eq(x.state,'not_relieved_under_selected_opinions');eq(op.disposition,dispositions.adverse)}
 eq(z.full_activity_suitability,'not_evaluated')
 eq(rr.indications.find(i=>i.field===krak).result,mk(k,si)[krak])
}
// The named opinions are not a voting system. Positive, negative and
// unresolved cases retain distinct scope and evidence.
for(const k of [true,false])for(const si of [true,false])for(const strength of [favorableStrength,weakStrength,{lunar_bala:'strong',lunar_bala_source:'fixture'}]){
 const r=summary({...reg,...strength},mk(k,si)),x=targetOf(r)
 const expected=!k?'target_absent':strength.performer_gochara===undefined?'partial_selected_resolution':si===(strength.lunar_bala==='strong')?(si?'resolved_under_selected_opinions':'not_relieved_under_selected_opinions'):'mixed_selected_opinions'
 eq(x.state,expected)
 eq(x.selected_opinions.length,2)
 eq(x.selected_opinions[1].judgment,opinion)
 eq(x.selected_opinions[1].status,k&&strength.performer_gochara===undefined?'unavailable':'determined')
 eq(r.resolved_under_selected_opinions.includes(krak),expected==='resolved_under_selected_opinions')
 eq(r.unresolved_restrictions.includes(krak),['partial_selected_resolution','mixed_selected_opinions'].includes(expected))
}
const both={...reg,...good,lagna_shuddhi:'established',lagna_shuddhi_source:'synthetic',prahara_view:'selected',journey_battle_view:'selected',cintamani_cited_relief_view:'selected'}
const mbase={...mk(true,true),daylight_prahara_state:setVal('after_midday'),undertaking_scope_244:setVal('other'),cintamani_141_cited_moon_condition:bool(true),solar_dagdha:bool(true)}
const multiOpinion=summary(both,mbase),mx=targetOf(multiOpinion)
eq(mx.selected_opinions.length,6);eq(mx.unselected_opinions,[])
eq(mx.state,'resolved_under_selected_opinions')
eq(mx.positive_dispositions,[dispositions.precedence,dispositions.relief])
eq(multiOpinion.remaining_listed_restrictions.includes('solar_dagdha'),true)
eq(multiOpinion.traditional_phala.length,1)
eq(multiOpinion.traditional_phala[0].judgment,cited)
eq(multiOpinion.traditional_phala[0].target_field,krak)
eq(multiOpinion.traditional_phala[0].target_resolution_state,'resolved_under_selected_opinions')
const noRef=summary({...reg,cintamani_reference_view:'selected'},mbase)
eq(targetOf(noRef).selected_opinions.length,1)
eq(noRef.traditional_phala.length,0)
const onlyTuesday=summary({...reg,undertaking_necessity:'established',undertaking_necessity_source:'synthetic'},{...mk(true,false),necessary_tuesday_raw:bool(true),daylight_prahara_state:setVal('after_midday')})
eq(targetOf(onlyTuesday).state,'not_relieved_under_selected_opinions')
eq(targetOf(onlyTuesday).selected_opinions.length,1)
// Regional nonapplication and actual relief are not conflated.
const outside=targetOf(summary({region:'other',region_source:'fixture',...good},mk(true,false)))
eq(outside.positive_dispositions,[dispositions.regional,dispositions.relief])
eq(outside.state,'resolved_under_selected_opinions')
const mixed=summary({...both},{...mbase,[siddhi]:bool(false),undertaking_scope_244:setVal('journey')})
eq(targetOf(mixed).state,'mixed_selected_opinions')
eq(mixed.traditional_phala[0].target_resolution_state,'mixed_selected_opinions')
eq(mixed.resolved_under_selected_opinions.includes(krak),false)
eq(mixed.unresolved_restrictions.includes(krak),true)
eq(mixed.restriction_status,'mixed_or_unresolved_selected_subset')
const noPlan=resolve('muhurta-darpana',{},{});eq(noPlan.resolution_summary,null)
cat='activity_resolution_scope'
const defs=N.manifest(mart).judgments
const ids=['marriage_venus_sixth_parihara','marriage_mars_eighth_parihara','marriage_moon_sixth_parihara','marriage_moon_twelfth_parihara']
const mp=N.planActivity(mart,{id:'marriage'},{marriage_25_view:'selected'})
const allAbsent=Object.fromEntries(mp.fields.map(k=>[k,bool(false)]))
const assess=results=>resolve(mart,{marriage_25_view:'selected'},results).resolution_summary
// Every combination of target and relief truth state for all four
// target-specific marriage opinions, keeping the old whole-sign core.
for(const id of ids)for(const raw of [true,false,null,'mixed'])for(const waiver of [true,false,null,'mixed']){
 const d=defs[id],t=d.target_field,w=d.required.find(k=>k!==t),r={...allAbsent,[t]:bool(raw),[w]:bool(waiver),marriage_moon_house_core_exclusion:bool(true)}
 const z=assess(r),x=targetOf(z,t)
 const state=raw===false?'target_absent':raw!==true?'raw_unresolved':waiver===true?'resolved_under_selected_opinions':waiver===false?'not_relieved_under_selected_opinions':'resolution_unresolved'
 eq(x.state,state)
 eq(z.remaining_listed_restrictions.includes('marriage_moon_house_core_exclusion'),true)
 eq(z.resolved_under_selected_opinions.includes(t),state==='resolved_under_selected_opinions')
 eq(z.absent_targets.includes(t),state==='target_absent')
 eq(z.unresolved_restrictions.includes(t),['raw_unresolved','resolution_unresolved'].includes(state))
 eq(z.full_activity_suitability,'not_evaluated')
 eq(z.traditional_phala.filter(y=>y.target_field===t).length,raw===true&&typeof waiver==='boolean'?1:0)
 eq(r[t],bool(raw))
}
const vtarget=defs[ids[0]].target_field,vrelief=defs[ids[0]].required.find(k=>k!==vtarget)
const rOnly={...allAbsent,[vtarget]:bool(true),[vrelief]:bool(true)}
const full=assess(rOnly)
eq(full.restriction_status,'no_remaining_restrictions_under_selected_opinions')
eq(full.resolved_under_selected_opinions,[vtarget]);eq(full.remaining_listed_restrictions,[])
eq(full.unresolved_restrictions,[]);eq(full.full_activity_suitability,'not_evaluated')
eq(full.unresolved_source_conditions.length>0,true)
const unselected=resolve(mart,{},rOnly).resolution_summary
eq(targetOf(unselected,vtarget).state,'matched_without_selected_resolution')
eq(targetOf(unselected,vtarget).unselected_opinions,[ids[0]])
eq(unselected.restriction_status,'listed_restrictions_remain')
eq(unselected.matched_waiver_candidates.includes(vrelief),true)
eq(unselected.traditional_phala,[])
const independent=resolve(mala,reg,{...mk(false,false),tripushkara_match:bool(true),dvipushkara_match:bool(false)}).resolution_summary
eq(independent.traditional_phala[0].judgment,'pushkara_phala');eq(independent.traditional_phala[0].target_field,null)
eq(independent.traditional_phala[0].indications[0].factor,3)
eq(resolve(kal,{}, {quoted_door_cakra_sector:setVal('head')},'door_installation').resolution_summary.restriction_status,'no_registered_restrictions')
cat='resolution_facade'
for(const id of [dip,mart,mala,pad]){
 const ar=r.nirnayaByProvider[id].activity_assessment,z=ar.resolution_summary
 eq(z.restriction_outcomes.map(x=>x.field),ar.indications.filter(x=>x.role==='restriction').map(x=>x.field))
 eq(z.full_activity_suitability,'not_evaluated')
 eq(z.empirical_prediction_status,'not_established')
 eq(z.unresolved_source_conditions,ar.unresolved_source_conditions)
}
eq(r.nirnayaByProvider['muhurta-darpana'].activity_assessment.resolution_summary,null)

console.log('PASS '+count+' integrated activity knowledge assertions '+JSON.stringify(counts)+'; '+plans+' plans; '+distinctFields.size+' distinct role fields')
