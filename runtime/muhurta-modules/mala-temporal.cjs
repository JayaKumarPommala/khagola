'use strict'
// Mālā 2.39, 49–53, 60–62; exact time contracts, no inferred event generation.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),E=require('../muhurta-engine.cjs'),C=require('../rule-certainty.cjs'),I=require('../martanda-intervals.cjs'),P=require('./consolidated-source-time.cjs')
const {Q,add,sub,mul,div,cmp,str}=F
const VISHTI=[7,14,21,28,35,42,49,56],FACE=[1,2,3,4,4,3,2,1],TAIL=[4,1,2,3,3,2,1,4]
const REALM=['heaven','heaven','heaven','human','human','underworld','underworld','heaven','underworld','underworld','human','human']
const FIXED='mala_2_39_fixed_ghati_from_tithi_start',SEGMENT='mala_2_53_normalized_30_ghati_bhadra'
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
function collapse(xs){
 const values=[...new Set(xs.flatMap(v=>v.value===null?[false,true]:[v.value]))]
 if(values.length===1)return known(values[0])
 return unknown('material_temporal_or_angular_alternatives',xs.some(v=>v.value===null&&v.status==='unavailable')?'unavailable':'underdetermined')
}
function bounds(c,x,policy,admitted){
 if(!x||typeof x!=='object'||Array.isArray(x)||x.policy!==policy||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.eventsComplete!==true||x.status!=null&&x.status!=='determined'||!nonblank(x.source)||c.day==null||x.start==null||x.end==null||x.start_error_days==null||x.end_error_days==null)return null
 const a=q(x.start),b=q(x.end),t=q(c.day),err=[q(x.start_error_days),q(x.end_error_days)]
 if(cmp(a,b)>=0||err.some(v=>cmp(v,Q(0))<0))throw Error('invalid Mālā event interval')
 if(err.some(v=>cmp(v,Q(0))!==0)||cmp(t,a)<0||cmp(t,b)>=0||admitted.length!==1||x.index!==admitted[0])return null
 return {a,b,t,source:x.source,index:x.index}
}
function result(v,identity,source,detail={}){
 return {status:v.status,raw_match:v.value,possible:v.value===null?[false,true]:[v.value],...(v.reason?{reason:v.reason}:{}),identity_input:v.status==='determined'?identity:null,source_event:source,...detail}
}
function evaluate(c,o,d){
 if(!C.compatibleFrame(c))return missing('compatible_frame_required')
 if(d.component==='visha_interval'){
  const x=o.malaNakshatraInterval,n=C.nakshatras(c)
  const z=n&&bounds(c,x,'mala_2_60_62_scaled_nakshatra_transit',n)
  if(!z)return missing('exact_matching_nakshatra_transit_required')
  const r=I.vishaTransit(c,x,d)
  return {...r,identity_input:r.status==='determined'?{policy:x.policy,index:x.index,start:r.start,end:r.end,instant:str(z.t)}:null}
 }
 if(d.component==='randhra_relief'){
  const ts=E.monthlyTithis(c)
  if(!ts)return missing('current_tithi_required')
  if(ts.every(t=>!d.initial_ghati[t%15]))return result(known(false),{policy:FIXED,tithis:ts},null)
  const z=bounds(c,o.malaTithiInterval,FIXED,ts)
  if(!z)return missing('exact_matching_tithi_transit_required')
  const k=d.initial_ghati[z.index%15],cut=add(z.a,Q(k,60)),v=known(k>0&&cmp(z.t,cut)>=0)
  return result(v,{policy:FIXED,tithi:z.index,start:str(z.a),end:str(z.b),instant:str(z.t)},z.source,{initial_ghati:k,relief_start:str(cut),qualification:'Fixed normalized civil-day ghati; no relief beyond enclosing transit.'})
 }
 const hs=E.halfTithis(c)
 if(!hs)return missing('current_half_tithi_required')
 const moon=C.lunarRashis(c)
 if(d.component==='bhadra_realm'){
  const labels=[...new Set(hs.flatMap(h=>!VISHTI.includes(h)?['absent']:moon?moon.map(s=>REALM[s]):['human','heaven','underworld']))]
  const status=labels.length===1?'determined':!moon?'unavailable':'underdetermined'
  return {status,value:status==='determined'?labels[0]:null,possible:labels,identity_input:status==='determined'?{half_tithi:hs,moon_signs:moon}:null,source_event:c.source_provenance??null}
 }
 if(hs.every(h=>!VISHTI.includes(h)))return result(known(false),{half_tithi:hs},null)
 if(d.component==='bhadra_realm_relief'){
  const v=collapse(hs.flatMap(h=>!VISHTI.includes(h)?[known(false)]:moon?moon.map(s=>known(REALM[s]!=='human')):[unknown('current_moon_sign_required')]))
  return result(v,{half_tithi:hs,moon_signs:moon},c.source_provenance??null)
 }
 if(['bhadra_day_night','bhadra_midday'].includes(d.component)){
  const z=P.cycle(c,o,o.malaPhysicalCycle),part=z?(cmp(z.t,z.s)<0?'day':'night'):null,mid=z?div(add(z.a,z.s),Q(2)):null
  const v=collapse(hs.map(h=>!VISHTI.includes(h)?known(false):d.component==='bhadra_midday'&&h%2===1?known(false):!z?unknown('exact_physical_cycle_required'):known(d.component==='bhadra_day_night'?(h%2===0?part==='night':part==='day'):part==='day'&&cmp(z.t,mid)>=0)))
  return result(v,{half_tithi:hs,policy:d.component,part,midday:mid?str(mid):null,instant:z?str(z.t):null},z?.source??null,{physical_part:part,midday:mid?str(mid):null})
 }
 const z=bounds(c,o.malaBhadraInterval,SEGMENT,hs)
 if(!z)return missing('exact_matching_bhadra_transit_required')
 const i=VISHTI.indexOf(z.index),span=sub(z.b,z.a),quarter=div(span,Q(4)),face=d.component==='bhadra_face'
 if(i<0)return result(known(false),{half_tithi:hs},z.source)
 const k=face?FACE[i]:TAIL[i],a=face?add(z.a,mul(quarter,Q(k-1))):sub(add(z.a,mul(quarter,Q(k))),mul(span,Q(3,30))),b=face?add(a,mul(span,Q(5,30))):add(z.a,mul(quarter,Q(k)))
 return result(known(cmp(z.t,a)>=0&&cmp(z.t,b)<0),{policy:SEGMENT,index:z.index,start:str(a),end:str(b),instant:str(z.t)},z.source,{quarter:k,start:str(a),end:str(b),qualification:'Selected normalized 30-ghati transit; half-open face or tail interval.'})
}
module.exports={evaluate,VISHTI,FACE,TAIL,REALM,FIXED,SEGMENT}
