'use strict'
// Optional Lagadha-backed Muhurta Shastra extension. The astronomy snapshot
// is built by sky exactly once; the existing rule dispatcher runs only selected witnesses.
const registry=Object.freeze({
 martanda:'muhurta-martanda',
 padavi:Object.freeze({purushottama:'muhurta-padavi-purushottama',subrahmanya:'muhurta-padavi-subrahmanya',eap1320:'muhurta-padavi-eap1320',eap908:'muhurta-padavi-eap908'}),
 kalpadruma:'muhurta-kalpadruma',mala:'muhurta-mala',dipaka:'muhurta-dipaka',darpana:'muhurta-darpana'
})
function object(x,label){if(!x||typeof x!=='object'||Array.isArray(x))throw Error(label+' must be an object');return x}
function resolve(selection){
 const m=typeof selection==='string'?{id:selection}:object(selection,'module')
 if(Object.keys(m).some(k=>!['id','witness','fields','inputs','judgments','judgmentInputs'].includes(k)))throw Error('unknown module option')
 if(!Object.hasOwn(registry,m.id))throw Error('unknown Muhurta Shastra module')
 const entry=registry[m.id]
 if(typeof entry==='string'){if(m.witness!==undefined)throw Error('no alternative witness registered for module '+m.id);return {...m,provider:entry}}
 if(!Object.hasOwn(entry,m.witness))throw Error('explicit Padavi witness required')
 return {...m,provider:entry[m.witness]}
}
function calculate(request,options={}){
 object(request,'Muhurta request')
 if(request.rules!==undefined||request.ruleFields!==undefined||request.ruleInputs!==undefined)throw Error('choose Muhurta modules or legacy rules')
 if(request.pipeline!==undefined)throw Error('typed dependency pipeline not yet implemented')
 if(request.engine!==undefined&&request.engine!=='muhurta-shastra')throw Error('unknown extension engine')
 const model=request.astronomy_model??request.model??options.model??'lagadha'
 if(request.astronomy_model!=null&&request.model!=null&&request.astronomy_model!==request.model||options.model&&model!==options.model)throw Error('conflicting astronomical model')
 if(!Array.isArray(request.modules))throw Error('select Muhurta modules explicitly')
 const selected=request.modules.map(resolve).map(m=>{
  if(m.judgments===undefined){if(m.judgmentInputs!==undefined)throw Error('judgmentInputs require judgments');return m}
  const N=require('./muhurta-nirnaya.cjs'),activityMode=m.judgments==='activity'
  const j=activityMode?N.planActivity(m.provider,request.ruleContext?.activity,m.judgmentInputs??{}):N.select(m.provider,m.judgments,m.judgmentInputs??{})
  if(m.fields!==undefined)require('./classical-muhurta.cjs').create(m.provider).fields(m.fields)
  const fields=m.fields==='all'?'all':[...new Set([...(m.fields===undefined?[]:typeof m.fields==='string'?[m.fields]:m.fields),...j.fields])]
  return {...m,fields,judgmentSelection:j,activityMode}
 }),ids=selected.map(x=>x.provider)
 if(new Set(ids).size!==ids.length)throw Error('repeated Muhurta witness')
 const {modules,astronomy_model,engine,...base}=request
 const astronomy=model==='lagadha'?require('./lagadha.cjs'):require('./sky.cjs')
 const result=astronomy.chart(ids.length?{...base,model,rules:ids,ruleFields:Object.fromEntries(selected.filter(x=>x.fields!==undefined).map(x=>[x.provider,x.fields])),ruleInputs:Object.fromEntries(selected.filter(x=>x.inputs!==undefined).map(x=>[x.provider,x.inputs]))}:{...base,model},options)
 const requested=selected.filter(m=>m.judgmentSelection)
 const judgments=requested.length?Object.fromEntries(requested.map(m=>[m.provider,require('./muhurta-nirnaya.cjs')[m.activityMode?'evaluateActivity':'evaluate'](m.judgmentSelection,result.rulesByProvider?.[m.provider],result.ruleIdentity,result.ruleIdentitiesByProvider?.[m.provider])])):null
 return {...result,...(judgments?{nirnayaByProvider:judgments}:{}),muhurta_engine:{id:'muhurta-shastra',version:'0.2',astronomy_model:model,execution:'independent_shared_snapshot',modules:selected.map(({id,witness,provider})=>({id,...(witness!==undefined?{witness}:{}),provider}))}}
}
function create(options={}){return {calculate:request=>calculate(request,options)}}
function manifest(selection){return require('./classical-muhurta.cjs').manifest(resolve(selection).provider)}
function judgmentManifest(selection){return require('./muhurta-nirnaya.cjs').manifest(resolve(selection).provider)}
function activityManifest(selection){return require('./muhurta-nirnaya.cjs').activityManifest(resolve(selection).provider)}
module.exports={registry,calculate,create,manifest,judgmentManifest,activityManifest}
