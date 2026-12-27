'use strict'
// Geometry consumes declared inputs. It never manufactures declination,
// sunrise, or transit from a mean-motion snapshot.
const F=require('./rational.cjs')
const {Q,parse,cmp,add,sub,div,mul,floor,str}=F
const unavailable=reason=>({status:'unavailable',reason})
function q(x){
 if(typeof x==='number'&&!Number.isSafeInteger(x))throw Error('use exact decimal or fraction strings')
 if(typeof x==='string'&&/^-?\d+\.\d+$/.test(x)){const [a,b]=x.split('.');return Q(BigInt(a+b),10n**BigInt(b.length))}
 return parse(x)
}
function interval(x){if(!x||typeof x!=='object')throw Error('interval required');const a=q(x.start),b=q(x.end);if(cmp(a,b)>=0)throw Error('nonpositive interval');return [a,b]}
function enclosingVara(day,sunrise,maxSpan='2'){
 if(day==null||sunrise==null)return unavailable('enclosing_sunrise_interval_required')
 const [a,b]=interval(sunrise),t=q(day)
 if(cmp(t,a)<0||cmp(t,b)>=0)return unavailable('birth_outside_enclosing_sunrise_interval')
 const span=q(maxSpan);if(cmp(span,Q(0))<=0)throw Error('invalid maximum sunrise span')
 if(cmp(sub(b,a),span)>0)return unavailable('sunrise_span_exceeds_profile_limit')
 if(!Number.isInteger(sunrise.weekday)||sunrise.weekday<0||sunrise.weekday>6||typeof sunrise.source!=='string'||!sunrise.source.trim())throw Error('sunrise weekday and provenance required')
 return {status:'determined',index:sunrise.weekday,basis:'supplied_enclosing_sunrise_interval',source:sunrise.source}
}
function proportional(day,daylight,names){
 if(day==null||daylight==null)return unavailable('daylight_boundaries_required')
 const [a,b]=interval(daylight),t=q(day)
 if(cmp(t,a)<0||cmp(t,b)>=0)return unavailable('outside_daylight')
 const width=div(sub(b,a),Q(15)),i=Number(floor(div(sub(t,a),width)))
 return {status:'determined',policy:'proportional_daylight_15',index:i,name:names[i],start:str(add(a,mul(Q(i),width))),end:str(add(a,mul(Q(i+1),width))),midpoint:str(div(add(a,b),Q(2))),basis:'equal_daylight_division_reconstruction'}
}
function real(v,label){const z=q(v),n=Number(z[0])/Number(z[1]);if(!Number.isFinite(n))throw Error('nonfinite '+label);return n}
function gnomon(input,thresholds,height){
 if(input==null)return unavailable('declared_equatorial_geometry_required')
 if(input.declination_mode!=='frozen_daily')return unavailable('continuous_provider_event_solver_required')
 if(typeof input.source!=='string'||!input.source.trim()||typeof input.frame!=='string'||!input.frame.trim())throw Error('geometry frame and provenance required')
 const lat=real(input.latitude,'latitude'),dec=real(input.declination,'declination')
 if(Math.abs(lat)>90||Math.abs(dec)>90)throw Error('geometry angle outside range')
 const error=input.sine_error_bound==null?null:real(input.sine_error_bound,'sine error bound')
 if(error===null)return unavailable('declared_sine_error_bound_required')
 if(error<0||error>1)throw Error('invalid sine error bound')
 // This is the stated numerical envelope bound, with a binary64 floor.
 // It is caller supplied, not an independently certified observational error.
 const e=Math.max(error,1e-12),rad=Math.PI/180,A=Math.sin(lat*rad)*Math.sin(dec*rad),B=(Math.abs(lat)===90||Math.abs(dec)===90)?0:Math.cos(lat*rad)*Math.cos(dec*rad)
 const lo=A-B,hi=A+B
 const rows=thresholds.map(s=>{
  const threshold=height/Math.hypot(height,s)
  const gapLo=lo-threshold,gapHi=hi-threshold
  let relation=null
  if(gapHi < -e)relation='always_below'
  else if(gapLo > e)relation='always_above'
  else if(gapLo < -e&&gapHi > e)relation='intersects'
  // Do not declare tangency/coincidence from rounded floating equality.
  const out={shadow_angula:s,status:relation?'determined':'underdetermined',evaluation_status:'computed',altitude_relation:relation,upper_gap_interval:[gapHi-e,gapHi+e],lower_gap_interval:[gapLo-e,gapLo+e]}
  if(relation==='intersects'&&input.crossing_angles===true){const h=Math.acos(Math.max(-1,Math.min(1,(threshold-A)/B)))/rad;out.hour_angle_estimates_deg=[-h,h];out.angle_status='approximate_not_timestamp'}
  return out
 })
 return {status:rows.every(r=>r.status==='determined')?'determined':'underdetermined',declination_mode:'frozen_daily',frame:input.frame,source:input.source,staff_angula:height,sine_error_bound:e,thresholds:rows,meridian_transit:unavailable('transit_timestamp_not_supplied'),basis:'division_free_sine_envelope_binary64'}
}
function shadowBrackets(day,input,names){
 if(day==null||input==null)return unavailable('ordered_shadow_crossings_required')
 // Only accept a complete attained sequence. Partial bridging is deliberately
 // not inferred, and exact tangencies carry zero duration.
 const [a,b]=interval(input),t=q(day),xs=input.crossings
 if(typeof input.source!=='string'||!input.source.trim())throw Error('shadow event provenance required')
 if(input.eventsComplete!==true||!Array.isArray(xs)||xs.length!==14)return unavailable('complete_fourteen_crossing_sequence_required')
 const cuts=[a,...xs.map(q),b]
 for(let i=1;i<cuts.length;i++){const c=cmp(cuts[i-1],cuts[i]);if(c>0||c===0&&i!==8)throw Error('unordered or coincident shadow boundaries')}
 if(cmp(t,a)<0||cmp(t,b)>=0)return unavailable('outside_daylight')
 for(let i=0;i<15;i++)if(cmp(t,cuts[i])>=0&&cmp(t,cuts[i+1])<0)return {status:'determined',policy:'atharvana_shadow_brackets',index:i,name:names[i],start:str(cuts[i]),end:str(cuts[i+1]),basis:'supplied_crossing_brackets_reconstruction',source:input.source,abhijit_zero_duration:cmp(cuts[7],cuts[8])===0}
 throw Error('shadow interval invariant')
}
module.exports={q,enclosingVara,proportional,gnomon,shadowBrackets}
