'use strict'
// SS II.65 angular sum; ordinary nitya yoga, not Chapter XI astronomical pata.
const F=require('./rational.cjs')
const {model,run}=require('../compiler/svm.cjs')
let program
const {q}=require('./rule-geometry.cjs')
const C=require('./rule-certainty.cjs')
const {Q,add,mod,sub,mul,cmp,str}=F
const NAMES=Object.freeze(['Viṣkambha','Prīti','Āyuṣmān','Saubhāgya','Śobhana','Atigaṇḍa','Sukarmā','Dhṛti','Śūla','Gaṇḍa','Vṛddhi','Dhruva','Vyāghāta','Harṣaṇa','Vajra','Siddhi','Vyatīpāta','Varīyān','Parigha','Śiva','Siddha','Sādhya','Śubha','Śukla','Brahma','Aindra','Vaidhṛti'])
function fields(value){
 const a=value===undefined||value==='all'?['nitya_yoga']:typeof value==='string'?[value]:Array.isArray(value)?Array.from(value):null
 if(!a||a.some(x=>x!=='nitya_yoga')||new Set(a).size!==a.length)throw Error('unknown or repeated Siddhantic yoga field')
 return a
}
function evaluate(c={},options={},diag=null){
 const selected=fields(options.fields),out={provider:'siddhantic-yoga',version:'1.0',edition:'Surya Siddhanta II.65; conventional Vishkambhadi names',source_tier:'digital_transcription_and_traditional_name_list',astronomical_provider:c.astronomical_provider??'caller_supplied',frame:c.frame??null,results:{}}
 if(!selected.length)return out
 if(diag)diag.stage('rule_provider')
 const meta={verses:'SS II.65',basis:'wrapped longitude sum in declared sidereal frame',source:'https://vishvasa.github.io/jyotiSham/observation/history/hindu/sUrya-siddhAntaH/sarva-prastutiH/02/',qualification:'ordinary angular yoga, not astronomical pata; no end-time inference'}
 const s=c.longitudes?.sun,m=c.longitudes?.moon
 let r
 if(s==null||m==null||!C.compatibleFrame(c))r={status:'unavailable',reason:'compatible_sidereal_sun_moon_required',...meta}
 else{
  const sun=q(s),moon=q(m)
  if([sun,moon].some(x=>cmp(x,Q(0))<0||cmp(x,Q(360))>=0))throw Error('longitude outside full turn')
  const se=q(c.angular_error_deg?.sun??'0'),me=q(c.angular_error_deg?.moon??'0')
  if(cmp(se,Q(0))<0||cmp(me,Q(0))<0)throw Error('negative angular error')
  const y=mod(add(sun,moon),Q(360)),e=add(se,me),z=C.sectors(str(y),'40/3',str(e)),i=z.nominal,start=Q(40*i,3),end=Q(40*(i+1),3)
  let execution='host_exact_rational'
  if(y[1]<=9223372036854775807n/360n){
   const v=run(program??=model('siddhantic-yoga'),y.map(String),diag?{diagnostics:true}:undefined)
   if(diag)diag.vm('siddhantic-yoga',v)
   if(v.status)throw Object.assign(Error(v.error),{status:v.status})
   if(Number(v.output[0])!==i)throw Object.assign(Error('yoga index invariant failed'),{code:'PROVIDER_INVARIANT'})
   if(diag)diag.invariant('yoga_index_matches_exact_sum',true)
   execution='svm_checked_rational'
  }
  r={execution,status:z.status,index:z.status==='determined'?i:null,name:z.status==='determined'?NAMES[i]:null,nominal_index:i,nominal_name:NAMES[i],sum_deg:str(y),error_deg:str(e),elapsed_deg:str(sub(y,start)),remaining_deg:str(sub(end,y)),possible_indices:z.indices,...meta}
 }
 out.results.nitya_yoga=r
 if(diag)diag.event('rules',{provider:out.provider,field_count:1,determined:Number(r.status==='determined'),unavailable:Number(r.status==='unavailable'),underdetermined:Number(r.status==='underdetermined')})
 return out
}
module.exports={fields,evaluate,NAMES}
