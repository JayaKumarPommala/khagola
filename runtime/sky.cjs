'use strict'
// Public chart API. All phase/classification arithmetic is executed by SVM.
// This adapter performs exact input representation, frame translation and presentation.
const {getProfile}=require('./models.cjs')
const {createDiagnostics}=require('./diagnostics.cjs')
const {checkSnapshot,checkPhase,checkPosition}=require('./provider-audit.cjs')
const {resolveBirth}=require('./birth-time.cjs')
const {model,run}=require('../compiler/svm.cjs')
const DIV=[1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60]
const NAK='Ashvini Bharani Krittika Rohini Mrigashirsha Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Svati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana Dhanishtha Shatabhishaj Purva_Bhadrapada Uttara_Bhadrapada Revati'.split(' ')
const SIGNS='Mesha Vrishabha Mithuna Karka Simha Kanya Tula Vrischika Dhanu Makara Kumbha Mina'.split(' ')
const BODIES=['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu','lagna']
let program
function rational(x){
 if(typeof x==='number'&&(!Number.isFinite(x)||Number.isInteger(x)&&!Number.isSafeInteger(x))||typeof x!=='number'&&typeof x!=='string'&&typeof x!=='bigint')throw Error('finite rational required')
 const s=String(x);let a=s.match(/^(-?\d+)(?:\/(\d+))?$/)
 if(a)return reduce(BigInt(a[1]),BigInt(a[2]||'1'))
 a=s.match(/^(-?)(\d+)\.(\d+)$/)
 if(a)return reduce(BigInt(a[1]+a[2]+a[3]),10n**BigInt(a[3].length))
 throw Error('use an integer, decimal or fraction string')
}
function reduce(n,d){if(d<=0n)throw Error('positive denominator required');let a=(n%d+d)%d,b=d;while(a)[a,b]=[b%a,a];return [n/b,d/b]}
function add(a,b){return reduce(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
function neg(a){return [-a[0],a[1]]}
function text(a){return a[1]===1n?String(a[0]):a[0]+'/'+a[1]}
function normalize(a){return reduce((a[0]%(360n*a[1])+360n*a[1])%(360n*a[1]),a[1])}
function same(a,b){return a[0]*b[1]===b[0]*a[1]}
function execute(diag,mode,...args){const r=run(program??=model('sky'),[mode,...args],diag?{diagnostics:true}:undefined);if(diag)diag.vm('sky',r);if(r.status)throw Object.assign(Error(r.error),{status:r.status});return r.output}
function q(a,i){return a[i+1]==='1'?a[i]:a[i]+'/'+a[i+1]}
function number(a,i){return Number(a[i])}
function epochToZodiac(a,profile){return normalize(add(rational(a),rational(profile.origin)))}
function zodiacToEpoch(a,profile){return normalize(add(rational(a),neg(rational(profile.origin))))}
function zodiac(a,frame,profile){return frame==='epoch'?epochToZodiac(a,profile):normalize(rational(a))}
// Shared point projection: same SVM program, no second astronomical snapshot.
function projectPoint(a,selected,diag){
 if(!Array.isArray(selected)||selected.some(d=>!DIV.includes(d))||new Set(selected).size!==selected.length)throw Error('invalid divisional projection')
 const mask=selected.reduce((m,d)=>m|(1<<DIV.indexOf(d)),0)
 return execute(diag,3,...a,mask)
}
function projectVargas(longitude,selected,diag=null){
 const r=projectPoint(normalize(rational(longitude)),selected,diag)
 return Object.fromEntries(selected.map(d=>['D'+d,number(r,7+DIV.indexOf(d))]))
}
function position(degree,source,frame,profile,selected=[],diag=null){
 const a=zodiac(degree,frame,profile),r=projectPoint(a,selected,diag),star=number(r,3),sign=number(r,2)
 const p={status:'known',source,longitude_deg:q(r,0),epoch_longitude_deg:text(zodiacToEpoch(q(r,0),profile)),sign:{index:sign,name:SIGNS[sign]},nakshatra:{index:star,name:NAK[star],pada:number(r,4),fraction:q(r,5)},vargas:Object.fromEntries(selected.map(d=>['D'+d,number(r,7+DIV.indexOf(d))]))}
 if(diag)checkPosition(p,diag)
 return p
}
function phase(sun,moon,diag){if(sun.status!=='known'||moon.status!=='known')return null;const r=execute(diag,1,...rational(sun.longitude_deg),...rational(moon.longitude_deg)),t=number(r,2);return {elongation_deg:q(r,0),tithi_30:t,paksha:t<=15?'Shukla':'Krishna',tithi:(t-1)%15+1,tithi_fraction:q(r,4),half_tithi_index:number(r,3)}}
function earthLayer(earth={},snapshot=null,profile){
 if(!earth||typeof earth!=='object'||Array.isArray(earth))throw Error('earth must be an object')
 const coordinate=(x,limit)=>{if(x===undefined||x===null)return null;const a=rational(x);if(a[0]<-BigInt(limit)*a[1]||a[0]>BigInt(limit)*a[1])throw Error('geographic coordinate out of range');return text(a)}
 const longitude=coordinate(earth.longitude,180),latitude=coordinate(earth.latitude,90)
 const ll=longitude===null?null:rational(longitude)
 return {center:'Earth',longitude_deg:longitude,latitude_deg:latitude,local_mean_time_offset_days:ll===null?null:text(reduce(ll[0],ll[1]*360n)),reference_day:snapshot?.day??null,calendar:snapshot?.calendar??null,horizon_status:'not_computed',daylight_basis:snapshot?.calendar?profile.daylightBasis:null}
}
function charts(bodies,selected){
 const lagna=bodies.lagna, result={}
 for(const d of selected){const key='D'+d,signs=Array.from({length:12},(_,index)=>({index,name:SIGNS[index],bodies:[]}));for(const id of BODIES){const b=bodies[id];if(b.status==='known')signs[b.vargas[key]].bodies.push(id)}
 result[key]={division:d,status:BODIES.every(id=>bodies[id].status==='known')?'complete_positions':'partial',signs,ascendant_sign:lagna.status==='known'?lagna.vargas[key]:null,...(lagna.angular_error_deg!=null?{ascendant_sign_status:d===1?lagna.angular_certainty.sign:d===9?lagna.angular_certainty.pada:'nominal'}:{}),unknown:BODIES.filter(id=>bodies[id].status!=='known')}}
 return result
}
function starLayer(bodies,stars,frame,profile,diag){
 if(!stars||typeof stars!=='object'||Array.isArray(stars))throw Error('stars must be an object of supplied longitude values')
 const sectors=NAK.map((name,index)=>({index,name,from_deg:text(reduce(BigInt(index)*40n,3n)),to_deg:text(reduce(BigInt(index+1)*40n,3n)),bodies:[],stars:[]}))
 const catalog=Object.create(null)
 for(const [name,value] of Object.entries(stars)){const p=position(value,'supplied_star',frame,profile,[],diag);catalog[name]={longitude_deg:p.longitude_deg,nakshatra:p.nakshatra};sectors[p.nakshatra.index].stars.push(name)}
 for(const id of BODIES){const b=bodies[id];if(b.status==='known')sectors[b.nakshatra.index].bodies.push(id)}
 return {basis:'27 equal nakshatra sectors; not individual stellar coordinates',sectors,catalog,stellar_catalog_status:Object.keys(catalog).length?'supplied_only':(profile.id==='lagadha'?'not_available_in_lagadha':'not_available_in_model')}
}
function selectedCharts(request){
 const {chartType,charts}=request
 if(chartType!==undefined&&charts!==undefined)throw Error('choose chartType or legacy charts, not both')
 if(chartType===undefined&&charts===undefined)return []
 const value=chartType===undefined?charts:chartType
 if(chartType!==undefined&&value==='all')return DIV
 const items=Array.isArray(value)?value:[value]
 if(chartType===undefined&&!Array.isArray(value))throw Error('legacy charts must be an array')
 const divisions=Array.from(items,d=>typeof d==='string'&&/^D[1-9][0-9]*$/.test(d)?Number(d.slice(1)):d)
 if(divisions.some(d=>!DIV.includes(d))||new Set(divisions).size!==divisions.length)throw Error('chartType must specify unique supported divisions, e.g. D1 or D9')
 return DIV.filter(d=>divisions.includes(d))
}
function build(request,snapshot,profile,selected,diag){
 if(diag)diag.stage('projection')
 const frame=request.frame??'epoch';if(!['epoch','sidereal'].includes(frame))throw Error('frame must be epoch or sidereal')
 const given=request.longitudes===undefined?{}:request.longitudes;if(!given||typeof given!=='object'||Array.isArray(given))throw Error('longitudes must be an object')
 for(const id of Object.keys(given))if(!BODIES.includes(id))throw Error('unknown body: '+id)
 const bodies=Object.fromEntries(BODIES.map(id=>[id,{status:'not_computed',longitude_deg:null,reason:id==='lagna'?'requires supplied ascendant or horizon solver':profile.missing}]))
 for(const [id,p] of Object.entries(snapshot?.positions??{}))bodies[id]=position(p.longitude,p.source,'epoch',profile,selected,diag)
 for(const [id,value] of Object.entries(given)){if(value===null)continue;const p=position(value,'supplied',frame,profile,selected,diag);if(snapshot&&(id==='sun'||id==='moon'||snapshot.angular_error_deg?.[id]!=null)&&bodies[id].status==='known'){if(!same(rational(p.longitude_deg),rational(bodies[id].longitude_deg)))throw Error('supplied '+id+' disagrees with model day');continue}bodies[id]=p}
 let t=snapshot?.phase??phase(bodies.sun,bodies.moon,diag)
 const calendar=snapshot?.calendar,errors=snapshot?.angular_error_deg
 if(errors){
  const C=require('./rule-certainty.cjs')
  for(const k of Object.keys(errors)){const b=bodies[k],e=errors[k];if(!b||b.status!=='known'||e==null)continue
   const n=C.sectors(b.longitude_deg,'40/3',e),p=C.sectors(b.longitude_deg,'10/3',e),sign=C.sectors(b.longitude_deg,'30',e)
   b.angular_error_deg=e;b.nakshatra={...b.nakshatra,status:n.status,pada_status:p.status};b.angular_certainty={sign:sign.status,nakshatra:n.status,pada:p.status,divisional_positions:'nominal'}
   if(snapshot.planet_details?.[k])b.native_details={...snapshot.planet_details[k]}
  }
  if(t){const e=text(add(rational(errors.sun??'0'),rational(errors.moon??'0')));t={...t,elongation_error_deg:e,half_tithi_status:C.sectors(t.elongation_deg,'6',e).status,tithi_status:C.sectors(t.elongation_deg,'12',e).status}}
 }
 if(diag)checkPhase(t,bodies.sun.longitude_deg,bodies.moon.longitude_deg,diag)
 return {model:profile.id,schema:'khagola.sky/1',frame:{input:frame,output:'conventional_equal_sidereal',epoch_origin_deg:profile.origin,warning:'conventional zodiac projection; not a historical physical ephemeris'},layers:{earth:earthLayer(request.earth,snapshot,profile),planets:{basis:snapshot?profile.basis:'supplied_longitudes',bodies,phase:t,...(errors?{angular_error_deg:{...errors},execution:snapshot.execution}: {})},stars:starLayer(bodies,request.stars??{},frame,profile,diag)},panchanga:{vara:null,tithi:t,nakshatra:bodies.moon.nakshatra??null,month:calendar?.amanta??null,ayana:calendar?.ayana??null,rtu:calendar?.rtu??null},charts:charts(bodies,selected),status:BODIES.every(id=>bodies[id].status==='known')?'complete_positions':'partial',limitations:['No historical date is inferred from a single longitude.',...profile.limits,'Divisional charts use Khagola V16 conventions as an optional later projection, not claimed as a native rule of the selected model.','Geographic coordinates do not change global mean phases; a local horizon and sunrise solver is not implemented.']}
}
function candidates(longitude,{body='moon',frame='epoch',cycle,model:profileId='lagadha'}={},diag=null){
 const profile=getProfile(profileId),inverse=profile.inverse
 if(!inverse)throw Error('longitude inversion not supported by model: '+profile.id)
 if(!['sun','moon'].includes(body))throw Error('anchor body must be sun or moon')
 if(!['epoch','sidereal'].includes(frame))throw Error('frame must be epoch or sidereal')
 const a=frame==='sidereal'?zodiacToEpoch(longitude,profile):normalize(rational(longitude)),rate=inverse.rates[body]
 if(cycle!==undefined&&(!Number.isInteger(cycle)||cycle<0||cycle>=rate))throw Error('cycle outside one yuga')
 const indices=cycle===undefined?Array.from({length:rate},(_,i)=>i):[cycle]
 return indices.map(i=>({cycle:i,day:q(execute(diag,2,...a,i,rate,inverse.period),0)}))
}
function chartCore(request,{epoch:configuredEpoch,model:configuredModel}={},diag){
 if(diag)diag.stage('request_validation')
 if(typeof request==='number'||typeof request==='string'||typeof request==='bigint')request={longitude:request}
 if(!request||typeof request!=='object'||Array.isArray(request))throw Error('chart request required')
 if(configuredModel&&request.model&&configuredModel!==request.model)throw Error('request model differs from configured model')
 if(request.longitudes!==undefined&&(!request.longitudes||typeof request.longitudes!=='object'||Array.isArray(request.longitudes)))throw Error('longitudes must be an object')
 const selected=selectedCharts(request)
 const profile=getProfile(request.model??configuredModel??'lagadha')
 if(diag)diag.event('model',{model:profile.id,chart_count:selected.length})
 const geometry=request.ruleContext?.observerGeometry,continuous=geometry?.model==='ss-continuous'
 if(continuous){const service=require('./observer-service.cjs');service.validate(geometry);service.witnessCheck(profile.id,geometry);if(request.longitudes?.lagna!=null)throw Error('choose automatic or supplied Lagna')}
 const observedBuild=(snap,epoch)=>{
  if(!continuous)return build(request,snap,profile,selected,diag)
  const earth=earthLayer(request.earth,snap,profile),observer=require('./observer-service.cjs').compute({astronomical_provider:profile.id,day:snap?.day,day_axis:'model_day',epoch_julian_date:epoch,latitude:earth.latitude_deg,longitude:earth.longitude_deg},geometry,diag)
  const lagna=observer.lagna
  if(lagna?.status==='determined')snap={...snap,positions:{...snap.positions,lagna:{longitude:lagna.longitude_deg,source:'ss_continuous_geometric_ascendant'}},angular_error_deg:{...snap.angular_error_deg,lagna:lagna.angular_error_deg}}
  const result=build(request,snap,profile,selected,diag)
  result.observerGeometry=observer
  result.layers.earth.horizon_status=observer.status==='computed'?(observer.scope==='lagna'?'ascendant_only':'continuous_model_geometry'):'unavailable'
  if(lagna?.status!=='determined')result.layers.planets.bodies.lagna.reason=lagna?.reason??observer.reason??'observer_geometry_unavailable'
  result.limitations=result.limitations.map(x=>x==='Geographic coordinates do not change global mean phases; a local horizon and sunrise solver is not implemented.'?'Geographic coordinates do not change global mean phases. Continuous SS observer geometry is optional and model-dependent, not a modern physical ephemeris.':x)
  return result
 }
 const snapshot=day=>{const canonical=text(rational(day));if(diag)diag.stage('astronomical_snapshot');const snap=profile.snapshot(canonical,request.earth,diag);if(diag)checkSnapshot(snap,canonical,diag);return snap}
 if(request.birth!==undefined||request.dateTime!==undefined||request.date!==undefined){
  if(request.day!==undefined||request.longitude!==undefined||request.cycle!==undefined)throw Error('choose birth time or model day/celestial anchor')
  if(request.birth===undefined){const dateTime=request.dateTime??(request.date+'T'+request.time);request={...request,birth:{dateTime,calendar:request.calendar,timeZone:request.timeZone,clock:request.clock}}}
  const envEpoch=profile.id==='lagadha'&&typeof process!=='undefined'?process.env?.LAGADHA_EPOCH:undefined
  if(diag)diag.stage('time_conversion')
  const resolved=resolveBirth(request,configuredEpoch??envEpoch,profile.epochDesignation)
  const snap=snapshot(resolved.day),result=observedBuild(snap,resolved.metadata.epoch_julian_date)
  result.layers.earth.time=resolved.metadata
  const ic=result.layers.earth.calendar?.intercalation,origin=rational(resolved.metadata.epoch_julian_date)
  if(ic){
   ic.lunation_start_julian_date=text(add(origin,rational(ic.lunation_start_day)))
   ic.lunation_end_julian_date=text(add(origin,rational(ic.lunation_end_day)))
   ic.solar_ingress_julian_dates=(snap.solarIngressDays??[]).map(d=>text(add(origin,rational(d))))
  }
  result.panchanga.vara=resolved.metadata.birth.local_civil_weekday
  result.panchanga.vara_basis='local civil date, not sunrise-based vara'
  return result
 }
 if(request.cycle!==undefined&&request.longitude===undefined)throw Error('cycle requires a celestial anchor longitude')
 if(request.day!==undefined&&request.longitude!==undefined)throw Error('choose day or celestial anchor longitude')
 if(request.longitude!==undefined){
  if(diag)diag.stage('inverse_search')
  let found=candidates(request.longitude,{...request,model:profile.id},diag).map(c=>({...c,snap:snapshot(c.day)}))
  const given=request.longitudes??{},frame=request.frame??'epoch'
  for(const id of Object.keys(given))if(!BODIES.includes(id))throw Error('unknown body: '+id)
  if(given.sun!=null||given.moon!=null)found=found.filter(c=>['sun','moon'].every(id=>given[id]==null||same(zodiac(given[id],frame,profile),epochToZodiac(c.snap.positions[id].longitude,profile))))
  if(found.length===1)return {...observedBuild(found[0].snap),anchor:{body:request.body??'moon',cycle:found[0].cycle}}
  return {model:profile.id,schema:'khagola.sky/1',status:found.length?'multiple_candidates':'no_exact_match',anchor:{body:request.body??'moon',longitude:text(rational(request.longitude)),frame},candidate_count:found.length,candidates:found.map(({cycle,day,snap})=>({cycle,day,sun_deg_from_epoch:snap.positions.sun.longitude,moon_deg_from_epoch:snap.positions.moon.longitude,tithi_30:snap.phase.tithi_30,moon_nak:snap.moonNak,amanta:snap.calendar?.amanta??null})),message:found.length?'Select cycle or supply a second exact longitude.':'No exact candidate in the reference yuga.'}
 }
 if(request.day!==undefined)return observedBuild(snapshot(request.day))
 if(request.longitudes!==undefined)return observedBuild(null)
 throw Error('supply day, celestial longitude, or longitudes')
}
function chart(request,options={}){
 const enabled=request?.diagnostics===true||options.diagnostics===true
 const diag=createDiagnostics(enabled,options.logger)
 const calculate=()=>{
  if(request?.observerGeometry!==undefined){
   if(request.ruleContext!==undefined&&(!request.ruleContext||typeof request.ruleContext!=='object'||Array.isArray(request.ruleContext)))throw Error('ruleContext must be an object')
   if(request.ruleContext?.observerGeometry!==undefined)throw Error('choose one observerGeometry configuration')
   if(request.observerGeometry?.model!=='ss-continuous')throw Error('top-level observerGeometry requires ss-continuous')
   request={...request,ruleContext:{...request.ruleContext,observerGeometry:request.observerGeometry}}
  }
  if(request?.ruleContext?.observerGeometry?.model==='ss-continuous'){
   require('./observer-service.cjs').validate(request.ruleContext.observerGeometry)
   if(request.ruleContext.sunrise!=null)throw Error('choose automatic geometry or supplied sunrise')
  }
  const rules=request?.rules!==undefined?require('./rules.cjs'):null
  const selected=rules?rules.select(request):null
  const result=chartCore(request,options,diag)
  return rules?rules.apply(result,selected,diag):result
 }
 if(!diag)return calculate()
 try{const result=calculate();diag.finish(result.status);if(enabled)result.diagnostics=diag.report();return result}
 catch(e){diag.error(e);diag.finish('error');if(enabled)e.diagnostics=diag.report();throw e}
}
function create(options={}){return {chart:request=>chart(request,options),birth:request=>chart(request,options)}}
module.exports={chart,birth:chart,create,candidates,DIV,projectVargas}
if(require.main===module){try{console.log(JSON.stringify(chart(JSON.parse(process.argv[2]??'{}')),null,2))}catch(e){console.error(e.message);process.exitCode=e.status||1}}
