'use strict'
// Public chart API. All phase/classification arithmetic is executed by SVM.
// This adapter performs exact input representation, frame translation and presentation.
const L=require('./lagadha.cjs')
const {resolveBirth}=require('./birth-time.cjs')
const {model,run}=require('../compiler/svm.cjs')
const DIV=[1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60]
const NAK='Ashvini Bharani Krittika Rohini Mrigashirsha Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Svati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana Dhanishtha Shatabhishaj Purva_Bhadrapada Uttara_Bhadrapada Revati'.split(' ')
const SIGNS='Mesha Vrishabha Mithuna Karka Simha Kanya Tula Vrischika Dhanu Makara Kumbha Mina'.split(' ')
const BODIES=['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu','lagna']
const OFFSET='880/3' // conventional start of Dhanishtha in equal sidereal sectors
let program
function rational(x){
 if(typeof x==='number'&&!Number.isFinite(x)||typeof x!=='number'&&typeof x!=='string'&&typeof x!=='bigint')throw Error('finite rational required')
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
function execute(mode,...args){const r=run(program??=model('sky'),[mode,...args]);if(r.status)throw Object.assign(Error(r.error),{status:r.status});return r.output}
function q(a,i){return a[i+1]==='1'?a[i]:a[i]+'/'+a[i+1]}
function number(a,i){return Number(a[i])}
function epochToZodiac(a){return normalize(add(rational(a),rational(OFFSET)))}
function zodiacToEpoch(a){return normalize(add(rational(a),neg(rational(OFFSET))))}
function zodiac(a,frame){return frame==='epoch'?epochToZodiac(a):normalize(rational(a))}
function position(degree,source,frame){
 const a=zodiac(degree,frame),r=execute(0,...a),star=number(r,3),sign=number(r,2)
 return {status:'known',source,longitude_deg:q(r,0),epoch_longitude_deg:text(zodiacToEpoch(q(r,0))),sign:{index:sign,name:SIGNS[sign]},nakshatra:{index:star,name:NAK[star],pada:number(r,4),fraction:q(r,5)},vargas:Object.fromEntries(DIV.map((d,i)=>['D'+d,number(r,7+i)]))}
}
function phase(sun,moon){if(sun.status!=='known'||moon.status!=='known')return null;const r=execute(1,...rational(sun.longitude_deg),...rational(moon.longitude_deg)),t=number(r,2);return {elongation_deg:q(r,0),tithi_30:t,paksha:t<=15?'Shukla':'Krishna',tithi:(t-1)%15+1,tithi_fraction:q(r,4),half_tithi_index:number(r,3)}}
function earthLayer(earth={},state=null){
 if(!earth||typeof earth!=='object'||Array.isArray(earth))throw Error('earth must be an object')
 const coordinate=(x,limit)=>{if(x===undefined||x===null)return null;const a=rational(x);if(a[0]<-BigInt(limit)*a[1]||a[0]>BigInt(limit)*a[1])throw Error('geographic coordinate out of range');return text(a)}
 const longitude=coordinate(earth.longitude,180),latitude=coordinate(earth.latitude,90)
 return {center:'Earth',longitude_deg:longitude,latitude_deg:latitude,local_mean_time_offset_days:longitude===null?null:L.proportional(360,1,longitude),reference_day:state?.day??null,calendar:state?{yuga:state.yuga,year:state.year,ayana:state.ayana,rtu:state.rtu,amanta:state.amanta,lunar_month_index:state.lunar_month_index,intercalation:L.intercalation(state.day),daylight_muhurta:state.daylight_muhurta,night_muhurta:state.night_muhurta,skipped_tithi:state.skipped_tithi,repeated_tithi:state.repeated_tithi,repeated_nak:state.repeated_nak}:null,horizon_status:'not_computed',daylight_basis:state?'Lagadha schematic reference sunrise, not location-specific':null}
}
function charts(bodies){
 const lagna=bodies.lagna, result={}
 for(const d of DIV){const key='D'+d,signs=Array.from({length:12},(_,index)=>({index,name:SIGNS[index],bodies:[]}));for(const id of BODIES){const b=bodies[id];if(b.status==='known')signs[b.vargas[key]].bodies.push(id)}
 result[key]={division:d,status:BODIES.every(id=>bodies[id].status==='known')?'complete_positions':'partial',signs,ascendant_sign:lagna.status==='known'?lagna.vargas[key]:null,unknown:BODIES.filter(id=>bodies[id].status!=='known')}}
 return result
}
function starLayer(bodies,stars,frame){
 if(!stars||typeof stars!=='object'||Array.isArray(stars))throw Error('stars must be an object of supplied longitude values')
 const sectors=NAK.map((name,index)=>({index,name,from_deg:text(reduce(BigInt(index)*40n,3n)),to_deg:text(reduce(BigInt(index+1)*40n,3n)),bodies:[],stars:[]}))
 const catalog=Object.create(null)
 for(const [name,value] of Object.entries(stars)){const p=position(value,'supplied_star',frame);catalog[name]={longitude_deg:p.longitude_deg,nakshatra:p.nakshatra};sectors[p.nakshatra.index].stars.push(name)}
 for(const id of BODIES){const b=bodies[id];if(b.status==='known')sectors[b.nakshatra.index].bodies.push(id)}
 return {basis:'27 equal nakshatra sectors; not individual stellar coordinates',sectors,catalog,stellar_catalog_status:Object.keys(catalog).length?'supplied_only':'not_available_in_lagadha'}
}
function build(request,state){
 const frame=request.frame??'epoch';if(!['epoch','sidereal'].includes(frame))throw Error('frame must be epoch or sidereal')
 const given=request.longitudes??{};if(!given||typeof given!=='object'||Array.isArray(given))throw Error('longitudes must be an object')
 for(const id of Object.keys(given))if(!BODIES.includes(id))throw Error('unknown body: '+id)
 const bodies=Object.fromEntries(BODIES.map(id=>[id,{status:'not_computed',longitude_deg:null,reason:id==='lagna'?'requires supplied ascendant or horizon solver':'not provided by Lagadha'}]))
 if(state){bodies.sun=position(state.sun_deg_from_epoch,'lagadha_mean','epoch');bodies.moon=position(state.moon_deg_from_epoch,'lagadha_mean','epoch')}
 for(const [id,value] of Object.entries(given)){if(value===null)continue;const p=position(value,'supplied',frame);if(state&&(id==='sun'||id==='moon')){if(!same(rational(p.longitude_deg),rational(bodies[id].longitude_deg)))throw Error('supplied '+id+' disagrees with Lagadha day');continue}bodies[id]=p}
 const t=phase(bodies.sun,bodies.moon)
 return {model:'lagadha',schema:'khagola.sky/1',frame:{input:frame,output:'conventional_equal_sidereal',epoch_origin_deg:OFFSET,warning:'conventional zodiac projection; not a historical physical ephemeris'},layers:{earth:earthLayer(request.earth,state),planets:{basis:state?'lagadha_mean_plus_supplied':'supplied_longitudes',bodies,phase:t},stars:starLayer(bodies,request.stars??{},frame)},panchanga:{vara:null,tithi:t,nakshatra:bodies.moon.nakshatra??null,month:state?.amanta??null,ayana:state?.ayana??null,rtu:state?.rtu??null},charts:charts(bodies),status:BODIES.every(id=>bodies[id].status==='known')?'complete_positions':'partial',limitations:['No historical date is inferred from a single longitude.','Lagadha computes Sun and Moon only; other grahas, individual stars and ascendant require supplied positions or a different model.','Divisional charts use Khagola V16 conventions as an optional later projection, not a rule attributed to Lagadha.','Geographic coordinates do not change global mean phases; a local horizon and sunrise solver is not implemented.']}
}
function candidates(longitude,{body='moon',frame='epoch',cycle}={}){
 if(!['sun','moon'].includes(body))throw Error('anchor body must be sun or moon')
 if(!['epoch','sidereal'].includes(frame))throw Error('frame must be epoch or sidereal')
 const a=frame==='sidereal'?zodiacToEpoch(longitude):normalize(rational(longitude)),rate=body==='sun'?5:67
 if(cycle!==undefined&&(!Number.isInteger(cycle)||cycle<0||cycle>=rate))throw Error('cycle outside one yuga')
 const indices=cycle===undefined?Array.from({length:rate},(_,i)=>i):[cycle]
 return indices.map(i=>({cycle:i,day:q(execute(2,...a,i,rate,1830),0)}))
}
function chart(request,{epoch:configuredEpoch}={}){
 if(typeof request==='number'||typeof request==='string'||typeof request==='bigint')request={longitude:request}
 if(!request||typeof request!=='object'||Array.isArray(request))throw Error('chart request required')
 if(request.birth!==undefined||request.dateTime!==undefined||request.date!==undefined){
  if(request.day!==undefined||request.longitude!==undefined||request.cycle!==undefined)throw Error('choose birth time or model day/celestial anchor')
  if(request.birth===undefined){const dateTime=request.dateTime??(request.date+'T'+request.time);request={...request,birth:{dateTime,calendar:request.calendar,timeZone:request.timeZone,clock:request.clock}}}
  const envEpoch=typeof process!=='undefined'?process.env?.LAGADHA_EPOCH:undefined
  const resolved=resolveBirth(request,configuredEpoch??envEpoch)
  const result=build(request,L.state(resolved.day))
  result.layers.earth.time=resolved.metadata
  const ic=result.layers.earth.calendar.intercalation,origin=rational(resolved.metadata.epoch_julian_date)
  ic.lunation_start_julian_date=text(add(origin,rational(ic.lunation_start_day)))
  ic.lunation_end_julian_date=text(add(origin,rational(ic.lunation_end_day)))
  ic.solar_ingress_julian_dates=Array.from({length:ic.solar_ingresses},(_,i)=>text(add(origin,rational(L.metrology(ic.solar_boundary_first+i,'solar_month','civil_day')))))
  result.panchanga.vara=resolved.metadata.birth.local_civil_weekday
  result.panchanga.vara_basis='local civil date, not sunrise-based vara'
  return result
 }
 if(request.cycle!==undefined&&request.longitude===undefined)throw Error('cycle requires a celestial anchor longitude')
 if(request.longitudes!==undefined&&(!request.longitudes||typeof request.longitudes!=='object'||Array.isArray(request.longitudes)))throw Error('longitudes must be an object')
 if(request.day!==undefined&&request.longitude!==undefined)throw Error('choose day or celestial anchor longitude')
 if(request.longitude!==undefined){
  let found=candidates(request.longitude,request)
  // Additional Sun/Moon observations may select a unique exact model solution.
  const given=request.longitudes??{},frame=request.frame??'epoch'
  for(const id of Object.keys(given))if(!BODIES.includes(id))throw Error('unknown body: '+id)
  if(given.sun!=null||given.moon!=null)found=found.filter(c=>{const s=L.state(c.day);return ['sun','moon'].every(id=>given[id]==null||same(zodiac(given[id],frame),epochToZodiac(s[id+'_deg_from_epoch'])))})
  if(found.length===1)return {...build(request,L.state(found[0].day)),anchor:{body:request.body??'moon',cycle:found[0].cycle}}
  return {model:'lagadha',schema:'khagola.sky/1',status:found.length?'multiple_candidates':'no_exact_match',anchor:{body:request.body??'moon',longitude:text(rational(request.longitude)),frame},candidate_count:found.length,candidates:found.map(c=>{const s=L.state(c.day);return {...c,sun_deg_from_epoch:s.sun_deg_from_epoch,moon_deg_from_epoch:s.moon_deg_from_epoch,tithi_30:s.tithi_30,moon_nak:s.moon_nak,amanta:s.amanta}}),message:found.length?'Select cycle or supply a second exact longitude.':'No exact Lagadha candidate in the reference yuga.'}
 }
 if(request.day!==undefined)return build(request,L.state(text(rational(request.day))))
 if(request.longitudes!==undefined)return build(request,null)
 throw Error('supply day, celestial longitude, or longitudes')
}
module.exports={chart,candidates,DIV}
if(require.main===module){try{console.log(JSON.stringify(chart(JSON.parse(process.argv[2]??'{}')),null,2))}catch(e){console.error(e.message);process.exitCode=e.status||1}}
