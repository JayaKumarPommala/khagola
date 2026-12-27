'use strict'
// Independent rules consume the already projected canonical snapshot.
const A=require('./atharvana.cjs')
const registry=Object.freeze({atharvana:A})
function select(request){
 if(request?.rules===undefined)return null
 if(typeof request.rules!=='string'||!Object.hasOwn(registry,request.rules))throw Error('unknown rule provider')
 const p=registry[request.rules],input=request.ruleInputs??{}
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('ruleInputs must be an object')
 const options={...input,fields:request.ruleFields}
 p.fields(options.fields)
 return {p,options}
}
function apply(result,selection,diag){
 if(!selection)return result
 if(!result.layers){
  result.rules={status:'unavailable',reason:'unique_astronomical_snapshot_required'}
  return result
 }
 const {p,options}=selection,earth=result.layers.earth
 result.rules=p.evaluate({astronomical_provider:result.model,day:earth.reference_day,latitude:earth.latitude_deg,frame:result.frame.output,phase:result.layers.planets.phase,nakshatra:result.panchanga.nakshatra},options,diag)
 return result
}
module.exports={select,apply}
