'use strict'
// Continuous geometric reconstruction on the native SS mean-solar rotation.
// Binary64 trig, exact rational time/phase reduction. Bounds are conditional
// on the declared numerical envelope, not physical ephemeris accuracy.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {createSS}=require('./ss-luminaries.cjs')
const {adapt}=require('./observer-geometry.cjs')
const {Q,add,sub,mul,div,cmp,floor,mod,str}=F
const RAD=Math.PI/180,TURN=Q(360),SCALE=1000000
const real=x=>{const [n,d]=q(x),v=Number(n)/Number(d);if(!Number.isFinite(v))throw Error('nonfinite geometry value');return v}
const norm=x=>(x%360+360)%360,signed=x=>norm(x+180)-180
const midpoint=(a,b)=>div(add(a,b),Q(2))
const unavailable=reason=>({status:'unavailable',reason})
function coordinates(lat,lon){
 const a=real(lat),b=real(lon)
 if(Math.abs(a)>90||Math.abs(b)>180)throw Error('observer outside range')
 return [a,b]
}
function validate(g){
 if(!g||typeof g!=='object'||Array.isArray(g)||g.model!=='ss-continuous')throw Error('explicit continuous SS geometry configuration required')
 if(Object.keys(g).some(k=>!['model','witness','ayanaSign','sine_error_bound','angle_error_deg','tolerance_days','budget','scope','horizon_altitude_deg'].includes(k)))throw Error('unknown continuous observer option')
 if(!['GRETIL_NUMBER_WORDS','RANGANATHA_RECURRENCE'].includes(g.witness)||![1,-1].includes(g.ayanaSign))throw Error('explicit SS witness and ayana sign required')
 const e=real(g.sine_error_bound??'1/100000000'),ae=real(g.angle_error_deg??'1/10000000'),tol=q(g.tolerance_days??'1/86400'),budget=g.budget??50000,alt=real(g.horizon_altitude_deg??'0')
 if(e<0||e>0.01||ae<0||ae>0.1||cmp(tol,Q(1,8640000))<0||cmp(tol,Q(1,144))>0||!Number.isSafeInteger(budget)||budget<100||budget>200000||Math.abs(alt)>5||!['full','lagna'].includes(g.scope??'full'))throw Error('invalid observer numerical envelope or budget')
 return {e:Math.max(e,1e-12)+3*Math.max(ae,1e-10)*RAD,ae:Math.max(ae,1e-10),tol,budget,alt,scope:g.scope??'full'}
}
// Geometric horizon intersection. Eastward branch is checked explicitly,
// including at high latitudes where the naive atan2 branch can set.
function ascendant({latitude,theta,obliquity,ayana='0',angle_error_deg='1/10000000'}){
 const phi=real(latitude),th=real(theta),eps=real(obliquity),aya=real(ayana),e=real(angle_error_deg)
 if(Math.abs(phi)>90||eps<=0||eps>=90||e<0||e>0.1)throw Error('invalid ascendant geometry')
 if(Math.abs(phi)===90)return unavailable('polar_east_direction_degenerate')
 const p=phi*RAD,t=norm(th)*RAD,z=eps*RAD
 const a=Math.cos(p)*Math.cos(t),b=Math.cos(p)*Math.sin(t)*Math.cos(z)+Math.sin(p)*Math.sin(z)
 const h=Math.hypot(a,b),err=6*Math.max(e,1e-10)*RAD+1e-12
 if(h<=err)return {status:'underdetermined',reason:'ecliptic_horizon_coincidence_or_near_degeneracy'}
 let l=Math.atan2(a,-b),east=-Math.cos(l)*Math.sin(t)+Math.sin(l)*Math.cos(z)*Math.cos(t)
 const lerr=Math.asin(Math.min(1,err/h)),eastErr=lerr+3*e*RAD+1e-12
 if(Math.abs(east)<=eastErr)return {status:'underdetermined',reason:'east_west_branch_not_stable'}
 if(east<0){l+=Math.PI;east=-east}
 const tropical=norm(l/RAD),sidereal=norm(tropical-aya),units=Math.floor(sidereal*SCALE)
 const bound=Math.ceil((lerr/RAD+e+1/SCALE)*SCALE)
 const residual=a*Math.cos(l)+b*Math.sin(l)
 return {status:'determined',longitude_deg:str(Q(units,SCALE)),tropical_longitude_deg:tropical,angular_error_deg:str(Q(bound,SCALE)),east_component:east,horizon_residual:residual,basis:'eastern_ecliptic_horizon_intersection',certainty_basis:'declared_input_and_numerical_envelope_not_observational_accuracy'}
}
function makeClock({epoch_julian_date,latitude,longitude,witness,ayanaSign}){
 const epoch=q(epoch_julian_date),[phi]=coordinates(latitude,longitude),offset=div(q(longitude),Q(360)),ss=createSS(witness)
 const cp=Math.abs(phi)===90?0:Math.cos(phi*RAD),sp=Math.sin(phi*RAD),cache=new Map()
 function at(day){
  const d=q(day),key=str(d);if(cache.has(key))return cache.get(key)
  const g=ss.geometry(key,ayanaSign),local=add(add(epoch,d),offset)
  // JD integer is local mean noon. Native mean Sun is already sayana.
  const theta=real(str(mod(add(g.meanSun,mul(mod(local,Q(1)),TURN)),TURN)))
  const l=real(str(g.sun))*RAD,e=real(str(g.obliquity))*RAD,th=theta*RAD
  const x=Math.cos(l),y=Math.sin(l)*Math.cos(e),z=Math.sin(l)*Math.sin(e)
  const ra=norm(Math.atan2(y,x)/RAD),dec=Math.asin(Math.max(-1,Math.min(1,z)))/RAD
  const out={theta,ra,declination_deg:dec,ayana_deg:str(g.ayana),obliquity_deg:str(g.obliquity),hour_angle_deg:signed(theta-ra),altitude_sine:sp*z+cp*(x*Math.cos(th)+y*Math.sin(th)),rotation_derivative:cp*(-x*Math.sin(th)+y*Math.cos(th)),latitude_deg:str(q(latitude))}
  cache.set(key,out);return out
 }
 return {at,epoch,offset,cache,latitude:phi,weekdayAt:day=>Number(mod(Q(floor(add(add(add(epoch,q(day)),offset),Q(1,2)))+1n),Q(7))[0])}
}
function bracket(l,r){
 return {lower:str(l),upper:str(r),midpoint:str(midpoint(l,r))}
}
// Upper/lower meridian crossings: unwrapped hour angle is increasing
// (native rotation >360 deg/day; solar RA speed <2 deg/day).
function transit(clock,center,kind,o){
 let l=sub(center,Q(1,8)),r=add(center,Q(1,8))
 const f=t=>signed(clock.at(str(t)).hour_angle_deg-(kind==='lower'?180:0)),e=4*o.ae+1e-9
 if(!(f(l)<-e&&f(r)>e))return {status:'underdetermined',reason:'transit_bracket_not_established'}
 while(cmp(sub(r,l),o.tol)>0){
  const m=midpoint(l,r),v=f(m)
  if(v < -e)l=m
  else if(v>e)r=m
  else{
   // H' >= 358 deg/day. Retain the entire possible root interval.
   const pad=q((2*e/358+1e-12).toFixed(15)),a=sub(m,pad),b=add(m,pad)
   if(cmp(a,l)>0)l=a;if(cmp(b,r)<0)r=b;break
  }
 }
 return {status:'determined',kind,...bracket(l,r),unique_root_conditional:true}
}
// All candidate cells not excluded by |f(mid)| > L*r+error are retained.
// f=sin(alt)-threshold, |f'|<7 per day by solar vector and rotation bounds.
// The rotation-only derivative plus a conservative solar-vector derivative
// interval certifies monotonicity of each merged candidate when possible.
function crossings(clock,start,end,threshold,o,counter){
 const cells=[],stack=[[start,end]],L=7
 const f=t=>clock.at(str(t)).altitude_sine-threshold
 while(stack.length){
  if(++counter.examined>o.budget)return {status:'underdetermined',relation:null,reason:'observer_search_budget_exhausted'}
  const [a,b]=stack.pop(),m=midpoint(a,b),radius=real(str(div(sub(b,a),Q(2)))),v=f(m)
  if(Math.abs(v)>L*radius+o.e)continue
  if(cmp(sub(b,a),o.tol)<=0){cells.push([a,b]);continue}
  stack.push([m,b],[a,m])
 }
 const merged=[]
 for(const c of cells){const p=merged.at(-1);if(p&&cmp(p[1],c[0])===0)p[1]=c[1];else merged.push(c.slice())}
 const candidates=merged.map(([a,b])=>{
  const m=midpoint(a,b),rad=real(str(div(sub(b,a),Q(2)))),p=clock.at(str(m))
  const d=p.rotation_derivative*2*Math.PI
  // theta' within 0.02 rad/day of 2pi; solar unit vector speed <0.02.
  // rotation derivative variation <= 50/day^2 over candidate; use 0.05
  // absolute derivative margin for theta rate, solar motion and trig envelope.
  const margin=50*rad+0.05+10*o.e+10*o.ae*RAD
  const direction=d>margin?'rising':d< -margin?'setting':null
  const va=f(a),vb=f(b),sign=va < -o.e&&vb>o.e?'rising':va>o.e&&vb< -o.e?'setting':null
  return {...bracket(a,b),direction,root_status:direction&&direction===sign?'unique_crossing_conditional':'possible_tangency_or_unresolved'}
 })
 if(!candidates.length)return {status:'determined',relation:f(midpoint(start,end))>0?'always_above':'always_below',candidates:[],root_cover_complete:true}
 const good=candidates.length===2&&candidates[0].direction==='rising'&&candidates[1].direction==='setting'&&candidates.every(x=>x.root_status==='unique_crossing_conditional')
 return good?{status:'determined',relation:'intersects',morning:candidates[0],afternoon:candidates[1],candidates,root_cover_complete:true}:{status:'underdetermined',relation:null,candidates,root_cover_complete:true,reason:'crossing_sequence_not_certified'}
}
function nativeSS(input){
 const o=validate({...input.config,model:'ss-continuous'}),g=input.config
 const clock=makeClock({...input,witness:g.witness,ayanaSign:g.ayanaSign}),t=q(input.day),p=clock.at(str(t))
 const lagna=ascendant({latitude:input.latitude,theta:p.theta.toFixed(12),obliquity:p.obliquity_deg,ayana:p.ayana_deg,angle_error_deg:o.ae.toFixed(15)})
 const source='SS continuous solar vector; native mean-solar rotation reconstruction',frame='native_ss_sayana'
 const base={status:'computed',mode:'continuous',source,frame,rotation_basis:'native_mean_solar_rotation_not_modern_ut1',lagna,instant:p,qualification:'Continuous spherical geometric reconstruction, conditional numerical bounds; not modern observed sky, UT1 or atmospheric prediction'}
 if(o.scope==='lagna')return {...base,sunrise:unavailable('not_requested'),daylight:unavailable('not_requested'),shadow:unavailable('not_requested'),ruleInputs:{},rotations:[],evaluations:clock.cache.size}
 const local=add(add(clock.epoch,t),clock.offset),jdn=floor(add(local,Q(1,2))),noon=sub(sub(Q(jdn),clock.epoch),clock.offset)
 const lows=Array.from({length:4},(_,i)=>transit(clock,add(noon,Q(2*i-3,2)),'lower',o))
 const counter={examined:0},rotations=[]
 for(let i=0;i<3;i++){
  const c=add(noon,Q(i-1)),upper=transit(clock,c,'upper',o),a=lows[i],b=lows[i+1]
  if(a.status!=='determined'||b.status!=='determined'||upper.status!=='determined'){rotations.push({noon:str(c),transit:upper,horizon:unavailable('transit_bracket_required'),thresholds:[]});continue}
  // Search extended bracket, reject any crossing that overlaps uncertain
  // lower-transit boundary. This keeps adjacent rotations independent.
  const search=threshold=>{
   const r=crossings(clock,q(a.lower),q(b.upper),threshold,o,counter)
   if(r.relation==='intersects'&&(cmp(q(r.morning.lower),q(a.upper))<=0||cmp(q(r.afternoon.upper),q(b.lower))>=0))return {...r,status:'underdetermined',relation:null,reason:'crossing_overlaps_rotation_boundary'}
   return r
  }
  const horizon=search(Math.sin(o.alt*RAD)),thresholds=[96,60,12,6,5,4,3].map(s=>({shadow_angula:s,...search(12/Math.hypot(12,s))}))
  rotations.push({noon:upper.midpoint,transit:upper,lower_transit:a,next_lower_transit:b,horizon,thresholds,declination_mode:'continuous'})
 }
 const out=adapt(str(t),rotations,{source,axis:'model_day',weekdayAt:clock.weekdayAt})
 // The old gnomon rule explicitly expects frozen declination. Do not pass
 // continuous snapshots as frozen; shadow/daylight inputs remain available.
 return {...base,...out,qualification:base.qualification,rotations,evaluations:clock.cache.size,examined_cells:counter.examined,horizon_altitude_deg:o.alt,sine_error_bound:o.e,angle_error_deg:o.ae,tolerance_days:str(o.tol)}
}
module.exports={validate,ascendant,makeClock,transit,crossings,nativeSS}
