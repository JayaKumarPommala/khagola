'use strict'
const F=require('../rational.cjs'),{q}=require('../rule-geometry.cjs'),O=require('../muhurta-operators.cjs'),C=require('../rule-certainty.cjs'),E=require('../muhurta-engine.cjs')
const {Q,cmp,add,sub,str,mod,abs}=F
const unavailable=reason=>({status:'unavailable',raw_match:null,reason})
const BODIES=['sun','moon','mars','mercury','jupiter','venus','saturn']
const AGE='mala_288_visibility_cycle_elapsed_model_days'
function selected(o){const x=o.malaBala;if(x==null)return null;if(typeof x!=='object'||Array.isArray(x)||!BODIES.includes(x.body))throw Error('explicit classical graha selection required');return x}
function finish(values,identity,extra={}){
 const possible=[...new Set(values)]
 return {status:possible.length===1?'determined':'underdetermined',value:possible.length===1?possible[0]:null,possible,identity_input:identity,...extra}
}
// A source-specific time convention, not a generic Bala formula.
const DAYLIGHT='mala_daylight_quarters_and_midpoint'
function daylightState(c,o){
 const x=o.malaDaylight
 if(!x||c.day==null||x.policy!==DAYLIGHT||x.axis!==(c.day_axis??'model_day')||x.eventsComplete!==true||typeof x.source!=='string'||!x.source.trim()||x.sunrise==null||x.sunset==null||x.sunrise_error_days==null||x.sunset_error_days==null)return unavailable('complete_exact_daylight_required')
 const errors=[q(x.sunrise_error_days),q(x.sunset_error_days)]
 if(errors.some(e=>cmp(e,Q(0))<0))throw Error('negative daylight uncertainty')
 if(errors.some(e=>cmp(e,Q(0))!==0))return unavailable('exact_daylight_required')
 const a=q(x.sunrise),b=q(x.sunset),t=q(c.day)
 if(cmp(b,a)<=0||cmp(sub(b,a),Q(2))>=0)throw Error('invalid daylight span')
 if(c.sunrise&&(cmp(q(c.sunrise.start),a)!==0||cmp(q(c.sunrise.end),b)<=0))throw Error('daylight conflicts with enclosing sunrise')
 if(cmp(t,a)<0||cmp(t,b)>=0)return unavailable('outside_attested_daylight')
 const span=sub(b,a),quarter=F.div(span,Q(4)),mid=add(a,F.div(span,Q(2))),cut=add(a,quarter)
 const value=cmp(t,cut)<0?'first_prahara':cmp(t,mid)<0?'later_before_midday':cmp(t,mid)>0?'after_midday':'exact_midday'
 return {status:'determined',value,first_prahara_end:str(cut),midday:str(mid),sunrise:str(a),sunset:str(b),source_event:x.source,identity_input:{policy:DAYLIGHT,axis:x.axis,elapsed_days:str(sub(t,a)),daylight_days:str(span)},qualification:'Quarter-day prahara and strict-after-midday interpretation explicitly reconstructed from supplied physical daylight. No night relief inferred.'}
}
function undertakingScope(c,o){
 const x=o.malaUndertaking,act=o.activity??c.activity
 if(!x||!act||x.activity_id!==act.id||!['journey','battle','other'].includes(x.classification)||typeof x.source!=='string'||!x.source.trim())return unavailable('explicit_matching_undertaking_scope_required')
 // Known journey/battle IDs cannot be relabelled other to obtain relief.
 const known={travel:'journey',boat_travel:'journey',journey:'journey',war:'battle',battle:'battle',combat:'battle'}
 if(Object.hasOwn(known,act.id)&&known[act.id]!==x.classification)throw Error('undertaking classification contradicts activity')
 return {status:'determined',value:x.classification,source_event:x.source,identity_input:{activity_id:act.id,classification:x.classification},qualification:'Explicit source-scope declaration; no inference of general suitability.'}
}
function evaluate(c,o,d){
 if(d.component==='native_lunar_gochara')return require('./mala-lunar-gochara.cjs').evaluate(c,o,d)
 if(d.component==='cintamani_cited_moon'){
  if(o.cintamaniGocara?.citation!=='mala_244_cintamani_141')return unavailable('explicit_mala_244_citation_selection_required')
  const r=require('../cintamani-gochara.cjs').evaluate(c,o,'moon_gochara_v7_valence')
  return {status:r.status,raw_match:r.raw_match??null,value:r.value??null,...(r.reason?{reason:r.reason}:{}),identity_input:r.identity_input??null,source_event:r.source_event??null,cited_reference:r,qualification:'Cited lunar condition only; no automatic substitution for strong Moon or favorable full performer Gocara.'}
 }
 if(d.component==='daylight_state')return daylightState(c,o)
 if(d.component==='undertaking_scope')return undertakingScope(c,o)
 if(d.component==='necessary_tuesday'){
  const act=o.activity??c.activity,w=E.weekday(c,o)
  if(!act||!w)return unavailable('explicit_activity_and_enclosing_sunrise_required')
  const values=[...new Set(w.map(i=>i===2))]
  return {status:values.length===1?'determined':'underdetermined',raw_match:values.length===1?values[0]:null,identity_input:{activity_id:act.id,weekday:w},qualification:'Tuesday membership only, not necessity or relief.'}
 }
 if(d.component==='lunar_age'){
  const a=o.malaLunarAge
  if(a==null||c.day==null)return unavailable('explicit_lunar_visibility_cycle_required')
  if(typeof a!=='object'||Array.isArray(a))throw Error('invalid lunar visibility cycle')
  if(a.policy!==AGE||a.axis!==(c.day_axis??'model_day')||a.eventsComplete!==true||a.event_kind!=='successive_first_and_last_visibility'||typeof a.source!=='string'||!a.source.trim()||a.rise==null||a.set==null||a.rise_error_days==null||a.set_error_days==null)return unavailable('complete_visibility_event_evidence_required')
  const errors=[q(a.rise_error_days),q(a.set_error_days)]
  if(errors.some(x=>cmp(x,Q(0))<0))throw Error('negative event uncertainty')
  if(errors.some(x=>cmp(x,Q(0))!==0))return unavailable('exact_visibility_events_required')
  const rise=q(a.rise),set=q(a.set),t=q(c.day)
  if(cmp(set,rise)<=0)throw Error('reversed lunar visibility events')
  if(cmp(sub(set,rise),Q(4))<0)return unavailable('age_windows_overlap')
  if(cmp(t,rise)<0||cmp(t,set)>=0)return unavailable('outside_attested_visible_cycle')
  const age=cmp(t,add(rise,Q(d.young_days)))<0?'young':cmp(t,sub(set,Q(d.old_days)))>=0?'old':'neither'
  return {status:'determined',value:age,raw_match:age!=='neither',identity_input:{policy:AGE,axis:a.axis,elapsed_days:str(sub(t,rise)),span_days:str(sub(set,rise))},source_event:a.source,alternative_young_favorable:age==='young',effective_match:null,effective_status:'unavailable',qualification:'Visibility event interpretation and elapsed days are explicit reconstruction; not ordinary daily moonrise/moonset, not total lunar strength.'}
 }
 const x=selected(o)
 if(!x)return unavailable('explicit_mala_graha_selection_required')
 const body=x.body
 if(d.component==='nature'){
  if(body==='moon'){
   const ts=E.monthlyTithis(c);if(!ts)return unavailable('lunar_phase_required')
   return finish(ts.map(i=>i<15?d.moon_paksha[0]:d.moon_paksha[1]),{body,tithi30:ts},{body,qualification:'Paksha-dependent planetary nature, not total Bala.'})
  }
  if(body==='mercury'){
   const a=x.mercury_association
   if(!a||!['with_malefic','without_malefic'].includes(a.value)||typeof a.source!=='string'||!a.source.trim())return unavailable('explicit_mercury_association_required')
   return finish([d.mercury_association[a.value]],{body,association:a.value},{body,association_source:a.source,qualification:'Source-specific nature, no conjunction orb inferred.'})
  }
  return finish([d.fixed_nature[body]],{body},{body,qualification:'Traditional nature, not strength.'})
 }
 const signs=O.signOfPosition(c,body)
 if(!signs)return unavailable('compatible_graha_position_required')
 if(d.component==='dignity'){
  const [sign,degree]=d.exaltation[body],nadir=(sign+6)%12,p=require('../muhurta-bala-operators.cjs').bodyPosition(c,body)
  const point=longitude=>{const x=mod(sub(p.longitude,Q(longitude)),Q(360)),distance=cmp(x,Q(180))<=0?x:sub(Q(360),x);return {distance_deg:str(distance),match:cmp(distance,p.error)>0?false:cmp(p.error,Q(0))===0?true:null}}
  return finish(signs.map(i=>i===sign?'exaltation_sign':i===nadir?'debilitation_sign':'other_sign'),{body,signs,longitude_deg:str(p.longitude),angular_error_deg:str(p.error)},{body,position_source:p.source,admitted_signs:signs,peak:point(sign*30+degree),nadir:point((sign*30+degree+180)%360),exaltation_sign:sign,peak_longitude_deg:String(sign*30+degree),debilitation_sign:nadir,nadir_longitude_deg:String((sign*30+degree+180)%360),qualification:'Sign dignity and source peak/nadir only; no linear uccha-bala or total strength inferred.'})
 }
 if(d.component==='aspect'){
  if(!BODIES.includes(x.target_body)||x.target_body===body)return unavailable('distinct_explicit_aspect_target_required')
  const targets=O.signOfPosition(c,x.target_body);if(!targets)return unavailable('compatible_aspect_target_required')
  const houses=O.relativeHouses(signs,targets),special=d.full_special[body]??[]
  return finish(houses.map(h=>special.includes(h)?'1':d.fractions[h]??'0'),{body,target_body:x.target_body,relative_sign_houses:houses},{body,target_body:x.target_body,relative_sign_houses:houses,position_source:c.planet_positions?.[body]?.source??c.source_provenance?.[body]??'prepared_snapshot',target_position_source:c.planet_positions?.[x.target_body]?.source??c.source_provenance?.[x.target_body]??'prepared_snapshot',unit:'fraction_of_listed_sign_aspect',qualification:'Discrete sign aspect only; zero denotes no listed aspect, not absence of every other aspect system.'})
 }
 throw Error('unknown Mala strength component')
}
module.exports={evaluate,AGE,DAYLIGHT}
