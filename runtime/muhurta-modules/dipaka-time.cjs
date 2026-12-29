'use strict'
// Dīpaka's temporal and modular conventions; no additional astronomical clock.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),DV=require('../dipaka-vara.cjs')
const {Q,add,sub,mul,div,cmp,floor,str}=F
const missing=reason=>({status:'unavailable',reason})
const HORA='fixed_60_ghati_day_from_dipaka_vara',GANDANTA='fixed_60_ghati_day_exact_star_transit',PANCAKA='completed_month_tithis_plus_one_based_lagna'
const source=x=>typeof x==='string'&&x.trim().length>0
function horaState(c,o){
 if(o.horaPolicy!==HORA)return missing('explicit_hora_policy_required')
 const v=DV.resolve(c,o);if(v.status!=='determined')return v
 const a=q(v.start),b=q(v.end),t=q(c.day)
 // No silent rescaling or a twenty-fifth hora on a nonuniform shifted day.
 if(cmp(sub(b,a),Q(1))!==0)return missing('fixed_24_hora_requires_unit_shifted_day')
 const i=Number(floor(mul(sub(t,a),Q(24))))
 if(i<0||i>23)throw Error('hora index outside enclosing day')
 return {status:'determined',weekday:v.index,index:i,start:str(add(a,Q(i,24))),end:str(add(a,Q(i+1,24))),day_start:v.start,day_end:v.end,axis:o.dipakaVara.axis,source_event:v.source,policy:HORA}
}
function hora(c,o,d){
 const z=horaState(c,o);if(z.status!=='determined')return z
 const lord=d.order[(d.weekday_start[z.weekday]+z.index)%7]
 return {...z,value:lord,ordinal:z.index+1,duration_days:'1/24',duration_ghati:'5/2',traditional_class:d.preferred.includes(lord)?'preferred':'ordinary',basis:'fixed_duration_from_shifted_weekday'}
}
function pancakaInput(c,o){
 const x=o.dipakaPancaka
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit pancaka input required')
 if(x.policy!==PANCAKA||!['amanta','purnimanta'].includes(x.month_basis)||!C.compatibleFrame(c)||x.frame!==c.frame||!source(x.tithi_source)||!source(x.lagna_source)||x.status!=null&&x.status!=='determined')return null
 if(!Number.isInteger(x.completed_tithis)||x.completed_tithis<0||x.completed_tithis>29||!Number.isInteger(x.lagna_ordinal)||x.lagna_ordinal<1||x.lagna_ordinal>12)throw Error('completed month tithis 0..29 and lagna ordinal 1..12 required')
 // Cross-check an available common lunar phase; no month ownership inference from a weekday.
 const p=c.phase
 if(p?.status==='unavailable')return null
 if(p){
  const allowed=C.tithis(c)
  if(!allowed)return null
  let monthly
  if(p.elongation_deg!=null)monthly=C.sectors(p.elongation_deg,'12',C.phaseError(c)).indices
  else if(Number.isInteger(p.half_tithi_index))monthly=[Math.floor(p.half_tithi_index/2)]
  if(!monthly||monthly.length!==1)return null
  const expected=(monthly[0]+(x.month_basis==='purnimanta'?15:0))%30
  if(expected!==x.completed_tithis)throw Error('completed month tithi count conflicts with supplied phase and month basis')
 }
 return {completed_tithis:x.completed_tithis,lagna_ordinal:x.lagna_ordinal,month_basis:x.month_basis,frame:x.frame}
}
function pancaka(c,o,d){
 const x=pancakaInput(c,o)
 if(!x)return missing('explicit_completed_tithi_and_lagna_required')
 const remainder=(x.completed_tithis+x.lagna_ordinal)%9
 const label=d.labels[remainder]
 const act=(o.activity??c.activity)?.id
 const excluded=Object.hasOwn(d.activity_remainders,act)?remainder===d.activity_remainders[act]:null
 return {status:'determined',value:label,remainder,...x,policy:PANCAKA,tithi_source:o.dipakaPancaka.tithi_source,lagna_source:o.dipakaPancaka.lagna_source,activity:act??null,activity_raw_exclusion:excluded,activity_status:excluded===null?'unavailable':'determined',effective_match:null,effective_status:'unavailable'}
}
function gandantaState(c,o,d){
 const x=o.dipakaGandanta
 if(x==null||c.day==null)return missing('explicit_enclosing_star_transit_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit star transit object required')
 if(x.policy!==GANDANTA||x.axis!==(c.day_axis??'model_day')||x.frame!==c.frame||!C.compatibleFrame(c)||x.convention!=='equal_sidereal_27_no_abhijit_v1'||!source(x.source)||x.eventsComplete!==true||x.status!=null&&x.status!=='determined')return missing('complete_compatible_exact_star_transit_required')
 if(!Number.isInteger(x.index)||x.index<0||x.index>26)throw Error('invalid transit star index')
 const a=q(x.start),b=q(x.end),t=q(c.day),ea=q(x.start_error_days??'0'),eb=q(x.end_error_days??'0')
 if(cmp(ea,Q(0))<0||cmp(eb,Q(0))<0)throw Error('negative event uncertainty')
 if(cmp(a,b)>=0)throw Error('invalid star transit order')
 if(cmp(ea,Q(0))!==0||cmp(eb,Q(0))!==0)return missing('exact_star_event_times_required')
 if(cmp(t,a)<0||cmp(t,b)>=0)return missing('outside_enclosing_star_transit')
 const ns=C.nakshatras(c)
 if(!ns||ns.length!==1)return missing('unique_current_star_required')
 if(ns[0]!==x.index)throw Error('star transit conflicts with canonical snapshot')
 const before=d.ending_stars.includes(x.index),after=d.starting_stars.includes(x.index),width=Q(1,30)
 if((before||after)&&cmp(sub(b,a),width)<0)return missing('transit_shorter_than_gandanta_window')
 const lo=before?sub(b,width):after?a:null,hi=before?b:after?add(a,width):null
 const active=lo!==null&&cmp(t,lo)>=0&&cmp(t,hi)<0
 return {status:'determined',raw_match:active,star_index:x.index,side:before?'before_junction':after?'after_junction':'none',window:lo===null?null:{start:str(lo),end:str(hi)},duration_ghati:lo===null?null:2,axis:x.axis,policy:GANDANTA,source_event:x.source,effective_match:null,effective_status:'unavailable'}
}
module.exports={hora,horaState,pancaka,pancakaInput,gandantaState,HORA,PANCAKA,GANDANTA}
