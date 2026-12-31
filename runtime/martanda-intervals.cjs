'use strict'
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs'),C=require('./rule-certainty.cjs')
const {Q,add,sub,mul,cmp,str}=F
const {classifyLunation}=require('./provider-audit.cjs')
const missing=reason=>({status:'unavailable',reason})
function observed(c,x,label){
 if(!x||c.day==null)return null
 if(typeof x!=='object'||Array.isArray(x)||x.axis!==(c.day_axis??'model_day')||typeof x.source!=='string'||!x.source.trim())throw Error(label+' requires same time axis and source')
 const a=q(x.start),b=q(x.end),t=q(c.day)
 if(cmp(a,b)>=0)throw Error(label+' requires ordered boundaries')
 return cmp(t,a)>=0&&cmp(t,b)<0?{a,b,t}:null
}
function visha(c,o,d){return vishaTransit(c,o.martandaNakshatraInterval,d)}
function vishaTransit(c,x,d){
 const z=observed(c,x,'nakshatra interval')
 if(!z)return missing('enclosing_nakshatra_transit_required')
 if(x.frame!==c.frame||!C.compatibleFrame(c)||!Number.isInteger(x.index)||x.index<0||x.index>26)return missing('compatible_nakshatra_interval_required')
 const n=C.nakshatras(c)
 if(!n||n.length!==1||n[0]!==x.index)return missing('unique_matching_nakshatra_required')
 if(x.eventsComplete!==true)return missing('complete_nakshatra_transit_required')
 const k=d.table[x.index],w=d.width_nadika
 if(!Number.isInteger(k)||!Number.isInteger(w)||k<0||w<=0||k+w>60)throw Error('invalid visha table')
 const span=sub(z.b,z.a),a=add(z.a,mul(span,Q(k,60))),b=add(a,mul(span,Q(w,60)))
 return {status:'determined',raw_match:cmp(z.t,a)>=0&&cmp(z.t,b)<0,start:str(a),end:str(b),duration_days:str(sub(b,a)),nakshatra_index:x.index,source_event:x.source,basis:'supplied_transit_scaled_sixtieths',effective_match:null,effective_status:'unavailable'}
}
function lunation(c,o){
 const x=o.martandaLunation,z=observed(c,x,'lunation')
 if(!z)return missing('enclosing_lunation_required')
 if(x.month_basis!=='amanta'||x.boundary_policy!=='start_inclusive_end_exclusive')return missing('explicit_amanta_ingress_policy_required')
 if(x.eventsComplete!==true)return missing('complete_ingress_events_required')
 if(!Array.isArray(x.ingresses))throw Error('ingresses must be an array')
 const r=classifyLunation({start:str(z.a),end:str(z.b),ingresses:x.ingresses.map(v=>str(q(v))),eventsComplete:true})
 if(r.count>2)return missing('outside_textual_ingress_count_domain')
 return {...r,value:r.count===0?'adhika':r.count===1?'ordinary':'kshaya',source_event:x.source,basis:'supplied_amanta_lunation_ingress_count'}
}
const DAY_NIGHT_POLICY='proportional_day_night_15'
function dayNight(c,o,d){
 const x=o.martandaDayNight
 if(!x||c.day==null)return missing('explicit_physical_day_night_required')
 if(x.policy!==DAY_NIGHT_POLICY||x.eventsComplete!==true||x.status!=null&&x.status!=='determined')return missing('complete_exact_day_night_policy_required')
 const z=observed(c,x,'physical day/night cycle')
 if(!z)return missing('enclosing_physical_day_night_cycle_required')
 const s=q(x.sunset)
 if(cmp(s,z.a)<=0||cmp(s,z.b)>=0)throw Error('sunset outside physical cycle')
 if(cmp(sub(z.b,z.a),Q(2))>0)return missing('physical_cycle_exceeds_profile_limit')
 const errors=['start_error_days','sunset_error_days','end_error_days'].map(k=>q(x[k]??'0'))
 if(errors.some(e=>cmp(e,Q(0))<0))throw Error('negative event error')
 if(errors.some(e=>cmp(e,Q(0))!==0))return missing('exact_physical_event_times_required')
 if(c.sunrise&&(cmp(q(c.sunrise.start),z.a)!==0||cmp(q(c.sunrise.end),z.b)!==0))throw Error('physical cycle conflicts with shared sunrise')
 const isDay=cmp(z.t,s)<0,part=isDay?'day':'night',names=d[part]
 if(!Array.isArray(names)||names.length!==15)throw Error('invalid 15-slot profile')
 const r=require('./rule-geometry.cjs').proportional(c.day,{start:isDay?str(z.a):str(s),end:isDay?str(s):str(z.b)},names)
 return {...r,value:r.name,part,policy:DAY_NIGHT_POLICY,ordinal:r.index+1,source_event:x.source,axis:x.axis,basis:'proportional_physical_half_15_reconstruction'}
}
module.exports={visha,vishaTransit,lunation,dayNight,DAY_NIGHT_POLICY}
