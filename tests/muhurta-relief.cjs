'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),L=require('../runtime/lagadha.cjs'),R=require('../runtime/rules.cjs')
const B=require('../runtime/muhurta-modules/mala-bala.cjs'),F=require('../runtime/rational.cjs')
const id='muhurta-mala',m=M.create(id),frame='conventional_equal_sidereal'
let checks=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);checks++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);checks++;counts[cat]=(counts[cat]??0)+1}
const run=(k,c,o={})=>m.evaluate({frame,...c},{fields:k,...o}).results[k]
const {Q,add,sub,div,str}=F
const daylight={policy:B.DAYLIGHT,axis:'model_day',eventsComplete:true,source:'synthetic exact daylight',sunrise:'0',sunset:'1/2',sunrise_error_days:'0',sunset_error_days:'0'}
cat='daylight'
for(const span of ['1/3','1/2','2/3']) {
 const a=Q(3),b=add(a,F.parse(span)),quarter=div(F.parse(span),Q(4)),mid=add(a,div(F.parse(span),Q(2))),cut=add(a,quarter),eps=Q(1,86400)
 const o={malaDaylight:{...daylight,sunrise:str(a),sunset:str(b)}}
 for(const [t,value] of [[a,'first_prahara'],[sub(cut,eps),'first_prahara'],[cut,'later_before_midday'],[sub(mid,eps),'later_before_midday'],[mid,'exact_midday'],[add(mid,eps),'after_midday'],[sub(b,eps),'after_midday']]){
  const x=run('daylight_prahara_state',{day:str(t)},o)
  eq(x.status,'determined');eq(x.value,value);eq(x.first_prahara_end,str(cut));eq(x.midday,str(mid))
 }
 for(const t of [sub(a,eps),b])eq(run('daylight_prahara_state',{day:str(t)},o).status,'unavailable')
}
for(const patch of [{eventsComplete:false},{sunrise_error_days:null},{sunset_error_days:'1/86400'},{axis:'julian_date_ut'},{source:''}])eq(run('daylight_prahara_state',{day:'1/4'},{malaDaylight:{...daylight,...patch}}).status,'unavailable')
eq(run('daylight_prahara_state',{day:'1/4'}).status,'unavailable')
fail(()=>run('daylight_prahara_state',{day:'1/4'},{malaDaylight:{...daylight,sunrise_error_days:'-1'}}))
fail(()=>run('daylight_prahara_state',{day:'1/4'},{malaDaylight:{...daylight,sunset:'0'}}))
fail(()=>run('daylight_prahara_state',{day:'1/4',sunrise:{start:'-1',end:'1',weekday:2,source:'synthetic'}},{malaDaylight:daylight}))
cat='scope'
for(const [activity_id,classification] of [['travel','journey'],['boat_travel','journey'],['war','battle'],['marriage','other']]){
 const ctx={activity:{id:activity_id}},o={malaUndertaking:{activity_id,classification,source:'synthetic declared scope'}}
 eq(run('undertaking_scope_244',ctx,o).value,classification)
 eq(run('undertaking_scope_244',ctx,{malaUndertaking:{...o.malaUndertaking,source:''}}).status,'unavailable')
 eq(run('undertaking_scope_244',{activity:{id:'different'}},o).status,'unavailable')
}
fail(()=>run('undertaking_scope_244',{activity:{id:'travel'}},{malaUndertaking:{activity_id:'travel',classification:'other',source:'synthetic'}}))
for(let w=0;w<7;w++){
 const c={day:'1/4',sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'},activity:{id:'marriage'}}
 eq(run('necessary_tuesday_raw',c).raw_match,w===2)
 eq(run('necessary_tuesday_raw',{...c,activity:undefined}).status,'unavailable')
}
cat='judgment'
const bool=x=>x===null?{status:'unavailable'}:x==='u'?{status:'underdetermined'}:{status:'determined',raw_match:x}
const val=x=>x===null?{status:'unavailable'}:{status:'determined',value:x}
const judge=(key,raw,inputs={})=>N.evaluate(N.select(id,key,inputs),{provider:id,results:raw}).results[key]
for(const k of [true,false])for(const v of ['first_prahara','later_before_midday','exact_midday','after_midday',null]){
 const r=judge('krakaca_daytime_prahara_view',{krakacha_tithi_match:bool(k),daylight_prahara_state:val(v)})
 eq(r.status,k&&v===null?'unavailable':'determined')
 eq(r.value,!k?'no_listed_krakaca':v===null?null:v==='first_prahara'?'first_prahara_relief_not_established':'not_censured_under_selected_opinion')
 eq(r.full_activity_suitability,'not_evaluated')
}
for(const k of [true,false])for(const v of ['journey','battle','other',null]){
 const r=judge('krakaca_journey_battle_view',{krakacha_tithi_match:bool(k),undertaking_scope_244:val(v)})
 eq(r.value,!k?'no_listed_krakaca':v===null?null:v==='other'?'not_censured_under_selected_opinion':'relief_not_established_for_journey_or_battle')
 eq(r.status,k&&v===null?'unavailable':'determined')
}
for(const t of [true,false])for(const necessity of ['established','not_established',null])for(const v of ['first_prahara','later_before_midday','exact_midday','after_midday',null]){
 const inputs=necessity?{undertaking_necessity:necessity,undertaking_necessity_source:'synthetic'}:{}
 const r=judge('necessary_tuesday_afternoon_view',{necessary_tuesday_raw:bool(t),daylight_prahara_state:val(v)},inputs)
 const expected=!t?'no_listed_tuesday_condition':necessity==='not_established'?'necessity_criterion_not_met':necessity===null||v===null?null:v==='after_midday'?'listed_necessary_activity_relief':'afternoon_criterion_not_met'
 eq(r.value,expected);eq(r.status,expected===null?'unavailable':'determined')
}
eq(judge('krakaca_daytime_prahara_view',{krakacha_tithi_match:bool('u'),daylight_prahara_state:val('after_midday')}).status,'underdetermined')
fail(()=>N.select(id,'necessary_tuesday_afternoon_view',{undertaking_necessity:'established'}))
fail(()=>N.select(id,'krakaca_daytime_prahara_view',{prahara_view:'automatic'}))
cat='integration'
const plan=N.planActivity(id,{id:'marriage'},{prahara_view:'selected',journey_battle_view:'selected',undertaking_necessity:'established',undertaking_necessity_source:'synthetic'})
eq(plan.named.ids.slice(-3),['krakaca_daytime_prahara_view','krakaca_journey_battle_view','necessary_tuesday_afternoon_view'])
eq(N.planActivity(id,{id:'marriage'}).fields.includes('daylight_prahara_state'),false)
const q={day:'915/62',diagnostics:true},plain=L.chart(q)
const result=L.muhurta({...q,modules:[{id:'mala',judgments:'activity',inputs:{malaDaylight:{...daylight,sunrise:'14',sunset:'15/1'},malaUndertaking:{activity_id:'marriage',classification:'other',source:'synthetic'}},judgmentInputs:{prahara_view:'selected',journey_battle_view:'selected',undertaking_necessity:'established',undertaking_necessity_source:'synthetic'}}],ruleContext:{activity:{id:'marriage'},sunrise:{start:'14',end:'16',weekday:2,source:'synthetic'},ruleIdentities:true}})
eq(result.layers,plain.layers)
eq(result.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
const r=result.nirnayaByProvider[id]
eq(r.results.necessary_tuesday_afternoon_view.value,'listed_necessary_activity_relief')
eq(r.activity_assessment.full_activity_suitability,'not_evaluated')
eq(result.rulesByProvider[id].results.daylight_prahara_state.value,'after_midday')
eq(result.rulesByProvider[id].results.undertaking_scope_244.value,'other')
eq(result.ruleIdentitiesByProvider[id].daylight_prahara_state.value,'after_midday')
eq(result.ruleIdentitiesByProvider[id].necessary_tuesday_raw.value,true)
for(const key of ['daylight_prahara_state','undertaking_scope_244','necessary_tuesday_raw'])eq(m.fields().includes(key),false)
console.log('PASS '+checks+' Mālā scoped relief assertions '+JSON.stringify(counts))
