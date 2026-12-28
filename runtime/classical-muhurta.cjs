'use strict'
// Independent named textual profiles. No fallback to another text.
function freeze(x){if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x}
const profiles=freeze(require('../src/svm/classical-muhurta-profiles.json'))
const C=require('./rule-certainty.cjs'),G=require('./rule-geometry.cjs'),F=require('./rational.cjs')
const {model,run}=require('../compiler/svm.cjs')
const {Q,cmp,floor,div}=F
const DV=require('./dipaka-vara.cjs')
function sunNakshatras(c){if(!C.compatibleFrame(c)||c.longitudes?.sun==null)return null;const a=G.q(c.longitudes.sun);if(cmp(a,Q(0))<0||cmp(a,Q(360))>=0)throw Error('solar longitude outside full turn');return C.sectors(c.longitudes.sun,'40/3',c.angular_error_deg?.sun??'0').indices}
function dipakaWeekday(c,o){const v=DV.resolve(c,o);return v.status==='determined'?[v.index]:null}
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
function create(id){
 if(!Object.hasOwn(profiles,id))throw Error('unknown classical witness')
 const p=profiles[id],keys=Object.keys(p.fields)
 function fields(v){const a=v===undefined?keys.filter(k=>p.fields[k].kind!=='pending'&&!p.fields[k].opt_in):v==='all'?keys.slice():typeof v==='string'?[v]:Array.isArray(v)?Array.from(v):null
  if(!a||a.some(k=>!keys.includes(k))||new Set(a).size!==a.length)throw Error('unknown or repeated classical rule field')
  return a
 }
 function evaluate(c={},o={},diag){
  const selected=fields(o.fields),act=activity(o.activity??c.activity),out={provider:id,version:'0.1',author:p.author,edition:p.edition,source_tier:p.source_tier,sources:p.sources.slice(),results:{},astronomical_provider:c.astronomical_provider??'caller_supplied',frame:c.frame??null}
  const jobs=[],memo={}
  function get(k){if(!Object.hasOwn(memo,k))memo[k]=k==='natal_nakshatra'?natalNakshatra(c,o):k==='solar_rashi'?C.solarRashis(c):k==='sun_nakshatra'?sunNakshatras(c):k==='dipaka_vara'?dipakaWeekday(c,o):k==='nakshatra'?C.nakshatras(c):k==='jupiter_nakshatra'?planetNakshatras(c,'jupiter'):k==='vara'?weekday(c,o):k==='half_tithi'?halfTithis(c):k==='tithi15'?C.tithis(c):monthlyTithis(c);return memo[k]}
  const rawMeta={effective_match:null,effective_status:'unavailable',qualification:'Raw traditional rule only; cancellation and full activity suitability not evaluated'}
  const missing=(meta,reason)=>({status:'unavailable',reason,...meta})
  for(const key of selected){
   const d=p.fields[key],meta={verses:d.verse??null,source_tier:d.kind==='pending'?'unresolved':d.source_tier??p.source_tier,source:d.source??p.sources[0],...(d.note?{note:d.note}:{})}
   if(d.kind==='pending'){out.results[key]=missing(meta,'edition_collation_pending');continue}
   if(d.kind==='metadata'){out.results[key]={status:'determined',value:d.value.slice(),...meta};continue}
   if(d.activity&&act?.id!==d.activity){out.results[key]=missing(meta,act?'activity_not_applicable':'activity_required');continue}
   if(d.kind==='padavi_commentary_chronogram'){out.results[key]={...require('./padavi-chronogram.cjs').evaluate(o,d),...meta};continue}
   if(d.kind==='mala_word_numeral'||d.kind==='mala_digit_sequence'){out.results[key]={...require('./mala-numerals.cjs').evaluate(key,o,p),...meta};continue}
   if(d.kind==='kalpadruma_quoted_year'){out.results[key]={...require('./kalpadruma-year.cjs').evaluate(o,d),...meta};continue}
   if(d.kind==='martanda_house_math'){out.results[key]={...require('./martanda-house.cjs').evaluate(key,o),...meta};continue}
   if(d.kind==='martanda_visha_interval'){out.results[key]={...require('./martanda-intervals.cjs').visha(c,o,d),...meta};continue}
   if(d.kind==='martanda_lunation'){out.results[key]={...require('./martanda-intervals.cjs').lunation(c,o),...meta};continue}
   if(d.kind==='dipaka_boundary'){out.results[key]={...DV.resolve(c,o),...meta};continue}
   if(d.kind==='dipaka_physical_window'){out.results[key]={...DV.window(c,o,key,d),...meta};continue}
   if(d.kind==='dipaka_weekday_slot'){
    const w=get('dipaka_vara')
    if(!w){out.results[key]=missing(meta,'explicit_dipaka_vara_geometry_required');continue}
    out.results[key]={status:'determined',value:d.table[w[0]],slot_basis:'one_based_physical_partition_ordinal_only',...meta};continue
   }
   if(d.kind==='dipaka_weekday_pair'||d.kind==='dipaka_weekday_tithi'){
    const w=get('dipaka_vara'),t=get('tithi15')
    if(!w||!t){out.results[key]=missing(meta,'dipaka_weekday_and_tithi_required');continue}
    const vals=[...new Set(t.map(i=>Number(d.kind==='dipaka_weekday_pair'?d.by_class[i%5]===w[0]:d.by_weekday[w[0]]===i)))]
    jobs.push({key,meta,admitted:vals,target:[1]});continue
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
   if(d.kind==='triple'){
    const w=get('vara'),t=get('tithi30'),n=get('nakshatra')
    if(!w||!t||!n){out.results[key]=missing(meta,'weekday_tithi_nakshatra_required');continue}
    const [target,star]=d.weekdays[w[0]],allowed=w[0]===2?[14]:[target,target+15]
    // Conservative Cartesian product of marginal sets, never narrower than true joint set.
    const vals=[...new Set(t.flatMap(x=>n.map(y=>allowed.includes(x)&&y===star)))]
    jobs.push({key,meta,admitted:vals.map(Number),target:[1]});continue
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
 // Catalog-only providers return explicit pending fields by default.
 return {fields:v=>fields(v===undefined&&(p.source_tier==='catalog_only'||keys.every(k=>['pending','metadata'].includes(p.fields[k].kind)))?'all':v),evaluate:(c,o={},d)=>evaluate(c,{...o,fields:o.fields===undefined&&(p.source_tier==='catalog_only'||keys.every(k=>['pending','metadata'].includes(p.fields[k].kind)))?'all':o.fields},d)}
}
module.exports={create,profiles,activity,halfTithis,monthlyTithis,weekday,planetNakshatras,sunNakshatras,dipakaWeekday}
