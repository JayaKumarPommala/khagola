'use strict'
const P=require('../src/svm/muhurta-cintamani-profile.json')
const {model,run}=require('../compiler/svm.cjs')
const C=require('./rule-certainty.cjs')
const G=require('./rule-geometry.cjs')
const raw=['siddha_tithi','visa','dagdha','hutasana','yamaghanta','sarvarthasiddhi']
const group=['utpata','mrtyu','kana','siddhi']
const DEFAULT=[...raw,'utpata_group']
const GOCHARA=['moon_gochara_position','moon_gochara_vedha_valence','moon_gochara_v7_valence']
const FIELDS=[...DEFAULT,...group,'tithi_deity','amritasiddhi','vinasa',...GOCHARA]
const verses={'siddha_tithi':'1.4',visa:'1.8',dagdha:'1.8',hutasana:'1.8',yamaghanta:'1.9',sarvarthasiddhi:'1.28–29',utpata_group:'1.30',utpata:'1.30',mrtyu:'1.30',kana:'1.30',siddhi:'1.30',tithi_deity:'1.3'}
let program
function fields(value){
 if(value===undefined)return DEFAULT.slice()
 const a=value==='all'?FIELDS.slice():typeof value==='string'?[value]:Array.isArray(value)?Array.from(value):null
 if(!a||a.some(x=>!FIELDS.includes(x))||new Set(a).size!==a.length)throw Error('unknown or repeated Muhurta Cintamani field')
 return a
}
function metadata(key){return {verses:verses[key]??null,source_tier:P.source_tier}}
function unresolved(key,reason,status='unavailable'){return {status,reason,...metadata(key)}}
function rawResult(key,code){
 const status=code===2?'underdetermined':'determined',value=code===2?null:code===1
 return {status,raw_match:value,...(status==='underdetermined'?{possible:[false,true]}:{}),applicability:{status:'unavailable',reason:'regional_activity_context_not_evaluated'},exceptions:{status:'unavailable',reason:'cancellation_rules_not_evaluated'},effective_match:null,effective_status:'unavailable',...metadata(key)}
}
// Explicit interpretations of the alternatives in 1.31,41–42.
// No modern geography or lunar/lagna strength is guessed.
const KUYOGA=new Set(['visa','dagdha','hutasana','yamaghanta','utpata','mrtyu','kana'])
function effective(key,r,policy){
 if(!KUYOGA.has(key)||!Object.hasOwn(r,'raw_match')||policy==null)return r
 const region=policy.region
 if(!['huna','vanga','khasha','other','unknown'].includes(region))throw Error('explicit textual region class required')
 const mode=policy.cancellation
 const modes={strong_moon:'moon_strong',after_first_yama:'after_first_yama',travel_only:'not_travel',good_yoga:'good_yoga_present',pure_lagna:'lagna_pure'}
 if(mode!=='none'&&!Object.hasOwn(modes,mode))throw Error('select one declared cancellation reading')
 const field=modes[mode],evidence=policy.evidence??{}
 if(field&&evidence[field]!=null&&typeof evidence[field]!=='boolean')throw Error('cancellation evidence must be Boolean')
 const applies=region==='unknown'?null:region!=='other'
 const canceled=mode==='none'?false:typeof evidence[field]==='boolean'?evidence[field]:null
 const match=r.raw_match===false||applies===false||canceled===true?false:r.raw_match===true&&applies===true&&canceled===false?true:null
 return {...r,applicability:{status:applies===null?'unavailable':'determined',value:applies,verses:'1.31',region_class:region},exceptions:{status:canceled===null?'unavailable':'determined',canceled,policy:mode,verses:mode==='none'?null:['good_yoga','pure_lagna'].includes(mode)?'1.42':'1.41'},effective_match:match,effective_status:match!==null?'determined':r.status==='underdetermined'?'underdetermined':'unavailable',qualification:'conditional textual reading; only the selected cancellation policy evaluated; caller-attested evidence'}
}
function evaluate(c={},options={},diag=null){
 const selected=fields(options.fields),want=k=>selected.includes(k)
 const out={provider:P.id,version:P.version,edition:P.edition,source_tier:P.source_tier,astronomical_provider:c.astronomical_provider??'caller_supplied',frame:c.frame??null,results:{}}
 if(!selected.length)return out
 if(diag)diag.stage('rule_provider')
 const groupNeeded=want('utpata_group')||group.some(want)
 const tNeeded=raw.slice(0,4).some(want)||want('tithi_deity')
 const nNeeded=raw.slice(4).some(want)||groupNeeded
 const t=tNeeded?C.tithis(c):null,n=nNeeded?C.nakshatras(c):null
 const wNeeded=raw.some(want)||groupNeeded
 const vara=wNeeded?G.enclosingVara(c.day,options.sunrise??c.sunrise,'2'):null
 const weekday=vara?.status==='determined'?vara.index:null
 const masks=weekday===null?[0,0,0,0,0,0]:[
  C.mask(Array.from({length:15},(_,i)=>i).filter(i=>P.siddha_pairs[i%5]===weekday),15),
  1<<(P.visa[weekday]-1),1<<(P.dagdha[weekday]-1),1<<(P.hutasana[weekday]-1),
  1<<P.yamaghanta[weekday],C.mask(P.sarvarthasiddhi[weekday])]
 let selection=0
 for(let i=0;i<6;i++)if(want(raw[i])&&weekday!==null&&(i<4?t:n))selection|=1<<i
 if(groupNeeded&&weekday!==null&&n)selection|=64
 let codes=[]
 if(selection){
  const r=run(program??=model(P.id),[selection,t?C.mask(t,15):0,n?C.mask(n):0,...masks,P.utpata_anchors[weekday]],diag?{diagnostics:true}:undefined)
  if(diag)diag.vm(P.id,r)
  if(r.status)throw Object.assign(Error(r.error),{status:r.status})
  codes=r.output.map(Number)
 }
 const missing=(key,indices)=>unresolved(key,weekday===null?vara.reason:!indices?'compatible_angular_input_required':'rule_not_evaluated')
 for(let i=0;i<6;i++)if(want(raw[i]))out.results[raw[i]]=selection&(1<<i)?rawResult(raw[i],codes[i]):missing(raw[i],i<4?t:n)
 if(groupNeeded){
  for(let i=0;i<4;i++)if(want(group[i]))out.results[group[i]]=selection&64?rawResult(group[i],codes[6+i]):missing(group[i],n)
  if(want('utpata_group')){
   if(!(selection&64))out.results.utpata_group=missing('utpata_group',n)
   else{
    const possible=P.utpata_names.filter((_,i)=>codes[6+i]!==0)
    if(codes[10]!==1)possible.push('none')
    const r=C.collapse(possible)
    out.results.utpata_group={...r,offset:n.length===1?(n[0]-P.utpata_anchors[weekday]+27)%27:null,...metadata('utpata_group'),qualification:'raw group classification; applicability and exceptions not evaluated'}
   }
  }
 }
 if(want('tithi_deity'))out.results.tithi_deity=t?{...C.collapse(t.map(i=>P.tithi_deities[i])),...metadata('tithi_deity'),basis:'paksha-independent tithi ordinal under declared reading'}:unresolved('tithi_deity','compatible_tithi_required')
 for(const k of ['amritasiddhi','vinasa'])if(want(k))out.results[k]={...unresolved(k,'edition_collation_pending'),source_tier:'unresolved'}
 for(const k of GOCHARA)if(want(k))out.results[k]=require('./cintamani-gochara.cjs').evaluate(c,options,k)
 if(options.applicabilityPolicy!=null){for(const k of Object.keys(out.results))out.results[k]=effective(k,out.results[k],options.applicabilityPolicy)}
 if(diag)diag.event('rules',{provider:P.id,field_count:selected.length,determined:Object.values(out.results).filter(x=>x.status==='determined').length,unavailable:Object.values(out.results).filter(x=>x.status==='unavailable').length,underdetermined:Object.values(out.results).filter(x=>x.status==='underdetermined').length})
 return out
}
module.exports={fields,evaluate}
