'use strict'
// Optional Lagadha-backed Muhurta Shastra extension. The astronomy snapshot
// is built by sky exactly once; the existing rule dispatcher runs only selected witnesses.
const registry=Object.freeze({
 martanda:'muhurta-martanda',
 padavi:Object.freeze({purushottama:'muhurta-padavi-purushottama',subrahmanya:'muhurta-padavi-subrahmanya'}),
 kalpadruma:'muhurta-kalpadruma',mala:'muhurta-mala',dipaka:'muhurta-dipaka',darpana:'muhurta-darpana'
})
function object(x,label){if(!x||typeof x!=='object'||Array.isArray(x))throw Error(label+' must be an object');return x}
function resolve(selection){
 const m=typeof selection==='string'?{id:selection}:object(selection,'module')
 if(Object.keys(m).some(k=>!['id','witness','fields','inputs'].includes(k)))throw Error('unknown module option')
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
 if(!Array.isArray(request.modules)||!request.modules.length)throw Error('select at least one Muhurta module')
 const selected=request.modules.map(resolve),ids=selected.map(x=>x.provider)
 if(new Set(ids).size!==ids.length)throw Error('repeated Muhurta witness')
 const {modules,astronomy_model,engine,...base}=request
 const result=require('./sky.cjs').chart({...base,model,rules:ids,ruleFields:Object.fromEntries(selected.filter(x=>x.fields!==undefined).map(x=>[x.provider,x.fields])),ruleInputs:Object.fromEntries(selected.filter(x=>x.inputs!==undefined).map(x=>[x.provider,x.inputs]))},options)
 return {...result,muhurta_engine:{id:'muhurta-shastra',version:'0.1',astronomy_model:model,execution:'independent_shared_snapshot',modules:selected.map(({id,witness,provider})=>({id,...(witness!==undefined?{witness}:{}),provider}))}}
}
function create(options={}){return {calculate:request=>calculate(request,options)}}
module.exports={registry,calculate,create}
