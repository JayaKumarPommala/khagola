'use strict'
// One physical day/night geometry helper; tables are supplied by witnesses.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),E=require('../muhurta-engine.cjs')
const {Q,add,sub,mul,div,cmp,floor,str}=F
const POLICY='explicit_exact_physical_cycle_sunrise_sunday_zero'
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
function cycle(c,o,x){
 if(!x||x.policy!==POLICY||x.eventsComplete!==true||x.status!=null&&x.status!=='determined'||x.axis!==(c.day_axis??'model_day')||typeof x.source!=='string'||!x.source.trim()||c.day==null||['start','sunset','end','start_error_days','sunset_error_days','end_error_days'].some(k=>x[k]==null))return null
 const a=q(x.start),s=q(x.sunset),b=q(x.end),t=q(c.day),errors=['start_error_days','sunset_error_days','end_error_days'].map(k=>q(x[k]))
 if(errors.some(v=>cmp(v,Q(0))<0))throw Error('negative event uncertainty')
 if(cmp(a,s)>=0||cmp(s,b)>=0)throw Error('invalid physical cycle')
 if(errors.some(v=>cmp(v,Q(0))!==0)||cmp(sub(b,a),Q(2))>0||cmp(t,a)<0||cmp(t,b)>=0)return null
 const sun=o.sunrise??c.sunrise
 if(!sun||sun.axis!==x.axis||typeof sun.source!=='string'||!sun.source.trim()||cmp(q(sun.start),a)!==0||cmp(q(sun.end),b)!==0)return null
 const w=E.weekday(c,o)
 if(!w)return null
 return {a,s,b,t,w:w[0],source:x.source,weekday_source:sun.source,axis:x.axis}
}
function slot(z,d){
 const day=cmp(z.t,z.s)<0,part=day?'day':'night',lo=day?z.a:z.s,hi=day?z.s:z.b,width=div(sub(hi,lo),Q(d.divisions)),index=Number(floor(div(sub(z.t,lo),width))),ordinal=index+1,target=d.slots[z.w]
 return {status:'determined',raw_match:part===d.part&&ordinal===target,part,ordinal,target_ordinal:target,slot_start:str(add(lo,mul(width,Q(index)))),slot_end:str(add(lo,mul(width,Q(index+1)))),identity_input:{policy:POLICY,part,ordinal,weekday:z.w,divisions:d.divisions},source_event:{cycle:z.source,weekday:z.weekday_source}}
}
function gulika(z){
 const table=[26,22,18,14,10,6,2],d=table[z.w],n=table[(z.w+4)%7],day=str(add(z.a,mul(sub(z.s,z.a),Q(d,30)))),night=str(add(z.s,mul(sub(z.b,z.s),Q(n,30))))
 return {status:'determined',value:{day,night},day_offset_thirtieths:d,night_offset_thirtieths:n,axis:z.axis,identity_input:{policy:POLICY,weekday:z.w,start:str(z.a),sunset:str(z.s),end:str(z.b)},source_event:{cycle:z.source,weekday:z.weekday_source},qualification:'1952 commentary onset instants only; no adverse interval or Gulika rising sign computed.'}
}
function evaluate(c,o,d){
 const z=cycle(c,o,d.component==='gulika'?o.padaviGulika:o.malaPhysicalCycle)
 if(!z)return missing('complete_compatible_exact_physical_cycle_and_weekday_required')
 return d.component==='gulika'?gulika(z):slot(z,d)
}
module.exports={POLICY,cycle,slot,gulika,evaluate}
