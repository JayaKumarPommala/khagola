'use strict'
// Marriage 22–23, 1897 pp.53–55. Reuse legacy interval calculation.
// This is an explicitly scoped marriage reconstruction, not universal relief.
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),C=require('../rule-certainty.cjs'),B=require('../muhurta-bala-operators.cjs')
const {Q,cmp,str}=F
const V=require('../martanda-intervals.cjs')
const POLICY='martanda_23_marriage_visha_five_alternatives'
const GEOMETRY='martanda_cardinal_trisection_midpoint_sandhi'
const LORDS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const MOON_HOUSES=[4,5,9,10],LORD_HOUSES=[1,4,5,9,10]
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
const missing=reason=>({status:'unavailable',raw_match:null,reason,effective_match:null,effective_status:'unavailable'})
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
const nonblank=x=>typeof x==='string'&&!!x.trim()
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const u=xs.filter(x=>x.value===null)
 return u.length?unknown('required_condition_unresolved',u.some(x=>x.status==='unavailable')?'unavailable':'underdetermined'):known(and)
}
function union(xs){
 if(xs.every(x=>x.value===true))return known(true)
 if(xs.every(x=>x.value===false))return known(false)
 return unknown('admitted_alternatives_unresolved',xs.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
}
function fact(x,body,yes,no){
 if(!object(x)||x.body!==body||x.status!=='determined'||![yes,no].includes(x.value)||!nonblank(x.source))return unknown('source_scoped_fact_required')
 return {...known(x.value===yes),source:x.source}
}
function exactInterval(c,o,d){
 const x=o.martandaNakshatraInterval
 if(!x||c.day==null)return missing('complete_nakshatra_transit_required')
 if(!object(x))throw Error('invalid nakshatra transit')
 // Keep the old interval API unchanged; this stricter wrapper requires
 // explicit exact-boundary evidence for an effective marriage judgment.
 if(x.start_error_days==null||x.end_error_days==null)return missing('explicit_nakshatra_boundary_errors_required')
 const errors=[q(x.start_error_days),q(x.end_error_days)]
 if(errors.some(v=>cmp(v,Q(0))<0))throw Error('negative nakshatra boundary error')
 if(errors.some(v=>cmp(v,Q(0))!==0))return missing('exact_nakshatra_boundaries_required')
 const r=V.visha(c,o,d)
 if(r.status!=='determined')return {...r,raw_match:null}
 return {...r,identity_input:{policy:POLICY,axis:x.axis,frame:c.frame,day:str(q(c.day)),transit_start:str(q(x.start)),transit_end:str(q(x.end)),nakshatra_index:x.index,window_start:r.start,window_end:r.end},source_event:x.source}
}
function geometry(c,o,L){
 const x=o.martandaBhava
 if(x==null||c.day==null)return unknown('compatible_bhava_geometry_required')
 if(!object(x))throw Error('invalid bhava geometry input')
 if(!L||!C.compatibleFrame(c)||x.policy!==GEOMETRY||x.frame!==c.frame||x.axis!==(c.day_axis??'model_day')||x.day==null||cmp(q(x.day),q(c.day))!==0||x.mc_deg==null||x.mc_error_deg==null||!nonblank(x.source))return unknown('compatible_same_snapshot_midheaven_required')
 const e=q(x.mc_error_deg)
 if(cmp(e,Q(0))<0)throw Error('negative midheaven uncertainty')
 if(cmp(e,Q(0))!==0||cmp(L.error,Q(0))!==0)return unknown('exact_bhava_geometry_required','underdetermined')
 return {status:'determined',value:B.cardinalTrisection(str(L.longitude),x.mc_deg),source:x.source,mc_deg:str(B.angle(x.mc_deg))}
}
function location(g,p,houses){
 if(g.value===null)return unknown(g.reason,g.status)
 if(!p)return unknown('compatible_body_position_required')
 if(cmp(p.error,Q(0))!==0)return unknown('exact_body_position_required','underdetermined')
 const v=B.centerFraction(g.value,str(p.longitude))
 return {...known(houses.includes(v.house)&&v.fraction!=='0'),house:v.house,fraction:v.fraction}
}
function evaluate(c,o,d,interval,relief){
 const raw=exactInterval(c,o,interval)
 if(!relief)return raw
 if(raw.status!=='determined')return raw
 if(!raw.raw_match)return {...raw,relief_basis:[],condition_trace:null}
 const x=o.martandaVishaRelief
 if(x!=null&&!object(x))throw Error('invalid Visha evidence')
 const a=x&&x.policy===POLICY&&x.frame===c.frame&&x.axis===(c.day_axis??'model_day')&&x.day!=null&&cmp(q(x.day),q(c.day))===0?x:{}
 for(const k of ['lord_nature','lagna_lord_strength','lagna_lord_location']){
  if(a[k]!=null&&(!object(a[k])||Object.keys(a[k]).some(b=>!LORDS.includes(b))))throw Error('invalid Visha subject evidence')
 }
 const G=require('./martanda-graha.cjs'),policy=a.graha_policy
 let computed=null
 if(policy!==undefined){
  if(!object(policy)||policy.nature!==G.NATURE||!nonblank(policy.source)||policy.aspect!==undefined&&(![G.NONZERO,G.FULL].includes(policy.aspect)||!G.DIRECTIONS.includes(policy.friendship_direction)))return missing('compatible_martanda_graha_policy_required')
  if(Object.hasOwn(a,'lord_nature')||policy.aspect!==undefined&&Object.hasOwn(a,'moon_aspect'))throw Error('choose computed or attested Visha graha evidence, not both')
  computed=G.nature(c)
  if(!computed)return missing('compatible_martanda_graha_snapshot_required')
 }
 const moon=B.bodyPosition(c,'moon'),L=B.bodyPosition(c,'lagna'),g=geometry(c,o,L)
 const lordNature=b=>computed?computed.saumya[b]:fact(a.lord_nature?.[b],b,'saumya','anya')
 const moonLords=moon?[...new Set(moon.signs.map(i=>LORDS[i]))]:[]
 const nature=moonLords.length?union(moonLords.map(lordNature)):unknown('compatible_moon_position_required')
 // The negative aspect fact must refer to the complete eligible scope,
 // not absence of an aspect from just one selected planet.
 const aspect=computed&&policy.aspect?G.friendlyBeneficAspect(computed,policy.aspect,policy.friendship_direction):a.moon_aspect?.scope==='all_other_classical_grahas'?fact(a.moon_aspect,'moon','qualifying_present','qualifying_absent'):unknown('complete_friendly_benefic_aspect_fact_required')
 const d9=moon?C.sectors(str(moon.longitude),'10/3',str(moon.error)).indices:null
 const own=d9?{...union(d9.map(i=>known(i%12===3))),navamsa_cells:d9}:unknown('compatible_moon_position_required')
 const moonHouse=location(g,moon,MOON_HOUSES)
 const lagnaLords=L?[...new Set(L.signs.map(i=>LORDS[i]))]:[]
 const lordBranches=lagnaLords.map(body=>{
  const p=B.bodyPosition(c,body),loc=location(g,p,LORD_HOUSES)
  // Marriage v.24 expressly prohibits Moon in Lagna and Mercury in 10.
  // Other potentially prohibited placements require independent scope
  // evidence; do not infer permission merely from kendra membership.
  if(loc.house===1&&body==='moon'||loc.house===10&&body==='mercury')loc.value=false
  const strength=loc.value===false?unknown('not_required'):fact(a.lagna_lord_strength?.[body],body,'strong','not_strong')
  const permitted=loc.value===false?unknown('not_required'):a.lagna_lord_location?.[body]?.house===loc.house&&Number.isInteger(loc.house)?fact(a.lagna_lord_location[body],body,'permitted','prohibited'):unknown('matching_lagna_lord_house_permission_required')
  return {body,position:p?{longitude:str(p.longitude),error:str(p.error),source:p.source}:null,location:loc,strength,permitted,criterion:combine([loc,strength,permitted],true)}
 })
 const lord=lordBranches.length?union(lordBranches.map(x=>x.criterion)):unknown('compatible_lagna_position_required')
 const trace={benefic_moon_sign_lord:{...nature,lords:moonLords},friendly_benefic_aspect:aspect,moon_own_navamsa:own,moon_permitted_house:moonHouse,strong_lagna_lord_permitted_house:{...lord,branches:lordBranches}}
 const state=combine(Object.values(trace),false)
 const semantic=v=>({status:v.status,value:v.value,...(v.house!=null?{house:v.house,fraction:v.fraction}:{}),...(v.navamsa_cells?{navamsa_cells:v.navamsa_cells}:{})})
 const pos=p=>p?{longitude:str(p.longitude),error:str(p.error)}:null
 const id={...raw.identity_input,...(computed?{graha_policy:{nature:policy.nature,aspect:policy.aspect??null,friendship_direction:policy.friendship_direction??null},graha_signs:computed.positions,graha_papa:Object.fromEntries(Object.entries(computed.papa).map(([k,v])=>[k,semantic(v)])),moon_nature_tithi30:computed.papa.moon.tithi30??null}:{}),moon:pos(moon),lagna:pos(L),mc_deg:g.mc_deg??null,moon_lords:moonLords,nature_facts:Object.fromEntries(moonLords.map(b=>[b,semantic(lordNature(b))])),aspect:semantic(aspect),own_navamsa:semantic(own),moon_house:semantic(moonHouse),lagna_lords:lordBranches.map(v=>({body:v.body,position:v.position?{longitude:v.position.longitude,error:v.position.error}:null,location:semantic(v.location),strength:semantic(v.strength),permitted:semantic(v.permitted)}))}
 return {...raw,status:state.status,raw_match:state.value,...(state.reason?{reason:state.reason}:{}),identity_input:state.status==='determined'?id:null,source_event:{interval:raw.source_event,...(computed?{graha_policy:policy.source,graha_positions:computed.source_event,nature_authority:'Martanda 2.3 printed p.7',friendship_authority:'Martanda Marriage 4–5 printed pp.33–34',aspect_authority:'Martanda Marriage 34 printed p.66'}:{}),moon:moon?.source??null,lagna:L?.source??null,geometry:g.source??null,nature:Object.fromEntries(moonLords.map(b=>[b,lordNature(b).source??null])),aspect:aspect.source??null,lagna_lords:lordBranches.map(v=>({body:v.body,position:v.position?.source??null,strength:v.strength.source??null,permission:v.permitted.source??null}))},condition_trace:trace,...(computed?{graha_trace:{policy:{nature:policy.nature,aspect:policy.aspect??null,friendship_direction:policy.friendship_direction??null},papa:computed.papa,mercury_branches:computed.mercuryBranches,positions:computed.positions}}:{}),relief_basis:Object.entries(trace).filter(([,v])=>v.value===true).map(([k])=>k),qualification:'Selected five alternative Visha relief conditions only. No automatic cancellation of other marriage restrictions.'}
}
module.exports={evaluate,POLICY,MOON_HOUSES,LORD_HOUSES}
