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
eq(plans,46)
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
const allFalse=Object.fromEntries(mplan.fields.map(k=>[k,bool(false)]))
a=N.evaluateActivity(mplan,{provider:mart,results:allFalse}).activity_assessment
eq(a.status,'evaluated_subset');eq(a.full_activity_suitability,'not_evaluated')
eq(a.indications.every(x=>x.state==='not_matched'),true)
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
console.log('PASS '+count+' integrated activity knowledge assertions '+JSON.stringify(counts)+'; '+plans+' plans; '+distinctFields.size+' distinct role fields')
