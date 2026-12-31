'use strict'
// Rule-scoped comparison records. Keys identify precisely the consumed
// classification sets; snapshot identity remains a separate diagnostic.
const {createHash}=require('node:crypto')
const C=require('./rule-certainty.cjs'),M=require('./classical-muhurta.cjs')
const {q}=require('./rule-geometry.cjs'),F=require('./rational.cjs')
const {Q,add,mod,str}=F
const canonical=x=>x===undefined?null:x===null||typeof x!=='object'?x:Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]))
const hash=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex')
const distinct=a=>a==null?null:[...new Set(a)].sort((a,b)=>a-b)
const rat=x=>x==null?null:str(q(x))
function records(c,o,p,snapshot){
 const r=p.results??{},memo={},out={}
 const timeRat=x=>x==null?null:(c.day_axis??'model_day')==='model_day'&&c.epoch_julian_date!=null?str(add(q(c.epoch_julian_date),q(x))):rat(x)
 const snapshotKey=hash({schema:'khagola.rule-snapshot/2',context:snapshot.context_key,angular:snapshot.input_key,coordinate_origin:c.coordinate_origin??'unspecified',planets:Object.fromEntries(Object.entries(c.planet_positions??{}).map(([k,v])=>[k,{longitude_deg:rat(v.longitude_deg),angular_error_deg:rat(v.angular_error_deg??'0')}]))})
 const get=k=>{
  if(Object.hasOwn(memo,k))return memo[k]
  let a
  if(k.startsWith('bala_field:'))return memo[k]=r[k.slice(11)]?.identity_input??null
  switch(k){
   case 'martanda_ingress_sign':a=require('./muhurta-modules/martanda-events.cjs').ingressSign(c,o);break
   case 'martanda_ingress_window_input':{const x=r.sankranti_single_side_window;a=x?.status==='determined'?{sign:x.entered_sign,elapsed:x.elapsed_days}:null;break}
   case 'martanda_vedha_mercury_input':case 'martanda_vedha_venus_input':case 'martanda_vedha_jupiter_input':case 'martanda_vedha_mars_input':case 'martanda_vedha_saturn_input':case 'martanda_vedha_sun_input':case 'martanda_vedha_moon_input':{const body=k.split('_')[2],d=M.profiles['muhurta-martanda'].fields['gochara_'+body+'_vedha_raw'];a=require('./muhurta-modules/martanda-events.cjs').vedhaInputs(c,o,d);if(a&&Object.values(a.blockers).some(x=>x===null))a=null;break}
   case 'named_yoga_window_input':{const x=r.yoga_initial_window??r.yoga_initial_ghati;a=x?.status==='determined'?{index:x.yoga_index,elapsed_days:x.elapsed_days,span_days:x.span_days}:null;break}
   case 'half_tithi':a=M.halfTithis(c);break
   case 'tithi30':a=M.monthlyTithis(c);break
   case 'tithi15':a=C.tithis(c);break
   case 'tithi_class':a=distinct(get('tithi15')?.map(i=>i%5));break
   case 'vara':a=M.weekday(c,o);break
   case 'dipaka_vara':a=M.dipakaWeekday(c,o);break
   case 'dipaka_varavela_active_cell':case 'dipaka_kulika_day_active_cell':case 'dipaka_kulika_night_active_cell':{
    const z=require('./dipaka-vara.cjs').partitionState(c,o,k.slice(7,-5));a=z.status==='determined'?z.cell:null;break
   }
   case 'dipaka_hora_slot':case 'dipaka_pancaka_input':case 'dipaka_gandanta_transit':a=require('./muhurta-modules/dipaka.cjs').identityDimension(k,c,o,M.profiles['muhurta-dipaka'].fields.gandanta_nakshatra_active);break
   case 'sun_nakshatra':a=M.sunNakshatras(c);break
   case 'house_sun':case 'house_moon':case 'house_mars':case 'house_mercury':case 'house_jupiter':case 'house_venus':case 'house_saturn':a=require('./muhurta-operators.cjs').relativeHouse(c,o,k.slice(6));break
   case 'lagna_sign':a=require('./muhurta-operators.cjs').signOfPosition(c,'lagna');break
   case 'lunar_month_name':a=require('./muhurta-operators.cjs').lunarMonth(c,o);break
   case 'padavi_eclipse_days_input':{const x=r.visible_eclipse_three_day_core;a=x?.status==='determined'?{event_kind:x.event_kind,elapsed_days:x.elapsed_days,event_offset_days:x.event_offset_days,sunrise_offsets_days:x.sunrise_offsets_days}:null;break}
   case 'martanda_muhurta_cell':{const z=r.day_night_muhurta;a=z?.status==='determined'?{part:z.part,index:z.index}:null;break}
   case 'solar_rashi':a=C.solarRashis(c);break
   case 'lunar_rashi':a=C.lunarRashis(c);break
   case 'janma_rashi':a=require('./muhurta-operators.cjs').janmaRashi(c,o);break
   case 'natal_house_sun':case 'natal_house_moon':case 'natal_house_mars':case 'natal_house_mercury':case 'natal_house_jupiter':case 'natal_house_venus':case 'natal_house_saturn':a=require('./muhurta-operators.cjs').natalHouse(c,o,k.slice(12));break
   case 'explicit_star28':a=require('./muhurta-operators.cjs').explicitStar28(c,o);break
   case 'ghataVaraPolicy':case 'vedha28':case 'abhijitPolicy':case 'abhijit_admitted':a=require('./muhurta-modules/dipaka.cjs').identityDimension(k,c,o,M.profiles['muhurta-dipaka'].fields.abhijit_overlay);break
   case 'nakshatra':a=C.nakshatras(c);break
   case 'jupiter_nakshatra':a=M.planetNakshatras(c,'jupiter');break
   case 'natal_nakshatra':a=o.natalNakshatra&&o.natalNakshatra.frame===c.frame?[o.natalNakshatra.index]:null;break
   case 'activity_id':a=(o.activity??c.activity)?.id??null;break
   case 'activity_nature':a=(o.activity??c.activity)?.nature??null;break
   case 'yoga_index':a=r.nitya_yoga?.possible_indices??null;break
   default:throw Error('unknown rule identity dimension')
  }
  return memo[k]=a??null
 }
 function emit(field,semantic,deps,result,status=result.status,value=result.raw_match??result.value??result.name??result.index??null){
  // Rule IDs, editions and providers are provenance, not input keys.
  const relevant=Object.fromEntries(deps.map(k=>[k,get(k)]))
  const needsStar=deps.some(k=>['nakshatra','sun_nakshatra','jupiter_nakshatra','natal_nakshatra','yoga_index'].includes(k)),needsVara=deps.includes('vara')
  const ctx={schema:'khagola.rule-context/2',semantic_id:semantic,
   ...(needsStar?{frame:c.frame??null,coordinate_origin:c.coordinate_origin??'unspecified',nakshatra_basis:'27_equal_sectors'}:{}),
   ...(needsVara?{weekday_policy:'enclosing_sunrise_sunday_zero',max_span_days:'2',calendar_policy:c.calendar_policy??'unspecified'}:{})}
  if(deps.some(k=>k.startsWith('bala_field:'))){ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified';ctx.component_convention=result.identity_input?.policy??'witness_specific_component'}
  if(deps.includes('dipaka_vara')){ctx.weekday_policy=require('./dipaka-vara.cjs').POLICY;ctx.max_span_days='2';ctx.calendar_policy=c.calendar_policy??'unspecified'}
  if(deps.some(k=>k.startsWith('dipaka_')&&k.endsWith('_cell'))){ctx.interval_policy=o.dipakaVara?.intervalPolicy??null;ctx.partition_basis='physical_day_8_or_15_night_15_half_open'}
  if(deps.includes('dipaka_hora_slot'))ctx.hora_policy=o.horaPolicy??null
  if(deps.includes('dipaka_pancaka_input')){ctx.pancaka_policy=o.dipakaPancaka?.policy??null;ctx.month_basis=o.dipakaPancaka?.month_basis??null;ctx.frame=c.frame??null}
  if(deps.includes('dipaka_gandanta_transit')){ctx.gandanta_policy=o.dipakaGandanta?.policy??null;ctx.frame=c.frame??null;ctx.star_basis='equal_sidereal_27_no_abhijit_v1'}
  if(deps.some(k=>k.startsWith('house_'))){ctx.house_policy=o.housePolicy??null;ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified'}
  if(deps.includes('lunar_month_name'))ctx.month_basis=o.lunarMonth?.basis??null
  if(deps.includes('martanda_muhurta_cell')){ctx.interval_policy=o.martandaDayNight?.policy??null;ctx.partition_basis='physical_day_night_15_half_open'}
  if(deps.includes('named_yoga_window_input')){ctx.yoga_policy=o.yogaTransit?.policy??null;ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified'}
  if(deps.some(k=>k.startsWith('natal_house_'))){ctx.natal_rashi_basis='equal_sidereal_12_v1';ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified';ctx.reference='natal_rashi_not_ascendant'}
  if(deps.includes('explicit_star28'))ctx.star_basis='ashvini_first_28_abhijit_after_uttarashadha'
  if(deps.some(k=>k.startsWith('martanda_ingress_'))){ctx.frame=c.frame??null;ctx.ingress_policy=o.martandaIngress?.policy??null}
  if(deps.some(k=>k.startsWith('martanda_vedha_'))){ctx.frame=c.frame??null;ctx.vedha_reference=o.martandaVedha?.reference??null;ctx.vedha_scope=o.martandaVedha?.scope??null}
  if(deps.includes('padavi_eclipse_days_input'))ctx.eclipse_policy=o.padaviEclipse?.policy??null
  if(deps.includes('janma_rashi')){ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified';ctx.natal_rashi_basis='equal_sidereal_12_v1'}
  if(deps.includes('ghataVaraPolicy'))ctx.ghata_weekday_reading=o.ghataVaraPolicy??null
  if(deps.includes('vedha28')){ctx.star_basis='ashvini_first_28_abhijit_after_uttarashadha';ctx.graph_mode=o.vedha28?.mode??null}
  if(deps.includes('abhijit_admitted')){ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified';ctx.overlay_policy=o.abhijitPolicy??null;ctx.overlay_basis='nonexclusive_equal27_fractional_overlay'}
  if(deps.includes('solar_rashi')||deps.includes('lunar_rashi')||deps.includes('lagna_sign')){ctx.frame=c.frame??null;ctx.coordinate_origin=c.coordinate_origin??'unspecified';ctx.solar_rashi_basis='12_equal_sidereal_sectors_half_open'}
  if(deps.some(k=>k.startsWith('tithi')||k==='half_tithi')){ctx.phase_basis='monthly_elongation_half_open';ctx.coordinate_origin=c.coordinate_origin??'unspecified'}
  const input_key=hash({schema:'khagola.rule-input/1',semantic_id:semantic,inputs:relevant})
  const complete=Object.values(relevant).every(x=>x!==null)
  // An incomplete or nonscalar record cannot pretend to be a determined
  // comparable classification. Preserve provider result separately.
  const comparable=complete&&['boolean','string','number'].includes(typeof value)
  const extended=deps.some(k=>k.startsWith('bala_field:'))||deps.includes('padavi_eclipse_days_input')||deps.some(k=>k.startsWith('martanda_ingress_')||k.startsWith('martanda_vedha_'))||deps.some(k=>k.startsWith('natal_house_'))||deps.includes('explicit_star28')||deps.includes('named_yoga_window_input')||deps.some(k=>k.startsWith('house_'))||deps.includes('lunar_month_name')||deps.includes('martanda_muhurta_cell')||deps.includes('dipaka_pancaka_input')||deps.includes('dipaka_gandanta_transit')||deps.includes('janma_rashi')||deps.includes('vedha28')||deps.includes('abhijit_admitted')
  const scopedSnapshot=deps.includes('dipaka_vara')&&get('dipaka_vara')&&Array.isArray(o.dipakaVara?.cycles)?hash({snapshotKey,policy:o.dipakaVara.policy,axis:c.epoch_julian_date!=null?'julian_date_ut':o.dipakaVara.axis,cycles:o.dipakaVara.cycles.map(z=>({sunrise:timeRat(z.sunrise),sunset:timeRat(z.sunset),next_sunrise:timeRat(z.next_sunrise),weekday:z.weekday}))}):snapshotKey
  out[field]={semantic_id:semantic,rule_id:p.provider+'.'+field,edition_id:p.edition,...(result.source_witness_id?{source_witness_id:result.source_witness_id}:{}),source_tier:result.source_tier??p.source_tier??'digital_transcription_audit',
   context_key:hash(ctx),input_key,rule_input_key:input_key,snapshot_input_key:extended?hash({snapshot:scopedSnapshot,inputs:relevant,source:deps.some(k=>k.startsWith('bala_field:'))?{geometry:result.source_geometry??null,event:result.source_event??null,position:result.position_source??null,target_position:result.target_position_source??null,ascendant:result.ascendant_source??null,nature:result.nature_source??null,association:result.association_source??null}:deps.includes('padavi_eclipse_days_input')?{source:o.padaviEclipse?.source??null,time:timeRat(o.padaviEclipse?.time),sunrises:o.padaviEclipse?.sunrises?.map(timeRat)??null}:deps.some(k=>k.startsWith('martanda_ingress_'))?{source:o.martandaIngress?.source??null,time:timeRat(o.martandaIngress?.time)}:deps.some(k=>k.startsWith('martanda_vedha_'))?{source:o.martandaVedha?.source??null,natal:o.janmaRashi?.source??null,positions:Object.fromEntries(Object.entries(c.planet_positions??{}).map(([id,v])=>[id,v.source??null]))}:deps.some(k=>k.startsWith('natal_house_'))?{natal:o.janmaRashi?.source??null,luminaries:c.source_provenance??null,positions:Object.fromEntries(Object.entries(c.planet_positions??{}).map(([id,v])=>[id,v.source??null]))}:deps.includes('explicit_star28')?o.explicitStar28?.source??null:deps.includes('named_yoga_window_input')?{source:o.yogaTransit?.source??null,start:timeRat(o.yogaTransit?.start),end:timeRat(o.yogaTransit?.end)}:deps.includes('lunar_month_name')?o.lunarMonth?.source??null:deps.includes('martanda_muhurta_cell')?{source:o.martandaDayNight?.source??null,start:timeRat(o.martandaDayNight?.start),sunset:timeRat(o.martandaDayNight?.sunset),end:timeRat(o.martandaDayNight?.end)}:deps.some(k=>k.startsWith('house_'))?{luminaries:c.source_provenance??null,positions:Object.fromEntries(Object.entries(c.planet_positions??{}).map(([id,v])=>[id,v.source??null]))}:deps.includes('dipaka_pancaka_input')?{tithi:o.dipakaPancaka?.tithi_source??null,lagna:o.dipakaPancaka?.lagna_source??null}:deps.includes('dipaka_gandanta_transit')?o.dipakaGandanta?.source??null:deps.includes('janma_rashi')?o.janmaRashi?.source??null:deps.includes('vedha28')?o.vedha28?.source??null:null}):scopedSnapshot,
   dependencies:deps.slice(),inputs_complete:complete,status:!complete?'unavailable':status==='determined'&&!comparable?'unavailable':status,value:status==='determined'&&comparable?value:null}
 }
 if(p.provider==='atharvana'){
  if(r.karana)emit('karana','monthly_karana_name',['half_tithi'],r.karana)
  if(r.deity)emit('deity','karana_deity',['half_tithi'],r.deity)
  if(r.tithi){
   emit('tithi','monthly_tithi_ordinal',['tithi30'],r.tithi,r.tithi.status,r.tithi.tithi_30??null)
   const x=r.tithi,v=x.siddhartha_match
   emit('tithi.siddhartha_match','tithi_class_sunrise_weekday_pair',['tithi_class','vara'],x,x.siddhartha_match_status??(v==null?x.status==='underdetermined'?'underdetermined':'unavailable':'determined'),v??null)
  }
  if(r.vara)emit('vara','sunrise_weekday',['vara'],r.vara,r.vara.status,r.vara.index??null)
  if(r.tara)emit('tara','relative_nakshatra_offset',['nakshatra','natal_nakshatra'],r.tara,r.tara.status,r.tara.offset??null)
 }else if(p.provider==='muhurta-cintamani'){
  for(const k of ['moon_gochara_position','moon_gochara_vedha_valence','moon_gochara_v7_valence'])if(r[k])emit(k,'cintamani_piyushadhara_'+k,['bala_field:'+k],r[k])
  for(const k of ['siddha_tithi','visa','dagdha','hutasana','yamaghanta','sarvarthasiddhi','utpata','mrtyu','kana','siddhi','utpata_group','tithi_deity']){
   if(!r[k])continue
   const semantic=k==='siddha_tithi'?'tithi_class_sunrise_weekday_pair':k==='visa'?'visa_weekday_tithi':'muhurta_cintamani_'+k
   const deps=k==='siddha_tithi'?['tithi_class','vara']:['visa','dagdha','hutasana'].includes(k)?['tithi15','vara']:k==='tithi_deity'?['tithi15']:['nakshatra','vara']
   emit(k,semantic,deps,r[k])
  }
 }else if(p.provider==='siddhantic-yoga'&&r.nitya_yoga){
  emit('nitya_yoga','ordinary_27_yoga_index',['yoga_index'],r.nitya_yoga,r.nitya_yoga.status,r.nitya_yoga.index??null)
 }else if(Object.hasOwn(M.profiles,p.provider)){
  for(const [k,d] of Object.entries(M.profiles[p.provider].fields)){
   if(!r[k]||!d.semantic||d.kind==='metadata'||d.kind==='pending')continue
   const deps=d.kind==='weekday_tithi_star_set'?['vara','tithi15','nakshatra']:d.kind==='indexed_set_predicate'?[d.origin,d.input]:d.kind==='activity_weekday_star_set'?['activity_id','vara','nakshatra']:['mala_agni_vasa','mala_activity_component','travel_direction_component','mala_temporal_component','mala_bala_component','martanda_bhava_component','dipaka_geometry_component','source_time_component'].includes(d.kind)?['bala_field:'+k,...(d.activity?['activity_id']:[])]:d.kind==='padavi_eclipse_days'?['padavi_eclipse_days_input']:d.kind==='martanda_transit_vedha'?['martanda_vedha_'+d.body+'_input']:d.kind==='martanda_ingress_window'?['martanda_ingress_window_input']:d.kind==='conjunction_mask'?[...Object.keys(d.factors),...(d.activity?['activity_id']:[])]:d.kind==='weekday_relative_ordinal'?['vara','explicit_star28']:d.kind==='named_yoga_window'?['named_yoga_window_input']:d.kind==='weekday_tithi_set'?['vara','tithi15']:d.kind==='weekday_star_set'?['vara','nakshatra',...(d.activity?['activity_id']:[])]:d.kind==='dipaka_weekday_star_set'?['dipaka_vara','nakshatra']:d.kind==='martanda_day_night'?['martanda_muhurta_cell']:d.kind==='dipaka_fixed_hora'?['dipaka_vara','dipaka_hora_slot']:d.kind==='dipaka_pancaka'?['dipaka_pancaka_input']:d.kind==='dipaka_pancaka_activity'?['dipaka_pancaka_input','activity_id']:d.kind==='dipaka_gandanta'?['dipaka_gandanta_transit']:d.kind==='indexed_predicate'?[d.origin,d.input,...(d.candidate_policy?['ghataVaraPolicy']:[])]:d.kind==='dipaka_vedha_graph'?['vedha28']:d.kind==='dipaka_angular_overlay'?['abhijit_admitted','abhijitPolicy']:d.kind==='dipaka_physical_window'?['dipaka_vara','dipaka_'+k+'_cell']:['relative_cycle_category','relative_cycle_mask'].includes(d.kind)?[d.origin,'nakshatra',...(d.activity?['activity_id']:[])]:d.kind==='dipaka_weekday_pair'?['tithi_class','dipaka_vara']:d.kind==='dipaka_weekday_tithi'?['tithi15','dipaka_vara']:d.kind==='solar_relative'?['sun_nakshatra','nakshatra',...(d.activity?['activity_id']:[])]:d.kind==='rashi_tithi'?['solar_rashi',d.input]:d.kind==='triple'?['vara','tithi30','nakshatra']:d.kind==='nature_match'?['nakshatra','activity_nature']:d.activity?[d.input,'activity_id']:[d.input]
   emit(k,d.semantic,deps,r[k])
  }
 }
 return out
}
module.exports={records}
