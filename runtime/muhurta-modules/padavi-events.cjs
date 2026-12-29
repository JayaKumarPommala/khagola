'use strict'
// Explicit sunrise-day reconstruction of the 1952 Malayalam annotation.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const {Q,cmp,sub,str}=F
const POLICY='visible_eclipse_day_and_next_two_sunrise_days'
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function evaluate(c,o){
 const x=o.padaviEclipse
 if(!x||c.day==null)return missing('explicit_eclipse_and_sunrise_days_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('padaviEclipse must be an object')
 if(x.policy!==POLICY||x.axis!==(c.day_axis??'model_day')||!['solar','lunar'].includes(x.kind)||x.visible!==true||x.eventsComplete!==true||typeof x.source!=='string'||!x.source.trim()||x.status!=null&&x.status!=='determined')return missing('visible_eclipse_complete_exact_days_required')
 if(!Array.isArray(x.sunrises)||x.sunrises.length!==4||x.time==null)return missing('four_exact_sunrise_boundaries_required')
 const errors=[x.event_error_days??'0',...(x.sunrise_error_days??['0','0','0','0'])]
 if(!Array.isArray(x.sunrise_error_days??[])||errors.length!==5)throw Error('four sunrise error bounds required')
 if(errors.some(e=>cmp(q(e),Q(0))<0))throw Error('negative event uncertainty')
 if(errors.some(e=>cmp(q(e),Q(0))!==0))return missing('exact_event_and_sunrise_times_required')
 const b=x.sunrises.map(q),t=q(c.day),e=q(x.time)
 if(b.slice(1).some((v,i)=>cmp(v,b[i])<=0||cmp(sub(v,b[i]),Q(2))>0))throw Error('ordered consecutive sunrise days required')
 if(cmp(e,b[0])<0||cmp(e,b[1])>=0)throw Error('eclipse must belong to first sunrise day')
 const i=b.slice(0,3).findIndex((v,j)=>cmp(t,v)>=0&&cmp(t,b[j+1])<0)
 if(i>=0&&c.sunrise&&(cmp(q(c.sunrise.start),b[i])!==0||cmp(q(c.sunrise.end),b[i+1])!==0))throw Error('eclipse calendar conflicts with shared sunrise')
 return {status:'determined',raw_match:i>=0,day_ordinal:i<0?null:i+1,start:str(b[0]),end:str(b[3]),elapsed_days:str(sub(t,b[0])),event_offset_days:str(sub(e,b[0])),sunrise_offsets_days:b.map(v=>str(sub(v,b[0]))),event_kind:x.kind,source_event:x.source,policy:POLICY,effective_match:null,effective_status:'unavailable',qualification:'Raw day membership for the single supplied visible eclipse; other events and all exceptions unevaluated'}
}
module.exports={evaluate,POLICY}
