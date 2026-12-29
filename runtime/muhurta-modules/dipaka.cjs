'use strict'
// Dedicated textual adapters. Shared arithmetic lives in muhurta-engine.cjs.
const DV=require('../dipaka-vara.cjs'),C=require('../rule-certainty.cjs'),O=require('../muhurta-operators.cjs')
const time=()=>require('./dipaka-time.cjs')
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs')
const HOUSE='whole_sign_relative_from_declared_ascendant'
const MONTH_NAMES=['chaitra','vaishakha','jyeshtha','ashadha','shravana','bhadrapada','ashvina','kartika','margashirsha','pausha','magha','phalguna']
const HOUSE_BODIES=['sun','moon','mars','mercury','jupiter','venus','saturn']
function signOfPosition(c,id){
 if(!C.compatibleFrame(c))return null
 if(id==='sun')return C.solarRashis(c)
 if(id==='moon')return C.lunarRashis(c)
 const p=c.planet_positions?.[id]
 if(!p||p.longitude_deg==null||typeof p.source!=='string'||!p.source.trim()||/mean|rotor/i.test(p.source)||p.frame!=null&&p.frame!==c.frame||p.status!=null&&!['known','determined'].includes(p.status))return null
 const x=q(p.longitude_deg)
 if(F.cmp(x,F.Q(0))<0||F.cmp(x,F.Q(360))>=0)throw Error('body longitude outside full turn')
 return C.sectors(p.longitude_deg,'30',p.angular_error_deg??'0').indices
}
function relativeHouse(c,o,body){
 if(o.housePolicy!==HOUSE)return null
 return O.relativeHouses(signOfPosition(c,'lagna'),signOfPosition(c,body))
}
function lunarMonth(c,o){
 const x=o.lunarMonth
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit lunar month object required')
 if(x.status!=null&&x.status!=='determined'||!['amanta','purnimanta'].includes(x.basis)||typeof x.source!=='string'||!x.source.trim())return null
 const i=MONTH_NAMES.indexOf(x.name)
 if(i<0)throw Error('unknown lunar month name')
 return [i]
}
const BASIS='ashvini_first_28_abhijit_after_uttarashadha'
const OVERLAY='final_quarter_uttarashadha_first_fifteenth_shravana'
const VARA='digital_weekday_candidate'
function janmaRashi(c,o){
 const x=o.janmaRashi
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x)||!Number.isInteger(x.index)||x.index<0||x.index>11)throw Error('janmaRashi requires index 0..11')
 if(x.status!=null&&x.status!=='determined'||x.convention!=='equal_sidereal_12_v1'||!C.compatibleFrame(c)||x.frame!==c.frame||typeof x.source!=='string'||!x.source.trim())return null
 return [x.index]
}
function vedhaInput(o){
 const v=o.vedha28
 if(v==null)return null
 if(typeof v!=='object'||Array.isArray(v))throw Error('explicit vedha28 object required')
 if(v.convention!==BASIS||typeof v.source!=='string'||!v.source.trim())return null
 if(!['explicit_text_attested','geometric_reconstruction','secondary_completion','printed_diagram_collated'].includes(v.mode))throw Error('unknown vedha provenance mode')
 if(!Number.isInteger(v.star)||v.star<0||v.star>27)throw Error('star28 index outside domain')
 if(v.transitStars==null||v.transitsComplete==null)return null
 if(!Array.isArray(v.transitStars)||v.transitStars.some(i=>!Number.isInteger(i)||i<0||i>27)||typeof v.transitsComplete!=='boolean')throw Error('invalid explicit transit set')
 return {...v,transitStars:[...new Set(v.transitStars)].sort((a,b)=>a-b)}
}
function overlay(c,o,d){
 if(o.abhijitPolicy!==OVERLAY||!C.compatibleFrame(c)||c.longitudes?.moon==null)return null
 return O.angularMembership(c.longitudes.moon,c.angular_error_deg?.moon??'0',d.start_deg,d.width_deg)
}
function identityDimension(k,c,o,d){
 if(k.startsWith('house_')&&HOUSE_BODIES.includes(k.slice(6)))return relativeHouse(c,o,k.slice(6))
 switch(k){
  case 'lunar_month_name':return lunarMonth(c,o)
  case 'janma_rashi':return janmaRashi(c,o)
  case 'ghataVaraPolicy':return o.ghataVaraPolicy===VARA?VARA:null
  case 'vedha28':{const v=vedhaInput(o);return v?{star:v.star,transits:v.transitStars,complete:v.transitsComplete}:null}
  case 'abhijitPolicy':return o.abhijitPolicy===OVERLAY?OVERLAY:null
  case 'abhijit_admitted':return overlay(c,o,d)
  case 'dipaka_hora_slot':{const z=time().horaState(c,o);return z.status==='determined'?z.index:null}
  case 'dipaka_pancaka_input':return time().pancakaInput(c,o)
  case 'dipaka_gandanta_transit':{const z=time().gandantaState(c,o,d);if(z.status!=='determined')return null;const x=o.dipakaGandanta;return {star:x.index,elapsed_days:F.str(F.sub(q(c.day),q(x.start))),span_days:F.str(F.sub(q(x.end),q(x.start)))}}
  default:throw Error('unknown Dipaka identity dimension')
 }
}
function weekday(c,o){const v=DV.resolve(c,o);return v.status==='determined'?[v.index]:null}
function evaluate({c,o,key,d,meta,out,jobs,get,missing}){
   if(d.kind==='dipaka_weekday_star_set'){
    const w=get('dipaka_vara'),a=get('nakshatra')
    if(!w||!a){out.results[key]=missing(meta,'explicit_dipaka_weekday_and_canonical_star_required');return true}
    if(!Array.isArray(d.by_weekday)||d.by_weekday.length!==7)throw Error('invalid weekday star table')
    jobs.push({key,meta,admitted:a,target:d.by_weekday[w[0]]});return true
   }
   if(d.kind==='dipaka_fixed_hora'){out.results[key]={...time().hora(c,o,d),...meta};return true}
   if(d.kind==='dipaka_gandanta'){out.results[key]={...time().gandantaState(c,o,d),...meta};return true}
   if(d.kind==='dipaka_pancaka'||d.kind==='dipaka_pancaka_activity'){
    const z=time().pancaka(c,o,d)
    if(z.status!=='determined'){out.results[key]={...z,...meta};return true}
    const {activity,activity_raw_exclusion,activity_status,...category}=z
    if(d.kind==='dipaka_pancaka'){out.results[key]={...category,...meta};return true}
    const {value,...detail}=category
    out.results[key]={...detail,...meta,category:value,activity,status:activity_status,raw_match:activity_raw_exclusion,...(activity_status==='unavailable'?{reason:'explicit_supported_activity_required'}:{})}
    return true
   }
   if(d.kind==='indexed_predicate'&&d.candidate_policy){
    if(o.ghataVaraPolicy!==VARA){out.results[key]=missing(meta,'explicit_ghata_weekday_candidate_required');return true}
   }
   if(d.kind==='dipaka_vedha_graph'){
    const v=vedhaInput(o)
    if(!v){out.results[key]={...missing(meta,'explicit_28_star_input_required'),raw_match:null,attested_match:null,graph_complete:null,transits_complete:null};return true}
    if(v.mode==='secondary_completion'||v.mode==='printed_diagram_collated'){out.results[key]={...missing({...meta,source_tier:'unresolved'},'vedha_profile_not_collated'),raw_match:null,attested_match:null,graph_complete:null,transits_complete:v.transitsComplete};return true}
    const complete=v.mode==='geometric_reconstruction',pairs=complete?d.candidate_pairs:d.explicit_pairs
    const match=O.graphMatch(O.graph(pairs,28,complete),v.star,v.transitStars,v.transitsComplete,complete)
    const evidence=match.partner===null?null:d.edge_evidence.find(e=>e.pair.includes(v.star)&&e.pair.includes(match.partner))??null
    out.results[key]={...match,...meta,partner_evidence:evidence,attested_match:d.explicit_pairs.some(([a,b])=>a===v.star&&v.transitStars.includes(b)||b===v.star&&v.transitStars.includes(a)),source_tier:complete?'geometric_reconstruction':'digital_text_attested',mode:v.mode,reference_star28:v.star,input_source:v.source,star_convention:BASIS,effective_match:null,effective_status:'unavailable'}
    return true
   }
   if(d.kind==='dipaka_angular_overlay'){
    const a=overlay(c,o,d)
    if(!a){out.results[key]=missing(meta,'explicit_abhijit_overlay_policy_and_compatible_longitude_required');return true}
    jobs.push({key,meta:{...meta,policy:OVERLAY,interval_deg:{start:d.start_deg,end:'2528/9',width:d.width_deg},exclusive_star_classification:false},admitted:a,target:[1]})
    return true
   }
   if(d.kind==='dipaka_boundary'){out.results[key]={...DV.resolve(c,o),...meta};return true}
   if(d.kind==='dipaka_physical_window'){out.results[key]={...DV.window(c,o,key,d),...meta};return true}
   if(d.kind==='dipaka_weekday_slot'){
    const w=get('dipaka_vara')
    if(!w){out.results[key]=missing(meta,'explicit_dipaka_vara_geometry_required');return true}
    out.results[key]={status:'determined',value:d.table[w[0]],slot_basis:'one_based_physical_partition_ordinal_only',...meta};return true
   }
   if(d.kind==='dipaka_weekday_pair'||d.kind==='dipaka_weekday_tithi'){
    const w=get('dipaka_vara'),t=get('tithi15')
    if(!w||!t){out.results[key]=missing(meta,'dipaka_weekday_and_tithi_required');return true}
    const vals=[...new Set(t.map(i=>Number(d.kind==='dipaka_weekday_pair'?d.by_class[i%5]===w[0]:d.by_weekday[w[0]]===i)))]
    jobs.push({key,meta,admitted:vals,target:[1]});return true
   }

 return false
}
module.exports={inputs:{dipaka_vara:weekday,janma_rashi:janmaRashi,lunar_month_name:lunarMonth,...Object.fromEntries(HOUSE_BODIES.map(body=>['house_'+body,(c,o)=>relativeHouse(c,o,body)]))},evaluate,identityDimension,HOUSE,MONTH_NAMES}
