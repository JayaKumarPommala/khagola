'use strict'
// Generic exact event-relative window arithmetic. Named yoga conventions
// and durations are provided by each witness, never by the operator.
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs'),C=require('./rule-certainty.cjs')
const {Q,add,sub,mul,div,mod,cmp,str}=F
const POLICY='ordinary_27_sum_fixed_60_ghati_day'
const unavailable=reason=>({status:'unavailable',raw_match:null,reason})
function evaluate(c,o,d){
 const x=o.yogaTransit
 if(!x||c.day==null||!C.compatibleFrame(c)||c.longitudes?.sun==null||c.longitudes?.moon==null)return unavailable('explicit_compatible_yoga_transit_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('yogaTransit must be an object')
 if(x.policy!==POLICY||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.eventsComplete!==true||typeof x.source!=='string'||!x.source.trim()||x.status!=null&&x.status!=='determined')return unavailable('complete_exact_yoga_transit_required')
 if(!Number.isInteger(x.index)||x.index<0||x.index>=27)throw Error('invalid yoga index')
 const a=q(x.start),b=q(x.end),t=q(c.day)
 if(cmp(a,b)>=0)throw Error('invalid yoga transit order')
 const errors=[x.start_error_days,x.end_error_days,c.angular_error_deg?.sun,c.angular_error_deg?.moon].map(v=>q(v??'0'))
 if(errors.some(e=>cmp(e,Q(0))<0))throw Error('negative yoga uncertainty')
 if(errors.slice(0,2).some(e=>cmp(e,Q(0))!==0))return unavailable('exact_yoga_event_times_required')
 if(cmp(t,a)<0||cmp(t,b)>=0)return unavailable('outside_enclosing_yoga_transit')
 const sun=q(c.longitudes.sun),moon=q(c.longitudes.moon)
 if([sun,moon].some(v=>cmp(v,Q(0))<0||cmp(v,Q(360))>=0))throw Error('longitude outside full turn')
 const y=mod(add(sun,moon),Q(360)),ns=C.sectors(str(y),'40/3',str(add(errors[2],errors[3]))).indices
 if(ns.length!==1)return unavailable('unique_current_yoga_required')
 if(ns[0]!==x.index)throw Error('yoga transit conflicts with astronomical snapshot')
 const ghati=d.initial_ghati[x.index]
 if(!Number.isInteger(ghati)||ghati<0||ghati>60)throw Error('invalid yoga duration')
 const kind=d.full_indices?.includes(x.index)?'full':d.half_indices?.includes(x.index)?'first_half':ghati?'initial_ghati':'none'
 const end=kind==='full'?b:kind==='first_half'?add(a,div(sub(b,a),Q(2))):kind==='initial_ghati'?add(a,Q(ghati,60)):a
 if(cmp(end,b)>0)return unavailable('transit_shorter_than_fixed_window')
 return {status:'determined',raw_match:cmp(t,end)<0,yoga_index:x.index,window_kind:kind,window:kind==='none'?null:{start:str(a),end:str(end)},elapsed_days:str(sub(t,a)),span_days:str(sub(b,a)),duration_days:str(sub(end,a)),policy:POLICY,source_event:x.source,effective_match:null,effective_status:'unavailable',qualification:'Raw ordinary named yoga timing under explicit reconstruction; not a physical pata calculation or full activity judgement'}
}
module.exports={evaluate,POLICY}
