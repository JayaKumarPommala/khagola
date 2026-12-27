'use strict'
// Stateless rule provider; no own epoch, astronomical motion or implicit geometry.
const {model,run}=require('../compiler/svm.cjs')
const P=require('../src/svm/atharvana-profile.json')
const G=require('./rule-geometry.cjs')
const F=require('./rational.cjs')
const {Q,cmp,mul,div,str,floor,add,sub}=F
const FIELDS=['karana','deity','tithi','vara','tara','yoga','weights','metrology','gnomon','muhurta']
const DEFAULT=['karana','tithi','vara','tara','yoga']
const FRAME='conventional_equal_sidereal'
const unavailable=reason=>({status:'unavailable',reason})
let program
function fields(value){
 if(value===undefined)return DEFAULT.slice()
 if(value==='all')return FIELDS.slice()
 const a=typeof value==='string'?[value]:Array.isArray(value)?Array.from(value):null
 if(!a||a.some(x=>!FIELDS.includes(x))||new Set(a).size!==a.length)throw Error('unknown or repeated Atharvana rule field')
 return a
}
function index(n,max,label){
 if(!Number.isInteger(n)||n<0||n>max)throw Error('invalid '+label)
 return n
}
function metrology(value,from='day',to='kala'){
 const u=P.metrology.per_day
 if(!Object.hasOwn(u,from)||!Object.hasOwn(u,to))throw Error('unknown Atharvana time unit')
 return {status:'determined',value:str(mul(G.q(value),Q(u[to],u[from]))),from,to,basis:P.metrology.normalization,verses:P.metrology.verse}
}
function phaseIndex(context){
 if(context.phase==null||context.phase.status==='unavailable')return {index:null,status:'unavailable',tithiStatus:'unavailable'}
 const p=context.phase,h=index(p.half_tithi_index,59,'monthly half-tithi index')
 if(p.elongation_deg!=null){
  const a=G.q(p.elongation_deg)
  if(cmp(a,Q(0))<0||cmp(a,Q(360))>=0||floor(div(a,Q(6)))!==BigInt(h))throw Error('phase/half-tithi mismatch')
 }
 if(p.tithi_30!=null&&p.tithi_30!==Math.floor(h/2)+1)throw Error('phase/tithi mismatch')
 if(p.elongation_error_deg!=null||context.angular_error_deg!=null||p.status==='underdetermined'){
  const e=G.q(require('./rule-certainty.cjs').phaseError(context))
  if(p.status==='underdetermined'&&cmp(e,Q(0))===0)return {index:null,status:'underdetermined',tithiStatus:'underdetermined',reason:'phase_uncertainty_not_quantified'}
  if(cmp(e,Q(0))<0)throw Error('negative phase uncertainty')
  if(cmp(e,Q(0))>0){
   if(p.elongation_deg==null)return {index:null,status:'unavailable',tithiStatus:'unavailable',reason:'elongation_required_for_uncertainty'}
   const a=G.q(p.elongation_deg),lo=sub(a,e),hi=add(a,e)
   const halfStable=floor(div(lo,Q(6)))===floor(div(hi,Q(6)))
   const tithiStable=floor(div(lo,Q(12)))===floor(div(hi,Q(12)))
   return {index:h,status:halfStable?'determined':'underdetermined',tithiStatus:tithiStable?'determined':'underdetermined'}
  }
 }
 return {index:h,status:'determined',tithiStatus:'determined'}
}
function evaluate(context={},options={},diag=null){
 if(!context||typeof context!=='object'||Array.isArray(context)||!options||typeof options!=='object'||Array.isArray(options))throw Error('rule context/options required')
 const selected=fields(options.fields),want=x=>selected.includes(x)
 const out={provider:P.id,version:P.version,edition:P.edition,astronomical_provider:context.astronomical_provider??'caller_supplied',frame:context.frame??null,results:{}}
 if(!selected.length)return out
 if(diag)diag.stage('rule_provider')
 const phaseNeeded=want('karana')||want('deity')||want('tithi'),phase=phaseNeeded?phaseIndex(context):{index:null,status:'unavailable',tithiStatus:'unavailable'},h=phase.index
 const missingPhase=(tithi=false)=>({status:tithi?phase.tithiStatus:phase.status,reason:phase.reason??(phase.index===null?'monthly_half_tithi_required':tithi?'phase_interval_crosses_tithi_boundary':'phase_interval_crosses_half_tithi_boundary')})
 const vara=want('vara')||want('tithi')?G.enclosingVara(context.day,options.sunrise??context.sunrise,P.vara.max_span_days):null
 const current=want('tara')?context.nakshatra:null,natal=want('tara')?options.natalNakshatra:null
 let n=null,b=null,taraReason='natal_reference_required',taraStatus='unavailable'
 if(natal!=null){
  if(typeof natal!=='object'||Array.isArray(natal))throw Error('natalNakshatra requires index and frame')
  b=index(natal.index,26,'natal nakshatra')
  if(current==null)taraReason='current_nakshatra_required'
  else{
   n=index(current.index,26,'current nakshatra')
   if(!context.frame||natal.frame!==context.frame){n=null;taraReason='nakshatra_frame_mismatch'}
   else if(current.status==='underdetermined'){n=null;taraReason='current_nakshatra_interval_crosses_boundary';taraStatus='underdetermined'}
   else if(current.status!=null&&current.status!=='determined'){n=null;taraReason='current_nakshatra_unavailable'}
  }
 }
 const mask=(h!==null&&((want('karana')||want('deity'))&&phase.status==='determined'||want('tithi')&&phase.tithiStatus==='determined')?1:0)|(vara?.status==='determined'?2:0)|(n!==null&&b!==null?4:0)
 let a=null
 if(mask){
  const r=run(program??=model('atharvana'),[mask,h??0,vara?.index??0,n??0,b??0],diag?{diagnostics:true}:undefined)
  if(diag)diag.vm('atharvana',r)
  if(r.status)throw Object.assign(Error(r.error),{status:r.status})
  a=r.output.map(Number)
 }
 if(want('karana'))out.results.karana=phase.status!=='determined'?missingPhase():{status:'determined',index:a[3],name:P.karana.names[a[3]],source_token:P.karana.source_tokens[a[3]],type:a[3]<7?'movable':'fixed',half_tithi_index:h,basis:P.karana.basis,verses:P.karana.verses}
 if(want('deity'))out.results.deity=phase.status!=='determined'?missingPhase():{status:a[3]===4?'underdetermined':'determined',karana_index:a[3],name:P.karana.deities[a[3]],source_token:a[3]===4?null:P.karana.deity_tokens[a[3]],...(a[3]===4?{reason:'digital_witness_reading_requires_collation',provisional:true}:{}),verses:'5.15–17'}
 if(want('tithi'))out.results.tithi=phase.tithiStatus!=='determined'?missingPhase(true):{status:'determined',tithi:a[0],tithi_30:a[1],class_index:a[2],class:P.tithi.classes[a[2]],siddhartha_weekday:P.vara.weekdays[a[4]],siddhartha_match:vara?.status==='determined'?Boolean(a[6]):null,verses:P.tithi.verses,basis:'traditional_classification_not_prediction'}
 if(want('vara'))out.results.vara=vara.status!=='determined'?vara:{...vara,weekday:P.vara.weekdays[a[5]],lord:P.vara.lords[a[5]],verses:P.vara.verses}
 if(want('tara'))out.results.tara=n===null||b===null?{status:taraStatus,reason:taraReason}:{status:'determined',offset:a[7],ordinal:a[7]+1,triad_index:a[8],triad:P.tara.triads[a[8]],class_index:a[9],class:a[9]===0?P.tara.triads[a[8]]:P.tara.classes[a[9]],traditional_restriction_flag:Boolean(a[10]),frame:context.frame,verses:P.tara.verses}
 if(want('tithi')&&out.results.tithi.status==='underdetermined'&&vara?.status==='determined'){
  const C=require('./rule-certainty.cjs'),indices=C.tithis(context)
  if(indices){const z=C.collapse(indices.map(i=>P.tithi.weekday_pairs[i%5]===vara.index));out.results.tithi={...out.results.tithi,siddhartha_match:z.value,siddhartha_match_status:z.status}}
 }
 if(want('yoga'))out.results.yoga={...P.yoga}
 if(want('weights'))out.results.weights={...P.weights,qualification:'static traditional weights; no composite score'}
 if(want('metrology'))out.results.metrology=options.metrology==null?{status:'determined',...P.metrology,per_day:{...P.metrology.per_day}}:metrology(options.metrology.value,options.metrology.from,options.metrology.to)
 if(want('gnomon')){
  if(options.geometry!=null&&context.latitude!=null&&cmp(G.q(options.geometry.latitude),G.q(context.latitude))!==0)throw Error('geometry latitude disagrees with snapshot observer')
  out.results.gnomon=G.gnomon(options.geometry,P.muhurta.thresholds,P.muhurta.staff_angula)
  out.results.gnomon.verses=P.muhurta.verses
  out.results.gnomon.witness_notes=P.muhurta.notes.slice()
 }
 if(want('muhurta')){
  const policy=options.muhurtaPolicy??'proportional_daylight_15'
  if(policy==='proportional_daylight_15')out.results.muhurta=G.proportional(context.day,options.daylight,P.muhurta.names)
  else if(policy==='atharvana_shadow_brackets')out.results.muhurta=G.shadowBrackets(context.day,options.shadowEvents,P.muhurta.names)
  else throw Error('unknown muhurta interval policy')
 }
 if(diag)diag.event('rules',{provider:P.id,field_count:selected.length,determined:Object.values(out.results).filter(x=>x.status==='determined').length,unavailable:Object.values(out.results).filter(x=>x.status==='unavailable').length,underdetermined:Object.values(out.results).filter(x=>x.status==='underdetermined').length})
 return out
}
// Direct rule-only entry; requires compatible phase/frame and optional geometry inputs.
module.exports={evaluate,metrology,fields,FRAME}
