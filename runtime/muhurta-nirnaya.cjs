'use strict'
// Provider-local declarative interpretation of results already evaluated on
// the request's shared snapshot. No astronomy or new SVM opcodes.
const registry=Object.freeze({
 'muhurta-mala':()=>require('./muhurta-judgments/muhurta-mala.json'),
 'muhurta-martanda':()=>require('./muhurta-judgments/muhurta-martanda.json'),
 'muhurta-dipaka':()=>require('./muhurta-judgments/muhurta-dipaka.json'),
 'muhurta-padavi-purushottama':()=>require('./muhurta-judgments/muhurta-padavi-purushottama.json')
})
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x}
function definitions(provider){return Object.hasOwn(registry,provider)?registry[provider]():{}}
function list(provider){return Object.keys(definitions(provider))}
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
function select(provider,requested,inputs={}){
 const defs=definitions(provider),ids=requested==='all'?Object.keys(defs):typeof requested==='string'?[requested]:requested
 if(!Array.isArray(ids)||!ids.length||ids.some(k=>typeof k!=='string'||!Object.hasOwn(defs,k))||new Set(ids).size!==ids.length)throw Error('unknown, empty or repeated Nirnaya judgment')
 const allowed=new Set(ids.flatMap(k=>defs[k].context))
 if(!object(inputs)||Object.keys(inputs).some(k=>!allowed.has(k)))throw Error('unsupported Nirnaya context')
 if(inputs.region!==undefined&&(!['huna','vanga','khasha','other'].includes(inputs.region)||typeof inputs.region_source!=='string'||!inputs.region_source.trim()))throw Error('explicit traditional region and source required')
 if(inputs.region===undefined&&inputs.region_source!==undefined)throw Error('region evidence without region')
 if(inputs.shunya_region!==undefined&&(!['madhyadesha','outside_madhyadesha'].includes(inputs.shunya_region)||typeof inputs.shunya_region_source!=='string'||!inputs.shunya_region_source.trim()))throw Error('explicit Shunya region and source required')
 if(inputs.shunya_region===undefined&&inputs.shunya_region_source!==undefined)throw Error('Shunya region evidence without region')
 for(const [key,values] of [['lunar_bala',['strong','not_strong']],['performer_gochara',['favorable','not_favorable']],['lagna_shuddhi',['established','not_established']],['undertaking_necessity',['established','not_established']],...['mercury','venus','jupiter'].map(body=>[body+'_bala',['strong','not_strong']])]){
  const src=key+'_source'
  if(inputs[key]!==undefined&&(!values.includes(inputs[key])||typeof inputs[src]!=='string'||!inputs[src].trim()))throw Error('explicit '+key+' and provenance required')
  if(inputs[key]===undefined&&inputs[src]!==undefined)throw Error('evidence without '+key)
 }
 for(const key of ['prahara_view','journey_battle_view','marriage_25_view','marriage_benefic_eighth_view','marriage_associated_moon_view','marriage_mahapata_view','marriage_visha_view','marriage_jupiter_dignity_view','marriage_jamitra_view','marriage_kartari_view','martanda_pancaka_view','marriage_natal_eighth_view','marriage_shuddhi32_view','mala_randhra_elapsed_view','mala_bhadra_day_night_view','mala_bhadra_midday_view','mala_bhadra_realm_view','mala_bhadra_tail_view','mala_study_star_view','mala_study_sunday_view','mala_jewellery_tripushkara_view','cintamani_reference_view','cintamani_cited_relief_view'])if(inputs[key]!==undefined&&inputs[key]!=='selected')throw Error('explicit selected alternate opinion required')
 return freeze({provider,ids:ids.slice(),inputs:{...inputs},fields:[...new Set(ids.flatMap(k=>defs[k].required))]})
}
// An established exception, precedence and nonapplication are distinct.
// None is a universal cancellation of the target or another raw predicate.
const TARGET_DISPOSITIONS=['target_absent','relieved_by_listed_exception','not_relieved_by_listed_exception','superseded_under_selected_precedence','not_applicable_under_selected_region','adverse_indication_under_selected_opinion']
const POSITIVE_DISPOSITIONS=['relieved_by_listed_exception','superseded_under_selected_precedence','not_applicable_under_selected_region']
const NEGATIVE_DISPOSITIONS=['not_relieved_by_listed_exception','adverse_indication_under_selected_opinion']
const truth=(v,reason=null)=>({v,reason})
function condition(e,raw,inputs,required,contexts){
 if(!object(e))throw Error('invalid Nirnaya expression')
 if(e.all||e.any){
  const a=e.all??e.any
  if(!Array.isArray(a)||!a.length)throw Error('empty Nirnaya expression')
  const v=a.map(x=>condition(x,raw,inputs,required,contexts))
  if(e.all&&v.some(x=>x.v===false))return truth(false)
  if(e.any&&v.some(x=>x.v===true))return truth(true)
  const u=v.filter(x=>x.v===null)
  return u.length?truth(null,u.some(x=>x.reason==='unavailable')?'unavailable':'underdetermined'):truth(!!e.all)
 }
 if(e.not){const v=condition(e.not,raw,inputs,required,contexts);return truth(v.v===null?null:!v.v,v.reason)}
 if(e.field){
  if(!required.includes(e.field))throw Error('undeclared judgment dependency')
  const x=raw[e.field]
  if(!x||x.status==='unavailable')return truth(null,'unavailable')
  if(x.status==='underdetermined')return truth(null,'underdetermined')
  const property=e.property??'raw_match'
  if(!['raw_match','value'].includes(property))throw Error('unsupported judgment result property')
  const value=x[property]
  if(x.status!=='determined'||(property==='raw_match'?typeof value!=='boolean':!['string','number','boolean'].includes(typeof value)))return truth(null,'unavailable')
  return truth(value===e.equals)
 }
 if(e.context){
  if(!contexts.includes(e.context))throw Error('undeclared judgment context')
  return Object.hasOwn(inputs,e.context)?truth(inputs[e.context]===e.equals):truth(null,'unavailable')
 }
 throw Error('unsupported judgment expression')
}
function evaluate(selection,providerResult,identity=null,perRule=null){
 if(!object(selection)||!Array.isArray(selection.ids))throw Error('validated Nirnaya selection required')
 const {provider,ids,inputs}=select(selection.provider,selection.ids,selection.inputs)
 if(providerResult?.provider&&providerResult.provider!==provider)throw Error('cross-witness judgment rejected')
 const defs=definitions(provider),raw=providerResult?.provider===provider?providerResult.results??{}:{},results={}
 for(const id of ids){
  const d=defs[id],trace=d.cases.map(c=>({rule:c.id,...condition(c.when,raw,inputs,d.required,d.context),value:c.value,evidence:c.evidence}))
  const active=trace.filter(x=>x.v===true),unknown=trace.filter(x=>x.v===null)
  let status,chosen=null
  if(active.length>1)status='conflict'
  else if(active.length===1&&unknown.length===0){status='determined';chosen=d.cases.find(x=>x.id===active[0].rule)}
  else if(unknown.length)status=unknown.some(x=>x.reason==='unavailable')?'unavailable':'underdetermined'
  else status='no_conclusion'
  // A resolved specific exception may identify only its own registered target.
  // Keep the raw predicate intact; an unresolved branch cannot clear it.
  let targetResolution=null
  if(d.target_field){
   if(!d.required.includes(d.target_field))throw Error('undeclared parihara target')
   if(chosen&&(!chosen.parihara||chosen.parihara.target_field!==d.target_field||!TARGET_DISPOSITIONS.includes(chosen.parihara.disposition)))throw Error('invalid parihara case')
   if(chosen){const t=raw[d.target_field];if(t?.status!=='determined'||t.raw_match!==(chosen.parihara.disposition!=='target_absent'))throw Error('parihara disposition contradicts raw target')}
   targetResolution={target_field:d.target_field,status,disposition:chosen?.parihara?.disposition??null,scope:d.scope,authority_refs:chosen?.evidence??[]}
  }
  results[id]={...(targetResolution?{target_resolution:targetResolution}:{}),status,value:chosen?.value??null,meaning:chosen?.meaning??null,scope:d.scope,raw_indications:Object.fromEntries(d.required.map(k=>[k,raw[k]??{status:'unavailable',reason:'rule_not_evaluated'}])),context:{...inputs},source_references:chosen?.evidence??[],reasoning_trace:trace,traditional_phala:chosen?.phala??[],alternatives:d.alternatives,unresolved_conditions:[...new Set([...d.required.filter(k=>raw[k]?.status!=='determined'),...d.context.filter(k=>!Object.hasOwn(inputs,k))])],empirical_prediction_status:'not_established',full_activity_suitability:'not_evaluated'}
 }
 return {provider,astronomy_snapshot_identity:identity??null,rule_input_identities:perRule??null,results}
}
function manifest(provider){return freeze({provider,judgments:definitions(provider),cross_witness_reuse:false,empirical_prediction_status:'not_established'})}
// Activity planning belongs to this existing judgment layer. Only the
// selected witness's catalogue is loaded; no foreign textual authority.
const activityRegistry=Object.freeze({
 'muhurta-dipaka':()=>require('./muhurta-judgments/muhurta-dipaka-activities.json'),
 'muhurta-martanda':()=>require('./muhurta-judgments/muhurta-martanda-activities.json'),
 'muhurta-mala':()=>require('./muhurta-judgments/muhurta-mala-activities.json'),
 'muhurta-padavi-purushottama':()=>require('./muhurta-judgments/muhurta-padavi-purushottama-activities.json'),
 'muhurta-kalpadruma':()=>require('./muhurta-judgments/muhurta-kalpadruma-activities.json')
})
function activityCatalogue(provider){
 const cat=Object.hasOwn(activityRegistry,provider)?activityRegistry[provider]():{}
 if(!cat.general||!cat.activities||!Object.values(cat.activities).some(p=>p.inherit_general===true))return cat
 // Explicit plan composition. Reuse general rule identities and opinions;
 // no provider borrows another witness or evaluates the snapshot twice.
 const shared=cat.general,merge=(p)=>p.inherit_general===true?{...p,roles:Object.fromEntries(['restriction','support','waiver_candidate','classification'].map(r=>[r,[...(shared.roles[r]??[]),...(p.roles[r]??[])]])),...Object.fromEntries(['judgments','optional_judgments','unresolved_source_conditions','relations'].map(k=>[k,[...(shared[k]??[]),...(p[k]??[])]]))}:p
 return {...cat,activities:Object.fromEntries(Object.entries(cat.activities).map(([k,v])=>[k,merge(v)]))}
}
const ROLES=['restriction','support','waiver_candidate','classification']
function planActivity(provider,activity,inputs={}){
 const M=require('./classical-muhurta.cjs')
 const act=M.activity(activity)
 if(!act)throw Error('explicit ruleContext.activity required for activity judgment')
 const cat=activityCatalogue(provider),p=Object.hasOwn(cat.activities??{},act.id)?cat.activities[act.id]:cat.general
 if(!object(inputs))throw Error('invalid activity judgmentInputs')
 if(!p){
  if(Object.keys(inputs).length)throw Error('no activity judgment context for this witness/activity')
  return freeze({provider,activity:act,fields:[],named:null,plan:null})
 }
 const manifest=M.manifest(provider),profile=M.profiles[provider],roles={}
 for(const r of ROLES){
  roles[r]=(p.roles[r]??[]).slice()
  for(const f of roles[r]){
   const d=profile.fields[f],m=manifest.outputs[f]
   if(!d||!m||m.availability!=='implemented_subset'||d.activity&&d.activity!==act.id)throw Error('invalid activity dependency '+provider+'.'+f)
   if(r!=='classification'&&m.type!=='raw_boolean_predicate')throw Error('nonboolean activity indication '+provider+'.'+f)
  }
 }
 const rawFields=Object.values(roles).flat()
 if(new Set(rawFields).size!==rawFields.length)throw Error('repeated activity field')
 const ids=p.judgments.slice()
 // Explicit facts select the alternate opinion; no invisible default.
 for(const id of p.optional_judgments??[]){
  const d=definitions(provider)[id]
  if(!d)throw Error('unknown optional judgment '+id)
  if(d.context.some(k=>Object.hasOwn(inputs,k)))ids.push(id)
 }
 if(!ids.length&&Object.keys(inputs).length)throw Error('unsupported activity judgment context')
 const named=ids.length?select(provider,ids,inputs):null
 return freeze({provider,activity:act,fields:[...new Set([...rawFields,...(named?.fields??[])])],named,plan:{...p,roles}})
}
// A provider-local activity synthesis, not an electional scoring system.
// Every opinion remains visible, including unselected and unresolved ones.
function resolutionSummary(p,indications,named,targetResolutions){
 const selected=new Set(Object.keys(named.results)),defs=definitions(p.provider)
 const available=[...new Set([...p.plan.judgments,...(p.plan.optional_judgments??[])])]
 const restriction_outcomes=indications.filter(i=>i.role==='restriction').map(i=>{
  const rs=targetResolutions.filter(r=>r.target_field===i.field)
  const opinions=rs.map(r=>({judgment:r.judgment,status:r.status,disposition:r.disposition,scope:r.scope,source_references:r.authority_refs,value:named.results[r.judgment].value}))
  const unselected_opinions=available.filter(k=>!selected.has(k)&&defs[k]?.target_field===i.field)
  const pos=rs.filter(r=>r.status==='determined'&&POSITIVE_DISPOSITIONS.includes(r.disposition))
  const neg=rs.filter(r=>r.status==='determined'&&NEGATIVE_DISPOSITIONS.includes(r.disposition))
  const unresolved=rs.filter(r=>r.status!=='determined')
  let state
  if(i.state==='not_matched')state='target_absent'
  else if(i.state!=='matched')state='raw_unresolved'
  else if(!rs.length)state='matched_without_selected_resolution'
  else if(pos.length&&neg.length)state='mixed_selected_opinions'
  else if(unresolved.length)state=pos.length||neg.length?'partial_selected_resolution':'resolution_unresolved'
  else if(pos.length)state='resolved_under_selected_opinions'
  else if(neg.length)state='not_relieved_under_selected_opinions'
  else throw Error('unclassified matched target resolution')
  return {field:i.field,raw_state:i.state,state,selected_opinions:opinions,unselected_opinions,
   raw_reason:i.result.reason??null,
   positive_dispositions:[...new Set(pos.map(r=>r.disposition))],
   negative_dispositions:[...new Set(neg.map(r=>r.disposition))],
   unresolved_selected_opinions:unresolved.map(r=>r.judgment),
   qualification:'A selected-opinion outcome only; nonrelief is not proof of ultimate prohibition. Raw indication is unchanged.'}
 })
 const fieldsFor=predicate=>restriction_outcomes.filter(predicate).map(r=>r.field)
 const remaining_listed_restrictions=fieldsFor(r=>r.raw_state==='matched'&&['matched_without_selected_resolution','not_relieved_under_selected_opinions'].includes(r.state))
 const unresolved_restrictions=fieldsFor(r=>['raw_unresolved','mixed_selected_opinions','partial_selected_resolution','resolution_unresolved'].includes(r.state))
 const resolved_under_selected_opinions=fieldsFor(r=>r.state==='resolved_under_selected_opinions')
 const absent_targets=fieldsFor(r=>r.state==='target_absent')
 const matchedRole=role=>indications.filter(i=>i.role===role&&i.state==='matched').map(i=>i.field)
 const unresolved_role_inputs=indications.filter(i=>i.role!=='restriction'&&['unavailable','underdetermined'].includes(i.state)).map(i=>({field:i.field,role:i.role,state:i.state,reason:i.result.reason??null}))
 // Phala is reported per determined authority. Do not cancel, add or
 // harmonize predictions from differing opinions, or synthesize new ones.
 const traditional_phala=Object.entries(named.results).filter(([,r])=>r.status==='determined'&&r.traditional_phala.length).map(([judgment,r])=>{
  const target=r.target_resolution?.target_field??null,record=restriction_outcomes.find(x=>x.field===target)
  return {judgment,target_field:target,target_disposition:r.target_resolution?.disposition??null,target_resolution_state:record?.state??null,scope:r.scope,source_references:r.source_references,indications:r.traditional_phala,qualification:'Traditional indication under this individual judgment only; not a combined forecast.'}
 })
 const restriction_status=!restriction_outcomes.length?'no_registered_restrictions':unresolved_restrictions.length?'mixed_or_unresolved_selected_subset':remaining_listed_restrictions.length?'listed_restrictions_remain':'no_remaining_restrictions_under_selected_opinions'
 return {scope:'Registered restriction roles and selected source opinions only; no inference from other providers, unselected opinions or unextracted rules.',restriction_status,restriction_outcomes,remaining_listed_restrictions,unresolved_restrictions,resolved_under_selected_opinions,absent_targets,
  matched_support:matchedRole('support'),matched_waiver_candidates:matchedRole('waiver_candidate'),unresolved_role_inputs,
  unselected_judgments:available.filter(k=>!selected.has(k)),traditional_phala,unresolved_source_conditions:p.plan.unresolved_source_conditions,
  full_activity_suitability:'not_evaluated',empirical_prediction_status:'not_established'}
}
function evaluateActivity(selection,providerResult,identity=null,perRule=null){
 // Rebuild the provider-local plan rather than trust supplied role arrays.
 const p=planActivity(selection.provider,selection.activity,selection.named?.inputs??{})
 if(providerResult?.provider&&providerResult.provider!==p.provider)throw Error('cross-witness activity judgment rejected')
 const raw=providerResult?.provider===p.provider?providerResult.results??{}:{}
 const named=p.named?evaluate(p.named,providerResult,identity,perRule):{provider:p.provider,astronomy_snapshot_identity:identity??null,rule_input_identities:perRule??null,results:{}}
 if(!p.plan)return {...named,activity_assessment:{activity:p.activity,status:'unavailable',reason:'no_registered_activity_plan',indications:[],judgment_relations:[],resolution_summary:null,unresolved_source_conditions:['activity_source_coverage'],full_activity_suitability:'not_evaluated',empirical_prediction_status:'not_established'}}
 const indications=[]
 for(const r of ROLES)for(const field of p.plan.roles[r]){
  const result=raw[field]??{status:'unavailable',reason:'rule_not_evaluated'}
  const state=result.status==='determined'?(r==='classification'?'classified':result.raw_match===true?'matched':result.raw_match===false?'not_matched':'unavailable'):result.status==='underdetermined'?'underdetermined':'unavailable'
  indications.push({field,role:r,state,result,qualification:r==='waiver_candidate'?'Location or condition only; target, strength and full cancellation not inferred.':r==='support'?'Membership in the stated favorable subset, not sufficient for suitability.':r==='restriction'?'Raw restriction membership, not necessarily an effective prohibition.':'Source-specific classification only.'})
 }
 const relations=Object.entries(named.results).map(([judgment,result])=>({judgment,status:result.status,value:result.value,scope:result.scope,traditional_phala:result.traditional_phala,source_references:result.source_references,alternatives:result.alternatives}))
 const targetResolutions=Object.entries(named.results).filter(([,r])=>r.target_resolution).map(([judgment,r])=>({judgment,...r.target_resolution,traditional_phala:r.traditional_phala}))
 for(const r of targetResolutions)if(!p.plan.roles.restriction.includes(r.target_field))throw Error('parihara target not registered for this activity')
 // A source-specific resolution is additional information, not a
 // destructive mutation of a raw restriction or of competing opinions.
 const known=indications.filter(x=>['matched','not_matched','classified'].includes(x.state)).length
 const namedKnown=relations.filter(x=>x.status==='determined').length
 const status=known+namedKnown===0?'unavailable':known===indications.length&&namedKnown===relations.length?'evaluated_subset':'partial'
 return {...named,activity_assessment:{activity:p.activity,status,scope:p.plan.scope,indications,judgment_relations:relations,...(targetResolutions.length?{target_resolutions:targetResolutions}:{}),explicit_relation_scope:p.plan.relations??[],resolution_summary:resolutionSummary(p,indications,named,targetResolutions),unresolved_inputs:indications.filter(x=>['unavailable','underdetermined'].includes(x.state)).map(x=>({field:x.field,state:x.state,reason:x.result.reason??null})),unresolved_judgments:relations.filter(x=>x.status!=='determined').map(x=>({judgment:x.judgment,status:x.status})),unresolved_source_conditions:p.plan.unresolved_source_conditions,full_activity_suitability:'not_evaluated',empirical_prediction_status:'not_established'}}
}
function activityManifest(provider){return freeze({provider,catalogue:activityCatalogue(provider),cross_witness_reuse:false,full_activity_suitability:'not_evaluated'})}
module.exports={list,select,evaluate,manifest,planActivity,evaluateActivity,activityManifest}
