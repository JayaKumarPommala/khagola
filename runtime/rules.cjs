'use strict'
// Ordered, independent rule selection. Providers are loaded only on demand.
const classicalIds=['muhurta-martanda','muhurta-dipaka','vidyamadhaviya','muhurta-kalpadruma','muhurta-mala','muhurta-padavi-purushottama','muhurta-padavi-subrahmanya','muhurta-darpana','muhurta-padavi-eap1320','muhurta-padavi-eap908']
const registry=Object.freeze({
 ...Object.fromEntries(classicalIds.map(id=>[id,()=>require('./classical-muhurta.cjs').create(id)])),
 atharvana:()=>require('./atharvana.cjs'),
 'muhurta-cintamani':()=>require('./muhurta-cintamani.cjs'),
 'siddhantic-yoga':()=>require('./siddhantic-yoga.cjs')
})
const {q}=require('./rule-geometry.cjs')
const F=require('./rational.cjs')
const {Q,cmp,add,sub,str}=F
const {createHash}=require('node:crypto')
function canonical(x){if(x===undefined)return null;if(x===null||typeof x!=='object')return x;if(Array.isArray(x))return x.map(canonical);return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]))}
function digest(x){return createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex')}
function rationalKey(x){return x==null?null:str(q(x))}
function identities(c){
 const axis=c.day_axis??'model_day',epoch=c.epoch_julian_date,absolute=c.day==null?null:axis==='julian_date_ut'?q(c.day):epoch!=null?add(q(epoch),q(c.day)):null
 const timeKey=(x)=>x==null?null:axis==='model_day'&&epoch!=null?str(add(q(epoch),q(x))):rationalKey(x)
 const context_key=digest({schema:'rule_context/1',frame:c.frame??null,axis:absolute!==null?'julian_date_ut':axis,unanchored_epoch:absolute===null?(c.astronomical_provider??null):null,latitude:rationalKey(c.latitude),longitude:rationalKey(c.longitude),sunrise_policy:'enclosing_sunrise_max_2_days'})
 const input_key=digest({schema:'rule_input/1',day:absolute!==null?str(absolute):rationalKey(c.day),longitudes:{sun:rationalKey(c.longitudes?.sun),moon:rationalKey(c.longitudes?.moon)},phase:c.phase?{elongation_deg:rationalKey(c.phase.elongation_deg),half_tithi_index:c.phase.half_tithi_index??null,tithi_30:c.phase.tithi_30??null,error:rationalKey(c.phase.elongation_error_deg??'0'),status:c.phase.status??null}:null,nakshatra:c.nakshatra?{index:c.nakshatra.index,status:c.nakshatra.status??'determined'}:null,angular_error_deg:{sun:rationalKey(c.angular_error_deg?.sun??'0'),moon:rationalKey(c.angular_error_deg?.moon??'0')},sunrise:c.sunrise?{start:timeKey(c.sunrise.start),end:timeKey(c.sunrise.end),weekday:c.sunrise.weekday}:null})
 return {context_key,input_key}
}
function object(v,label){if(!v||typeof v!=='object'||Array.isArray(v))throw Error(label+' must be an object');return v}
function scoped(v,keys,label){
 if(v===undefined)return {}
 const o=object(v,label)
 for(const k of Object.keys(o))if(!keys.includes(k))throw Error(label+' contains an unselected provider')
 return o
}
function bounds(v){
 if(v===undefined)return undefined
 const o=object(v,'angular_error_deg')
 if(Object.keys(o).some(k=>!['sun','moon'].includes(k)))throw Error('unknown angular error field')
 return Object.fromEntries(['sun','moon'].map(k=>{const x=q(o[k]??'0');if(cmp(x,Q(0))<0)throw Error('negative angular error');return [k,str(x)]}))
}
function validateSunrise(s){
 if(s==null)return
 object(s,'sunrise')
 if(s.axis!==undefined&&!['model_day','julian_date_ut'].includes(s.axis))throw Error('unknown sunrise time axis')
 if(cmp(q(s.start),q(s.end))>=0||!Number.isInteger(s.weekday)||s.weekday<0||s.weekday>6||typeof s.source!=='string'||!s.source.trim())throw Error('valid sunrise interval, weekday and source required')
}
function select(request){
 if(request?.rules===undefined)return null
 const multi=Array.isArray(request.rules),ids=multi?Array.from(request.rules):[request.rules]
 if(!ids.length||ids.some(k=>typeof k!=='string'||!Object.hasOwn(registry,k))||new Set(ids).size!==ids.length)throw Error('unknown, empty or repeated rule provider')
 const shared=request.ruleContext===undefined?{}:object(request.ruleContext,'ruleContext')
 if(Object.keys(shared).some(k=>!['sunrise','angular_error_deg','observerGeometry','ruleIdentities','activity','coordinate_origin','calendar_policy'].includes(k)))throw Error('unknown shared rule context field')
 if(shared.ruleIdentities!==undefined&&typeof shared.ruleIdentities!=='boolean')throw Error('ruleIdentities must be Boolean')
 const activity=shared.activity===undefined?undefined:require('./classical-muhurta.cjs').activity(shared.activity)
 for(const k of ['coordinate_origin','calendar_policy'])if(shared[k]!==undefined&&(typeof shared[k]!=='string'||!shared[k].trim()||shared[k].length>128))throw Error('invalid '+k)
 validateSunrise(shared.sunrise)
 if(shared.observerGeometry!==undefined){require('./observer-service.cjs').validate(shared.observerGeometry);if(shared.sunrise!=null)throw Error('choose automatic geometry or supplied sunrise')}
 const angular_error_deg=bounds(shared.angular_error_deg)
 const fieldMap=multi?scoped(request.ruleFields,ids,'ruleFields'):null
 const inputMap=multi?scoped(request.ruleInputs,ids,'ruleInputs'):null
 const entries=ids.map(id=>{
  const p=registry[id](),rawInput=multi?inputMap[id]:request.ruleInputs
  if(multi&&Object.hasOwn(inputMap,id))object(rawInput,'ruleInputs')
  const input=rawInput??{}
  object(input,'ruleInputs')
  if(multi){
   const allowed=id==='atharvana'?['natalNakshatra','sunrise','daylight','metrology','geometry','muhurtaPolicy','shadowEvents']:id==='muhurta-cintamani'?['sunrise','applicabilityPolicy','janmaRashi','cintamaniGocara','cintamaniMoonModifiers']:p.manifest?.options??[]
   if(Object.keys(input).some(k=>!allowed.includes(k)))throw Error('ruleInputs contains unsupported provider option')
  }
  if(shared.observerGeometry&&['sunrise','daylight','shadowEvents','geometry'].some(k=>input[k]!=null))throw Error('automatic geometry conflicts with supplied rule geometry')
  if(classicalIds.includes(id)&&input.activity!==undefined)throw Error('supply shared activity in ruleContext.activity')
  const options={...input,fields:multi?fieldMap[id]:request.ruleFields}
  p.fields(options.fields)
  if(multi||shared.sunrise!=null||options.sunrise?.axis!==undefined)validateSunrise(options.sunrise)
  return {id,p,options}
 })
 return {multi,entries,shared:{sunrise:shared.sunrise,angular_error_deg,observerGeometry:shared.observerGeometry,ruleIdentities:shared.ruleIdentities===true,activity,coordinate_origin:shared.coordinate_origin,calendar_policy:shared.calendar_policy}}
}
function cloneFreeze(x){
 if(x===null||typeof x!=='object')return x
 return Object.freeze(Array.isArray(x)?x.map(cloneFreeze):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,cloneFreeze(v)])))
}
function convertSunrise(s,c){
 if(s==null||c.day==null)return null
 const axis=s.axis??c.day_axis??'model_day',target=c.day_axis??'model_day'
 if(axis===target)return {...s,start:str(q(s.start)),end:str(q(s.end)),axis:target}
 if(c.epoch_julian_date==null)throw Error('sunrise axis conversion requires configured epoch')
 const e=q(c.epoch_julian_date),convert=axis==='julian_date_ut'&&target==='model_day'?x=>sub(x,e):axis==='model_day'&&target==='julian_date_ut'?x=>add(x,e):null
 if(!convert)throw Error('incompatible sunrise axis')
 return {...s,start:str(convert(q(s.start))),end:str(convert(q(s.end))),axis:target}
}
function sameSunrise(a,b){return a.start===b.start&&a.end===b.end&&a.weekday===b.weekday&&a.axis===b.axis&&a.source===b.source}
function prepareContext(input,selection){
 const c={...input,...(selection.shared.activity?{activity:selection.shared.activity}:{}),...(selection.shared.coordinate_origin?{coordinate_origin:selection.shared.coordinate_origin}:{}),...(selection.shared.calendar_policy?{calendar_policy:selection.shared.calendar_policy}:{})},given=bounds(input.angular_error_deg),extra=selection.shared.angular_error_deg
 if(given||extra){
  // Additional supplied error bounds cannot silently reduce provider bounds.
  c.angular_error_deg=Object.fromEntries(['sun','moon'].map(k=>[k,str(add(q(given?.[k]??'0'),q(extra?.[k]??'0')))]))
  if(c.phase){
   const existing=add(q(given?.sun??'0'),q(given?.moon??'0')),increment=add(q(extra?.sun??'0'),q(extra?.moon??'0'))
   const explicit=q(c.phase.elongation_error_deg??'0')
   if(cmp(explicit,Q(0))<0)throw Error('negative phase error')
   c.phase={...c.phase,elongation_error_deg:str(add(cmp(explicit,existing)>0?explicit:existing,increment))}
  }
  if(c.nakshatra&&c.longitudes?.moon!=null){
   const {sectors}=require('./rule-certainty.cjs')
   const n=sectors(c.longitudes.moon,'40/3',c.angular_error_deg.moon)
   if(n.nominal!==c.nakshatra.index)throw Error('nakshatra index mismatch')
   c.nakshatra={...c.nakshatra,status:c.nakshatra.status==='underdetermined'?'underdetermined':n.status}
  }
 }
 const normalized=selection.entries.map(e=>convertSunrise(e.options.sunrise,c))
 const supplied=convertSunrise(c.sunrise,c),shared=convertSunrise(selection.shared.sunrise,c)
 const common=shared??supplied??normalized.find(Boolean)
 if(common&&[supplied,...normalized].some(s=>s&&!sameSunrise(s,common)))throw Error('conflicting sunrise contexts')
 if(common)c.sunrise=common
 return {context:cloneFreeze(c),sunrise:common}
}
// Compare only explicitly equivalent meanings and explicitly identified inputs.
// Context and input keys are caller-attested canonical signatures, not guesses
// based on display names. Different traditions may share one semantic ID.
function compareRecords(a,b){
 for(const r of [a,b]){
  if(!r||['semantic_id','context_key','input_key','rule_id','edition_id'].some(k=>typeof r[k]!=='string'||!r[k])||!['determined','underdetermined','unavailable'].includes(r.status))throw Error('complete comparison identity and certainty required')
  if(r.status==='determined'&&!['boolean','string','number'].includes(typeof r.value))throw Error('determined comparison value required')
  if(typeof r.value==='number'&&!Number.isFinite(r.value))throw Error('nonfinite comparison value')
 }
 if(a.semantic_id!==b.semantic_id)return 'different_semantics'
 if(a.context_key!==b.context_key)return 'incompatible_context'
 if(a.input_key!==b.input_key)return 'input_difference'
 if(a.rule_id===b.rule_id&&a.edition_id!==b.edition_id)return 'edition_difference'
 if(a.status==='unavailable'||b.status==='unavailable')return 'unavailable'
 if(a.status==='underdetermined'||b.status==='underdetermined')return 'underdetermined'
 return a.value===b.value?'agreement':'disagreement'
}
function comparisons(by,identityKeys){
 const a=by.atharvana?.results,b=by['muhurta-cintamani']?.results,y=by['siddhantic-yoga']?.results,out=[]
 if(a?.tithi&&b?.siddha_tithi){
  const av=a.tithi.siddhartha_match,bv=b.siddha_tithi.raw_match
  const ast=a.tithi.siddhartha_match_status??(av==null?a.tithi.status==='underdetermined'?'underdetermined':'unavailable':'determined'),bst=b.siddha_tithi.status
  const identity={semantic_id:'tithi_class_sunrise_weekday_pair',context_key:identityKeys?.context_key??'same_rule_context',input_key:identityKeys?.input_key??'same_snapshot'}
  const status=compareRecords({...identity,rule_id:'atharvana.siddhartha',edition_id:by.atharvana.edition,status:ast,value:av},{...identity,rule_id:'muhurta-cintamani.siddha_tithi',edition_id:by['muhurta-cintamani'].edition,status:bst,value:bv})
  out.push({semantic_id:'tithi_class_sunrise_weekday_pair',left:'atharvana.tithi.siddhartha_match',right:'muhurta-cintamani.siddha_tithi.raw_match',status,...(identityKeys??{}),left_value:av??null,right_value:bv??null,provenance:['Atharvana 6.11–12','Muhurta Cintamani 1.4']})
 }
 if(a?.yoga&&y?.nitya_yoga)out.push({left:'atharvana.yoga',right:'siddhantic-yoga.nitya_yoga',status:'different_semantics',reason:'no_native_atharvana_formula_established'})
 return out
}
function unavailable(selection){
 const u=()=>({status:'unavailable',reason:'unique_astronomical_snapshot_required'})
 return selection.multi?{rulesByProvider:Object.fromEntries(selection.entries.map(e=>[e.id,u()])),ruleComparisons:[]}:{rules:u()}
}
function evaluateContext(input,selection,diag,precomputedObserver){
 if(!selection)return {}
 let observer=null,prepared=selection
 if(selection.shared.observerGeometry){
  const g=selection.shared.observerGeometry
  observer=precomputedObserver??require('./observer-service.cjs').compute(input,g,diag)
  if(observer.status==='computed'){
   prepared={...selection,shared:{...selection.shared,sunrise:observer.ruleInputs.sunrise},entries:selection.entries.map(e=>{
    if(['sunrise','daylight','shadowEvents','geometry'].some(k=>e.options[k]!=null))throw Error('automatic geometry conflicts with supplied rule geometry')
    return e.id==='atharvana'?{...e,options:{...e.options,...observer.ruleInputs}}:e
   })}
  }
 }
 const {context,sunrise}=prepareContext(input,prepared),by={},perRule={},identityKeys=selection.multi||selection.shared.ruleIdentities?identities(context):null
 const sharedClassifications=prepared.entries.some(e=>classicalIds.includes(e.id))?require('./muhurta-contracts.cjs').createCache(context):null
 for(const e of prepared.entries){
  // Keep legacy no-axis sunrise output shape and provenance unchanged.
  const options={...e.options,...(sunrise?{sunrise}: {})}
  const before=diag&&selection.multi?diag.report():null
  const result=e.p.evaluate(context,cloneFreeze(options),diag,sharedClassifications)
  if(before){const after=diag.report();diag.event('rule_provider_complete',{provider:e.id,field_count:Object.keys(result.results??{}).length,vm_calls:after.vm_calls-before.vm_calls,vm_steps:after.vm_steps-before.vm_steps,determined:Object.values(result.results??{}).filter(x=>x.status==='determined').length,unavailable:Object.values(result.results??{}).filter(x=>x.status==='unavailable').length,underdetermined:Object.values(result.results??{}).filter(x=>x.status==='underdetermined').length})}
  if(selection.shared.ruleIdentities)perRule[e.id]=require('./rule-identities.cjs').records(context,options,result,identityKeys)
  by[e.id]=selection.multi&&e.id==='atharvana'?{...result,source_tier:'digital_transcription_audit'}:result
 }
 const result=selection.multi?{rulesByProvider:by,ruleComparisons:comparisons(by,identityKeys),ruleIdentity:identityKeys}:{rules:by[selection.entries[0].id]}
 if(selection.shared.ruleIdentities)result.ruleIdentitiesByProvider=perRule
 if(observer)result.observerGeometry=observer
 return result
}
function apply(result,selection,diag){
 if(!selection)return result
 if(!result.layers)return Object.assign(result,unavailable(selection))
 const earth=result.layers.earth,b=result.layers.planets.bodies
 return Object.assign(result,evaluateContext({astronomical_provider:result.model,source_provenance:{sun:b.sun.source??null,moon:b.moon.source??null},day:earth.reference_day,day_axis:'model_day',epoch_julian_date:earth.time?.epoch_julian_date,latitude:earth.latitude_deg,longitude:earth.longitude_deg,frame:result.frame.output,phase:result.layers.planets.phase,angular_error_deg:result.layers.planets.angular_error_deg?{sun:result.layers.planets.angular_error_deg.sun,moon:result.layers.planets.angular_error_deg.moon}:undefined,nakshatra:result.panchanga.nakshatra,longitudes:{sun:b.sun.longitude_deg,moon:b.moon.longitude_deg},...((selection.shared.ruleIdentities||selection.entries.some(e=>classicalIds.includes(e.id)||e.id==='muhurta-cintamani'))?{planet_positions:Object.fromEntries(Object.entries(b).filter(([k,v])=>v.status==='known'&&!['sun','moon'].includes(k)).map(([k,v])=>[k,{longitude_deg:v.longitude_deg,source:v.source,angular_error_deg:v.angular_error_deg??'0'}]))}:{})},selection,diag,result.observerGeometry))
}
module.exports={select,apply,evaluateContext,comparisons,compareRecords,identities}
