'use strict'
// Independent named textual profiles. No fallback to another text.
function freeze(x){if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x}
const Contracts=require('./muhurta-contracts.cjs')
const Operators=require('./muhurta-operators.cjs')
const C=require('./rule-certainty.cjs'),G=require('./rule-geometry.cjs'),F=require('./rational.cjs')
const {model,run}=require('../compiler/svm.cjs')
const {Q,cmp,floor,div}=F
function sunNakshatras(c){if(!C.compatibleFrame(c)||c.longitudes?.sun==null)return null;const a=G.q(c.longitudes.sun);if(cmp(a,Q(0))<0||cmp(a,Q(360))>=0)throw Error('solar longitude outside full turn');return C.sectors(c.longitudes.sun,'40/3',c.angular_error_deg?.sun??'0').indices}
let program
const NATURES=['fixed','fierce','moving','quick','soft','mixed','sharp']
function activity(a){
 if(a===undefined)return undefined
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).some(k=>!['id','nature'].includes(k))||typeof a.id!=='string'||! /^[a-z][a-z0-9_]{0,63}$/.test(a.id)||a.nature!==undefined&&!NATURES.includes(a.nature))throw Error('explicit activity id and optional traditional nature required')
 return {id:a.id,...(a.nature?{nature:a.nature}:{})}
}
function halfTithis(c){
 const p=c.phase
 if(!p||p.status==='unavailable')return null
 const e=C.phaseError(c)
 if(p.elongation_deg!=null){
  const a=G.q(p.elongation_deg)
  if(cmp(a,Q(0))<0||cmp(a,Q(360))>=0)throw Error('phase outside full turn')
  const h=Number(floor(div(a,Q(6))))
  if(p.half_tithi_index!=null&&p.half_tithi_index!==h||p.tithi_30!=null&&p.tithi_30!==Math.floor(h/2)+1)throw Error('phase index mismatch')
  if(p.status==='underdetermined'&&e==='0')return null
  return C.sectors(p.elongation_deg,'6',e).indices
 }
 if(e!=='0'||p.status==='underdetermined'||!Number.isInteger(p.half_tithi_index)||p.half_tithi_index<0||p.half_tithi_index>59)return null
 if(p.tithi_30!=null&&p.tithi_30!==Math.floor(p.half_tithi_index/2)+1)throw Error('phase index mismatch')
 return [p.half_tithi_index]
}
function planetNakshatras(c,id){
 const p=c.planet_positions?.[id]
 if(!p||!C.compatibleFrame(c)||typeof p.source!=='string'||!p.source||/mean|rotor/.test(p.source))return null
 const a=G.q(p.longitude_deg)
 if(cmp(a,Q(0))<0||cmp(a,Q(360))>=0)throw Error('planet longitude outside full turn')
 return C.sectors(p.longitude_deg,'40/3',p.angular_error_deg??'0').indices
}
const distinct=a=>[...new Set(a)].sort((a,b)=>a-b)
function monthlyTithis(c){const h=halfTithis(c);return h&&distinct(h.map(i=>Math.floor(i/2)))}
function weekday(c,o={}){const w=G.enclosingVara(c.day,o.sunrise??c.sunrise,'2');return w.status==='determined'?[w.index]:null}
function mask(a){let m=0n;for(const i of a){if(!Number.isInteger(i)||i<0||i>59)throw Error('invalid membership index');m|=1n<<BigInt(i)}return m}
function value(code){return code===2?{status:'underdetermined',raw_match:null,possible:[false,true]}:{status:'determined',raw_match:code===1}}
function groups(indices,table){return C.collapse(indices.map(i=>Object.keys(table).find(k=>table[k].includes(i))??'unclassified'))}
function natalNakshatra(c,o){const n=o.natalNakshatra;if(n==null)return null;if(!n||typeof n!=='object'||Array.isArray(n)||!Number.isInteger(n.index)||n.index<0||n.index>=27)throw Error('invalid natal nakshatra index');return C.compatibleFrame(c)&&n.frame===c.frame?[n.index]:null}
function create(id,p,adapter={},manifest=null){
 const keys=Object.keys(p.fields)
 function fields(v){const a=v===undefined?keys.filter(k=>p.fields[k].kind!=='pending'&&!p.fields[k].opt_in):v==='all'?keys.slice():typeof v==='string'?[v]:Array.isArray(v)?Array.from(v):null
  if(!a||a.some(k=>!keys.includes(k))||new Set(a).size!==a.length)throw Error('unknown or repeated classical rule field')
  return a
 }
 function evaluate(c={},o={},diag,shared){
  const selected=fields(o.fields),act=activity(o.activity??c.activity),out={provider:id,version:'0.1',author:p.author,edition:p.edition,source_tier:p.source_tier,sources:p.sources.slice(),results:{},astronomical_provider:c.astronomical_provider??'caller_supplied',frame:c.frame??null}
  const jobs=[],memo={}
  function compute(k){
   if(Object.hasOwn(adapter.inputs??{},k))return adapter.inputs[k](c,o)
   if(k.startsWith('natal_house_')&&['sun','moon','mars','mercury','jupiter','venus','saturn'].includes(k.slice(12)))return Operators.natalHouse(c,o,k.slice(12))
   if(k==='lunar_month_name')return Operators.lunarMonth(c,o)
   if(k==='lagna_sign')return Operators.signOfPosition(c,'lagna')
   if(k==='janma_rashi')return Operators.janmaRashi(c,o)
   if(k==='explicit_star28')return Operators.explicitStar28(c,o)
   switch(k){case 'natal_nakshatra':return natalNakshatra(c,o);case 'solar_rashi':return C.solarRashis(c);case 'lunar_rashi':return C.lunarRashis(c);case 'sun_nakshatra':return sunNakshatras(c);case 'nakshatra':return C.nakshatras(c);case 'jupiter_nakshatra':return planetNakshatras(c,'jupiter');case 'vara':return weekday(c,o);case 'half_tithi':return halfTithis(c);case 'tithi15':return C.tithis(c);case 'tithi30':return monthlyTithis(c);case 'tithi_class':{const a=get('tithi15');return a&&distinct(a.map(i=>i%5))}default:throw Error('unknown Muhurta classification '+k)}
  }
  // Only exact registered common conventions may enter the request cache.
  function get(k){if(!Object.hasOwn(memo,k)){const contract=manifest?.inputs[k]??(k==='tithi15'&&manifest?.inputs.tithi_class?Contracts.COMMON.tithi15:null);const reusable=shared&&typeof shared.read==='function'&&contract?.reusable===true&&!Object.hasOwn(adapter.inputs??{},k);memo[k]=reusable?shared.read(c,k,contract,()=>compute(k)):compute(k)}return memo[k]}
  const rawMeta={effective_match:null,effective_status:'unavailable',qualification:'Raw traditional rule only; cancellation and full activity suitability not evaluated'}
  const missing=(meta,reason)=>({status:'unavailable',reason,...meta})
  for(const key of selected){
   const d=p.fields[key],meta={verses:d.verse??null,source_tier:d.kind==='pending'?'unresolved':d.source_tier??p.source_tier,source:d.source??p.sources[0],...(d.source_witness_id?{source_witness_id:d.source_witness_id}:{}),...(d.printed_evidence?{printed_evidence:d.printed_evidence}:{}),...(d.interpretation_tier?{interpretation_tier:d.interpretation_tier}:{}),...(d.note?{note:d.note}:{})}
   if(d.kind==='pending'){out.results[key]=missing(meta,'edition_collation_pending');continue}
   if(d.kind==='metadata'){out.results[key]={status:'determined',value:d.value.slice(),...meta};continue}
   if(d.activity&&act?.id!==d.activity){out.results[key]=missing(meta,act?'activity_not_applicable':'activity_required');continue}
   if(d.kind==='named_yoga_window'){out.results[key]={...require('./muhurta-yoga-window.cjs').evaluate(c,o,d),...meta};continue}
   if(d.kind==='conjunction_mask'){
    const keys=Object.keys(d.factors)
    if(keys.length<2||keys.length>8)throw Error('invalid conjunction arity')
    const a=Operators.conjunction(keys.map(k=>({admitted:get(k),target:d.factors[k]})))
    if(!a){out.results[key]=missing(meta,'compatible_conjunction_inputs_required');continue}
    jobs.push({key,meta,admitted:a,target:[1]});continue
   }
   if(d.kind==='weekday_relative_ordinal'){
    const w=get('vara'),n=get('explicit_star28')
    if(!w||!n){out.results[key]=missing(meta,'explicit_weekday_and_28_star_required');continue}
    if(d.cycle!==28||!Array.isArray(d.origins)||d.origins.length!==7||d.origins.some(i=>!Number.isInteger(i)||i<0||i>=28))throw Error('invalid 28-star cycle origins')
    out.results[key]={...C.collapse(n.map(i=>(i-d.origins[w[0]]+28)%28+1)),...meta};continue
   }
   if(d.kind==='weekday_tithi_set'){
    const w=get('vara'),a=get('tithi15')
    if(!w||!a){out.results[key]=missing(meta,'enclosing_sunrise_and_tithi_required');continue}
    if(!Array.isArray(d.by_weekday)||d.by_weekday.length!==7||d.by_weekday.some(x=>!Array.isArray(x)||x.some(i=>!Number.isInteger(i)||i<0||i>=15)))throw Error('invalid weekday tithi table')
    jobs.push({key,meta,admitted:a,target:d.by_weekday[w[0]]});continue
   }
   if(d.kind==='weekday_star_set'){
    const w=get('vara'),a=get('nakshatra')
    if(!w||!a){out.results[key]=missing(meta,'enclosing_sunrise_and_canonical_star_required');continue}
    if(!Array.isArray(d.by_weekday)||d.by_weekday.length!==7)throw Error('invalid weekday star table')
    jobs.push({key,meta,admitted:a,target:d.by_weekday[w[0]]});continue
   }
   if(adapter.evaluate?.({c,o,key,d,p,meta,out,jobs,get,missing,diag}))continue
   if(d.kind==='weekday_tithi_star_set'){
    const w=get('vara'),t=get('tithi15'),n=get('nakshatra')
    if(!w||!t||!n){out.results[key]=missing(meta,'compatible_weekday_tithi_star_required');continue}
    const row=d.by_weekday[w[0]]
    if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<0||row[0]>=15||!Number.isInteger(row[1])||row[1]<0||row[1]>=27)throw Error('invalid weekday tithi star row')
    jobs.push({key,meta,admitted:Operators.conjunction([{admitted:t,target:[row[0]]},{admitted:n,target:[row[1]]}]),target:[1]});continue
   }
   if(d.kind==='indexed_set_predicate'){
    const a=get(d.origin),b=get(d.input)
    if(!a||!b){out.results[key]=missing(meta,'compatible_'+d.origin+'_and_'+d.input+'_required');continue}
    if(!Number.isInteger(d.domain)||d.domain<1||d.domain>60||!Array.isArray(d.table)||d.table.some(row=>!Array.isArray(row)||row.some(i=>!Number.isInteger(i)||i<0||i>=d.domain))||a.some(i=>!Number.isInteger(i)||i<0||i>=d.table.length)||b.some(i=>!Number.isInteger(i)||i<0||i>=d.domain))throw Error('invalid indexed set table')
    jobs.push({key,meta,admitted:distinct(a.flatMap(i=>b.map(v=>Number(d.table[i].includes(v))))),target:[1]});continue
   }
   if(d.kind==='activity_weekday_star_set'){
    if(!act){out.results[key]=missing(meta,'explicit_activity_required');continue}
    const row=Object.hasOwn(d.by_activity,act.id)?d.by_activity[act.id]:null
    if(!row){out.results[key]={status:'determined',raw_match:false,...rawMeta,...meta};continue}
    const w=get('vara'),a=get('nakshatra')
    const values=Operators.conjunction([{admitted:w,target:[row.weekday]},{admitted:a,target:[row.star]}])
    if(!values){out.results[key]=missing(meta,'compatible_weekday_and_star_required');continue}
    jobs.push({key,meta,admitted:values,target:[1]});continue
   }
   if(d.kind==='indexed_predicate'){
    const a=get(d.origin),b=get(d.input)
    if(!a||!b){out.results[key]=missing(meta,'compatible_'+d.origin+'_and_'+d.input+'_required');continue}
    jobs.push({key,meta,admitted:Operators.indexedMatches(a,b,d.table,d.domain),target:[1]});continue
   }
   if(d.kind==='relative_cycle_category'||d.kind==='relative_cycle_mask'){
    const a=get(d.origin),b=get('nakshatra')
    if(!a||!b){out.results[key]=missing(meta,'compatible_origin_and_lunar_nakshatra_required');continue}
    if(![7,9,27].includes(d.cycle))throw Error('invalid relative cycle')
    const offsets=distinct(a.flatMap(i=>b.map(j=>(j-i+27)%27)))
    if(d.kind==='relative_cycle_mask'){jobs.push({key,meta,admitted:distinct(offsets.map(i=>i%d.cycle)),target:d.matches});continue}
    let labels
    if(d.partition){const seq=d.partition.flatMap(([name,n])=>Array(n).fill(name));if(seq.length!==27)throw Error('invalid relative partition');labels=offsets.map(i=>seq[i])}
    else labels=offsets.map(i=>d.ordinal==='raw_remainder'?(i+1)%d.cycle:i%d.cycle+1)
    out.results[key]={...C.collapse(labels),...meta};continue
   }
   if(d.kind==='solar_relative'){
    const a=get('sun_nakshatra'),b=get('nakshatra')
    if(!a||!b){out.results[key]=missing(meta,'compatible_solar_and_lunar_nakshatra_required');continue}
    const indices=distinct(a.flatMap(i=>b.map(j=>(j-i+27)%27)))
    jobs.push({key,meta,admitted:indices,target:d.matches});continue
   }
   if(d.kind==='rashi_tithi'){
    const signs=get('solar_rashi'),t=get(d.input)
    if(!signs||!t){out.results[key]=missing(meta,'compatible_solar_rashi_and_tithi_required');continue}
    const count=d.input==='tithi15'?15:d.input==='tithi30'?30:0
    if(!count||d.index_basis!=='zero_based_'+d.input+'_with_meṣa_first_solar_sign'||!Array.isArray(d.by_sign)||d.by_sign.length!==12||d.by_sign.some(a=>!Array.isArray(a)||a.some(i=>!Number.isInteger(i)||i<0||i>=count)))throw Error('invalid rashi tithi profile')
    // Cartesian product over marginal sets is a conservative enclosure.
    const vals=[...new Set(signs.flatMap(sign=>t.map(i=>Number(d.by_sign[sign].includes(i)))))]
    jobs.push({key,meta,admitted:vals,target:[1]});continue
   }
   const a=get(d.input)
   if(!a){out.results[key]=missing(meta,'compatible_'+d.input+'_required');continue}
   if(d.kind==='category'){out.results[key]={...groups(a,d.groups),...meta};continue}
   if(d.kind==='nature_match'){
    if(!act?.nature){out.results[key]=missing(meta,'traditional_activity_nature_required');continue}
    jobs.push({key,meta,admitted:a,target:p.fields.nakshatra_nature.groups[act.nature]});continue
   }
   if(d.kind==='mask'){jobs.push({key,meta,admitted:a,target:d.matches});continue}
   throw Error('unknown classical operator')
  }
  for(let offset=0;offset<jobs.length;offset+=15){
   const batch=jobs.slice(offset,offset+15),args=[batch.length,...batch.flatMap(j=>[mask(j.admitted).toString(),mask(j.target).toString()])]
   const r=run(program??=model('rule-membership'),args,diag?{diagnostics:true}:undefined)
   if(diag)diag.vm('rule-membership',r)
   if(r.status)throw Object.assign(Error(r.error),{status:r.status})
   batch.forEach((j,i)=>{const code=Number(r.output[i]);if(![0,1,2].includes(code))throw Error('invalid membership result');out.results[j.key]={...value(code),...rawMeta,...j.meta}})
  }
  out.results=Object.fromEntries(selected.map(k=>[k,out.results[k]]))
  if(diag&&selected.length)diag.event('rules',{provider:id,field_count:selected.length,determined:Object.values(out.results).filter(r=>r.status==='determined').length,unavailable:Object.values(out.results).filter(r=>r.status==='unavailable').length,underdetermined:Object.values(out.results).filter(r=>r.status==='underdetermined').length})
  return out
 }
 // Catalog defaults include pending fields, but never activate explicit opt-in rules.
 const defaultFields=v=>v===undefined&&(p.source_tier==='catalog_only'||keys.every(k=>['pending','metadata'].includes(p.fields[k].kind)))?keys.filter(k=>!p.fields[k].opt_in):v
 return {manifest,fields:v=>fields(defaultFields(v)),evaluate:(c,o={},d,shared)=>evaluate(c,{...o,fields:defaultFields(o.fields)},d,shared)}
}
module.exports={create,freeze,activity,halfTithis,monthlyTithis,weekday,planetNakshatras,sunNakshatras,natalNakshatra}
