'use strict'
// Marriage 29, 1897 pp.61–62. Completed bright-first monthly tithis.
// Scope: source-listed alternatives only, not a complete Lagna strength.
const B=require('../muhurta-bala-operators.cjs'),E=require('../muhurta-engine.cjs'),F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),I=require('../martanda-intervals.cjs')
const POLICY='martanda_4_29_completed_bright_first_tithis'
const LABELS=Object.freeze(['none','mrtyu','agni','none','raja','none','chora','none','roga'])
const ACTIVITIES=['vedic_study','naming','cradle_rite','ear_rite','ploughing','dancing','travel','coronation','new_clothes','marriage','house_building','pillar_raising','house_entry','sacred_fire','annaprashana','choula','aksharambha','upanayana','service']
const HOUSE_WORK=['house_building','pillar_raising','house_entry']
const CONTEXT=Object.freeze({roga:{weekdays:[0],activities:['upanayana'],part:'night'},agni:{weekdays:[2],activities:HOUSE_WORK,part:'day'},raja:{weekdays:[6,1],activities:['service'],part:'day'},chora:{weekdays:[4,2],activities:['travel']},mrtyu:{weekdays:[5,3],activities:['marriage'],twilight:true}})
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const u=xs.filter(x=>x.value===null)
 return u.length?unknown('required_context_unresolved',u.some(x=>x.status==='unavailable')?'unavailable':'underdetermined'):known(and)
}
function union(xs){
 if(xs.every(x=>x.value===true))return known(true)
 if(xs.every(x=>x.value===false))return known(false)
 return unknown('admitted_alternatives_unresolved',xs.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
}
function category(t,s){
 if(!Number.isInteger(t)||t<0||t>=30||!Number.isInteger(s)||s<0||s>=12)throw Error('invalid elapsed tithi or lagna sign')
 const remainder=(t+s+1)%9
 return {completed_tithis:t,lagna_ordinal:s+1,remainder,category:LABELS[remainder]}
}
function scoped(c,x,values){
 if(x==null)return unknown('source_scoped_fact_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid Pancaka evidence')
 if(c.day==null||x.day==null||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||F.cmp(q(x.day),q(c.day))!==0||x.status!=='determined'||!values.includes(x.value)||!nonblank(x.source))return unknown('compatible_same_snapshot_fact_required')
 return {...known(x.value===values[0]),source:x.source}
}
function evaluate(c,o,d,dayNightProfile){
 const a=o.martandaPancaka
 if(a==null)return missing('explicit_martanda_pancaka_policy_required')
 if(typeof a!=='object'||Array.isArray(a))throw Error('invalid Pancaka policy')
 if(a.policy!==POLICY||!nonblank(a.source))return missing('compatible_martanda_pancaka_policy_required')
 if(!C.compatibleFrame(c))return missing('compatible_sidereal_frame_required')
 const L=B.bodyPosition(c,'lagna'),ts=E.monthlyTithis(c)
 if(!L||!ts)return missing('compatible_current_lagna_and_completed_tithi_required')
 const branches=ts.flatMap(t=>L.signs.map(s=>category(t,s))),cats=[...new Set(branches.map(x=>x.category))].sort()
 const input={policy:POLICY,completed_tithis:ts,lagna_signs:L.signs}
 const source={policy:a.source,lagna:L.source,phase:c.source_provenance??null}
 if(d.component==='pancaka_category')return {status:cats.length===1?'determined':'underdetermined',value:cats.length===1?cats[0]:null,possible:cats,possible_remainders:[...new Set(branches.map(x=>x.remainder))].sort((a,b)=>a-b),branches,identity_input:cats.length===1?input:null,source_event:source,qualification:'Source category only, not effective restriction or prediction.'}
 const relevant=cats.filter(x=>x!=='none').map(x=>CONTEXT[x])
 const sunrise=o.sunrise??c.sunrise
 const w=relevant.length&&sunrise&&(sunrise.axis??c.day_axis??'model_day')===(c.day_axis??'model_day')?E.weekday(c,o):null,act=E.activity(o.activity??c.activity)?.id??null
 // Reuse physical day/night intervals, requiring explicit zero errors.
 const x=o.martandaDayNight
 let part=null
 if(relevant.some(r=>r.part)&&x&&['start_error_days','sunset_error_days','end_error_days'].every(k=>x[k]!=null)){
  const v=I.dayNight(c,o,dayNightProfile);if(v.status==='determined')part=v.part
 }
 const twilight=relevant.some(r=>r.twilight)?scoped(c,a.twilight,['twilight','not_twilight']):unknown('not_required')
 const facts=cat=>{
  if(cat==='none')return {state:known(false),conditions:{}}
  const r=CONTEXT[cat],conditions={weekday:w?known(r.weekdays.includes(w[0])):unknown('enclosing_weekday_required'),activity:ACTIVITIES.includes(act)?known(r.activities.includes(act)):unknown('declared_undertaking_scope_required')}
  if(r.part)conditions.physical_part=part?known(part===r.part):unknown('exact_physical_day_night_required')
  if(r.twilight)conditions.twilight=twilight
  return {state:combine(Object.values(conditions),false),conditions}
 }
 const contexts=Object.fromEntries(cats.map(cat=>[cat,facts(cat)])),raw=union(cats.map(cat=>contexts[cat].state))
 const relief=d.component==='pancaka_lagna_relief'
 const strength=relief&&raw.value!==false&&a.lagna_strength?.body==='lagna'?scoped(c,a.lagna_strength,['not_weak','weak']):unknown('independent_lagna_strength_required')
 const state=relief?combine([raw,strength],true):raw
 return {status:state.status,raw_match:state.value,possible:state.value===null?[false,true]:[state.value],...(state.reason?{reason:state.reason}:{}),categories:cats,branches,condition_trace:{contexts,raw_context:raw,...(relief?{lagna_not_weak:strength}:{})},identity_input:state.status==='determined'?{...input,activity:act,weekday:w?.[0]??null,physical_part:part,twilight:twilight.value,...(relief?{lagna_not_weak:strength.value}:{})}:null,source_event:{...source,weekday:(o.sunrise??c.sunrise)?.source??null,physical_part:part?x?.source??null:null,twilight:twilight.source??null,...(relief?{strength:strength.source??null}:{})},effective_match:null,effective_status:'unavailable',qualification:'Selected Marriage 29 contextual alternatives and explicit not-weak Lagna qualification. No computed total Bala or empirical outcome.'}
}
module.exports={POLICY,LABELS,category,evaluate}
