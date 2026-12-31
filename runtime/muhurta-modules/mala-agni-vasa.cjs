'use strict'
// Mālā 3.61–62, 1892 p.75. Selected one-based ordinal conventions.
// Scope classification is independent of calendar evidence.
const E=require('../muhurta-engine.cjs'),C=require('../rule-certainty.cjs'),F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const POLICY='mala_3_61_62_bright_first_sunday_one'
const LABELS=Object.freeze(['earth','heaven','underworld','earth'])
const EXEMPT=Object.freeze(['samskara','nitya','naimittika'])
const nonblank=x=>typeof x==='string'&&!!x.trim()
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
function category(t,w){
 if(!Number.isInteger(t)||t<0||t>=30||!Number.isInteger(w)||w<0||w>=7)throw Error('invalid monthly tithi or weekday index')
 const tithi_ordinal=t+1,weekday_ordinal=w+1,remainder=(tithi_ordinal+1+weekday_ordinal)%4
 return {tithi_ordinal,weekday_ordinal,remainder,residence:LABELS[remainder]}
}
function scope(c,o){
 const x=o.malaAgniVasa
 if(x==null)return missing('explicit_ritual_scope_required')
 if(typeof x!=='object'||Array.isArray(x))throw Error('invalid Agni Vasa scope')
 if(x.policy!==POLICY||!nonblank(x.source)||x.day==null||c.day==null||x.axis!==(c.day_axis??'model_day')||F.cmp(q(x.day),q(c.day))!==0||x.status!=='determined')return missing('compatible_same_snapshot_ritual_scope_required')
 if(!['elective_homa',...EXEMPT].includes(x.ritual_kind))return missing('ritual_scope_not_established_in_selected_passage')
 return {status:'determined',raw_match:x.ritual_kind==='elective_homa',ritual_kind:x.ritual_kind,identity_input:{policy:POLICY,ritual_kind:x.ritual_kind},source_event:x.source}
}
function calendar(c,o){
 if(!C.compatibleFrame(c))return missing('compatible_sidereal_frame_required')
 const s=o.sunrise??c.sunrise
 if(!s||s.axis!==(c.day_axis??'model_day')||!nonblank(s.source))return missing('compatible_enclosing_weekday_required')
 const t=E.monthlyTithis(c),w=E.weekday(c,o)
 if(!t||!w)return missing('monthly_tithi_and_enclosing_weekday_required')
 const branches=t.flatMap(i=>w.map(j=>category(i,j))),possible=[...new Set(branches.map(x=>x.residence))].sort()
 const status=possible.length===1?'determined':'underdetermined',input={policy:POLICY,tithi30:t,weekday:w}
 return {status,value:status==='determined'?possible[0]:null,possible,branches,identity_input:status==='determined'?input:null,calendar_input:input,source_event:{weekday:s.source,phase:c.source_provenance??null}}
}
function evaluate(c,o,d){
 if(d.component==='residence')return calendar(c,o)
 const a=scope(c,o)
 if(d.component==='applicable')return a
 if(!['adverse','support'].includes(d.component))throw Error('unknown Agni Vasa component')
 // Exempt scope establishes nonapplication, even without calendar facts.
 if(a.raw_match===false)return {...a,raw_match:false,qualification:'Listed ritual scope excluded from this consideration.'}
 const r=calendar(c,o)
 if(a.status!=='determined')return {...missing(a.reason),calendar_status:r.status,possible:[false,true]}
 if(r.status==='unavailable')return missing(r.reason)
 const values=[...new Set(r.possible.map(x=>d.component==='support'?x==='earth':x!=='earth'))].sort((x,y)=>Number(x)-Number(y))
 const status=values.length===1?'determined':'underdetermined'
 return {status,raw_match:status==='determined'?values[0]:null,possible:values,residences:r.possible,identity_input:status==='determined'?{...r.calendar_input,ritual_kind:a.ritual_kind,component:d.component}:null,source_event:{scope:a.source_event,calendar:r.source_event},qualification:'Traditional source-specific homa indication only; no empirical forecast or automatic cancellation.'}
}
module.exports={POLICY,EXEMPT,category,scope,calendar,evaluate}
