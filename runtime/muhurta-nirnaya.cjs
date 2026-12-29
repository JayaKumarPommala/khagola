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
 return freeze({provider,ids:ids.slice(),inputs:{...inputs},fields:[...new Set(ids.flatMap(k=>defs[k].required))]})
}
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
  if(x.status!=='determined'||typeof x.raw_match!=='boolean')return truth(null,'unavailable')
  return truth(x.raw_match===e.equals)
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
  results[id]={status,value:chosen?.value??null,meaning:chosen?.meaning??null,scope:d.scope,raw_indications:Object.fromEntries(d.required.map(k=>[k,raw[k]??{status:'unavailable',reason:'rule_not_evaluated'}])),context:{...inputs},source_references:chosen?.evidence??[],reasoning_trace:trace,traditional_phala:chosen?.phala??[],alternatives:d.alternatives,unresolved_conditions:[...new Set([...d.required.filter(k=>raw[k]?.status!=='determined'),...d.context.filter(k=>!Object.hasOwn(inputs,k))])],empirical_prediction_status:'not_established',full_activity_suitability:'not_evaluated'}
 }
 return {provider,astronomy_snapshot_identity:identity??null,rule_input_identities:perRule??null,results}
}
function manifest(provider){return freeze({provider,judgments:definitions(provider),cross_witness_reuse:false,empirical_prediction_status:'not_established'})}
module.exports={list,select,evaluate,manifest}
