'use strict'
// Frozen-declination daily rotations. Explicit source geometry and epoch.
// Rational event brackets enclose the declared numerical sine/hour-angle
// envelope; this is not a physical moving-Sun/refraction solver.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {createSS}=require('./ss-luminaries.cjs')
const {Q,add,sub,mul,div,cmp,floor,mod,str}=F
const rad=Math.PI/180,scale=1000000000
function real(x){const a=q(x),v=Number(a[0])/Number(a[1]);if(!Number.isFinite(v))throw Error('nonfinite geometry value');return v}
const normalized=x=>(x%360+360)%360
function signed(x){return normalized(x+180)-180}
const rationalFloor=x=>Q(BigInt(Math.floor(x*scale)),BigInt(scale))
const rationalCeil=x=>Q(BigInt(Math.ceil(x*scale)),BigInt(scale))
function event(noon,offset,uncertainty){
 const low=add(noon,rationalFloor(offset-uncertainty)),high=add(noon,rationalCeil(offset+uncertainty))
 return {lower:str(low),upper:str(high),midpoint:str(div(add(low,high),Q(2)))}
}
function rotation({noon,latitude,declination,sine_error_bound,noon_error_days='0',source,frame}){
 const t=q(noon),lat=real(latitude),dec=real(declination),e=real(sine_error_bound),te=real(noon_error_days)
 if(Math.abs(lat)>90||Math.abs(dec)>90||e<0||e>1||te<0||te>0.25||typeof source!=='string'||!source||typeof frame!=='string'||!frame)throw Error('explicit daily geometry required')
 const A=Math.sin(lat*rad)*Math.sin(dec*rad),B=Math.abs(lat)===90||Math.abs(dec)===90?0:Math.cos(lat*rad)*Math.cos(dec*rad),err=Math.max(e,1e-12)
 function crossings(Qs){
  const lo=A-B-Qs,hi=A+B-Qs
  if(hi < -err)return {status:'determined',relation:'always_below'}
  if(lo > err)return {status:'determined',relation:'always_above'}
  if(!(lo < -err&&hi > err)||B<=0)return {status:'underdetermined',relation:null}
  // Qs-A-B*cos(H) uncertainty is bounded by err in the declared envelope.
  const lower=Math.acos(Math.max(-1,Math.min(1,(Qs-A+err)/B)))/(2*Math.PI)
  const upper=Math.acos(Math.max(-1,Math.min(1,(Qs-A-err)/B)))/(2*Math.PI)
  const mid=(lower+upper)/2,width=(upper-lower)/2+te
  return {status:'determined',relation:'intersects',morning:event(t,-mid,width),afternoon:event(t,mid,width)}
 }
 const horizon=crossings(0),thresholds=[96,60,12,6,5,4,3].map(s=>({shadow_angula:s,...crossings(12/Math.hypot(12,s))}))
 return {source,frame,noon:str(t),noon_bracket:event(t,0,te),declination_deg:str(q(declination)),latitude_deg:str(q(latitude)),sine_error_bound:err,declination_mode:'frozen_daily',horizon,thresholds,qualification:'Geometric center horizon; no refraction, semidiameter, moving declination or physical accuracy certification'}
}
function ordered(events){return events.every((x,i)=>i===0||cmp(q(events[i-1].upper),q(x.lower))<0)}
function contains(day,start,end){return cmp(day,q(start.upper))>=0&&cmp(day,q(end.lower))<0}
function outside(day,event){return cmp(day,q(event.lower))<0||cmp(day,q(event.upper))>=0}
function adapt(day,rotations,{axis='model_day',source,weekdayAt}={}){
 const t=q(day)
 if(typeof weekdayAt!=='function'||!['model_day','julian_date_ut'].includes(axis)||typeof source!=='string'||!source||!Array.isArray(rotations))throw Error('explicit rotations, axis and weekday anchor required')
 const rows=rotations.slice().sort((a,b)=>cmp(q(a.noon),q(b.noon)))
 if(rows.some((r,i)=>i&&cmp(q(rows[i-1].noon),q(r.noon))>=0))throw Error('duplicate rotation')
 const sunrise={status:'unavailable',reason:'enclosing_sunrise_interval_not_certified'},daylight={status:'unavailable',reason:'daylight_interval_not_certified'},shadow={status:'unavailable',reason:'complete_fourteen_crossing_sequence_required'}
 const ruleInputs={}
 for(let i=0;i<rows.length;i++){
  const r=rows[i],h=r.horizon,next=rows[i+1]
  if(h.relation!=='intersects')continue
  if(next?.horizon.relation==='intersects'&&contains(t,h.morning,next.horizon.morning)){
   const w=weekdayAt(h.morning.midpoint)
   if(!Number.isInteger(w)||w<0||w>6)throw Error('weekday anchor invalid')
   if(weekdayAt(h.morning.lower)===w&&weekdayAt(h.morning.upper)===w&&cmp(sub(q(next.horizon.morning.upper),q(h.morning.lower)),Q(2))<=0){
    Object.assign(sunrise,{status:'determined',weekday:w,start:h.morning,end:next.horizon.morning})
    delete sunrise.reason
    ruleInputs.sunrise={start:h.morning.midpoint,end:next.horizon.morning.midpoint,axis,weekday:w,source}
   }
  }
  if(!contains(t,h.morning,h.afternoon))continue
  Object.assign(daylight,{status:'determined',start:h.morning,end:h.afternoon});delete daylight.reason
  // The fifteen proportional boundaries are convex combinations of
  // uncertain endpoints. Only pass midpoint times when the active slot
  // is invariant under every admitted endpoint value.
  const cuts=Array.from({length:16},(_,j)=>({lower:str(div(add(mul(q(h.morning.lower),Q(15-j)),mul(q(h.afternoon.lower),Q(j))),Q(15))),upper:str(div(add(mul(q(h.morning.upper),Q(15-j)),mul(q(h.afternoon.upper),Q(j))),Q(15)))}))
  if(cuts.slice(1,-1).every(x=>outside(t,x)))ruleInputs.daylight={start:h.morning.midpoint,end:h.afternoon.midpoint}
  else {daylight.status='underdetermined';daylight.reason='proportional_slot_boundary_overlap'}
  if(r.thresholds.every(x=>x.relation==='intersects')){
   const crossings=[...r.thresholds.map(x=>x.morning),...r.thresholds.slice().reverse().map(x=>x.afternoon)]
   if(ordered([h.morning,...crossings,h.afternoon])){
    Object.assign(shadow,{status:'determined',eventsComplete:true,crossings});delete shadow.reason
    if(crossings.every(x=>outside(t,x)))ruleInputs.shadowEvents={start:h.morning.midpoint,end:h.afternoon.midpoint,crossings:crossings.map(x=>x.midpoint),source,eventsComplete:true}
    else {shadow.status='underdetermined';shadow.reason='shadow_boundary_overlap'}
   }
  }
 }
 return {sunrise,daylight,shadow,ruleInputs,qualification:'Midpoints only supplied to legacy rules after interval membership is stable; no inferred tangencies or missing crossings'}
}
function nativeSS({day,epoch_julian_date,latitude,longitude,witness,ayanaSign,sine_error_bound='1/1000000',noon_error_days='1/1000000000'}){
 const t=q(day),epoch=q(epoch_julian_date),lon=q(longitude),lat=q(latitude)
 if(cmp(lon,Q(-180))<0||cmp(lon,Q(180))>0||cmp(lat,Q(-90))<0||cmp(lat,Q(90))>0)throw Error('observer outside range')
 const ss=createSS(witness),offset=div(lon,Q(360)),local=add(add(epoch,t),offset),jdn=floor(add(local,Q(1,2)))
 const source='SS source-tabular solar declination; frozen daily local mean rotation',frame='native_ss_sayana'
 const rotations=[]
 // Nearby local rotations; never extrapolate polar sunrise across a missing day.
 for(let k=-2;k<=2;k++){
  const localNoon=sub(sub(Q(jdn+BigInt(k)),epoch),offset),g=ss.geometry(str(localNoon),ayanaSign)
  // Right ascension of the frozen corrected Sun vs tropical mean Sun.
  const l=real(str(g.sun))*rad,tilt=real(str(g.obliquity))*rad
  const ra=normalized(Math.atan2(Math.sin(l)*Math.cos(tilt),Math.cos(l))/rad)
  const correction=signed(ra-real(str(g.meanSun)))/360
  const apparentNoon=add(localNoon,q(correction.toFixed(12)))
  rotations.push(rotation({noon:str(apparentNoon),latitude:str(lat),declination:str(g.sunDeclination),sine_error_bound,noon_error_days,source,frame}))
 }
 const out=adapt(str(t),rotations,{axis:'model_day',source,weekdayAt:x=>Number(mod(Q(floor(add(add(add(epoch,q(x)),offset),Q(1,2)))+1n),Q(7))[0])})
 const active=rotations.reduce((a,b)=>cmp(F.abs(sub(q(a.noon),t)),F.abs(sub(q(b.noon),t)))<=0?a:b)
 out.ruleInputs.geometry={latitude:str(lat),declination:active.declination_deg,declination_mode:'frozen_daily',source,frame,sine_error_bound}
 return {...out,source,frame,rotations,qualification:'Frozen daily SS reconstruction, not a certified continuous physical sunrise or apparent transit solver'}
}
module.exports={rotation,adapt,nativeSS}
