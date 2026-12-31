'use strict'
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const {Q,add,sub,cmp,str}=F
const POLICY='martanda_4_38_fixed_15_pala_each_side'
const nonblank=x=>typeof x==='string'&&!!x.trim()
const missing=reason=>({status:'unavailable',raw_match:null,reason})
function evaluate(c,o,d){
 const a=o.martandaGodhuli
 if(!a||a.policy!==POLICY||a.axis!==(c.day_axis??'model_day')||a.eventsComplete!==true||a.sunset==null||a.sunset_error_days==null||c.day==null||!nonblank(a.source))return missing('explicit_exact_sunset_evidence_required')
 const s=q(a.sunset),e=q(a.sunset_error_days),t=q(c.day)
 if(cmp(e,Q(0))<0)throw Error('negative sunset uncertainty')
 if(cmp(e,Q(0))!==0)return missing('exact_sunset_required')
 // Explicit enclosing cycle avoids matching an unrelated sunset event.
 if(a.start==null||a.end==null)return missing('enclosing_sunrise_cycle_required')
 const start=q(a.start),end=q(a.end)
 if(cmp(start,s)>=0||cmp(s,end)>=0||cmp(sub(end,start),Q(2))>0)throw Error('invalid enclosing cycle')
 if(cmp(t,start)<0||cmp(t,end)>=0)return missing('enclosing_sunrise_cycle_required')
 const lo=sub(s,Q(1,240)),hi=add(s,Q(1,240)),active=cmp(t,lo)>=0&&cmp(t,hi)<0
 if(cmp(lo,start)<0||cmp(hi,end)>0)return missing('complete_godhuli_window_not_enclosed')
 const id={policy:POLICY,axis:a.axis,start:str(start),sunset:str(s),end:str(end),instant:str(t)},detail={start:str(lo),end:str(hi),active,qualification:'Selected fixed-ghati Godhuli geometry; no general cancellation.'}
 if(d.component==='godhuli_window')return {status:'determined',raw_match:active,identity_input:id,source_event:a.source,...detail}
 if(!active)return {status:'determined',raw_match:false,identity_input:id,source_event:a.source,...detail}
 const valid=f=>f&&f.day!=null&&cmp(q(f.day),t)===0&&f.axis===a.axis&&f.status==='determined'&&nonblank(f.source)&&typeof f.value==='boolean'
 const x=valid(a.selected_scope)?a.selected_scope:null,y=valid(a.panchanga_shuddhi)?a.panchanga_shuddhi:null
 if(x?.value!==false&&y?.value!==false&&(!x||!y))return {...missing('independent_scope_and_panchanga_shuddhi_required'),...detail}
 return {status:'determined',raw_match:x?.value===true&&y?.value===true,identity_input:{...id,selected_scope:x?.value??null,panchanga_shuddhi:y?.value??null},source_event:{sunset:a.source,scope:x?.source??null,panchanga:y?.source??null},...detail}
}
module.exports={POLICY,evaluate}
