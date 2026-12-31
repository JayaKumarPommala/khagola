'use strict'
const {createHash}=require('node:crypto')
const {q}=require('./rule-geometry.cjs'),{str}=require('./rational.cjs')
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x}
function stable(x){return x===undefined?null:x===null||typeof x!=='object'?x:Array.isArray(x)?x.map(stable):Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])]))}
const serialize=x=>JSON.stringify(stable(x))
const digest=x=>createHash('sha256').update(serialize(x)).digest('hex')
const frame='declared_compatible_sidereal_frame'
const common=(semantic_id,convention,domain,coordinate_frame=frame)=>({semantic_id,convention,domain,coordinate_frame,unit:'zero_based_index',type:'admissible_integer_set',uncertainty:'closed_angular_error_half_open_cells',provenance:'prepared_astronomical_snapshot',provenance_tier:'snapshot_declared',scope:'common_snapshot',reusable:true})
const COMMON=freeze({
 lunar_rashi:common('moon.rashi12','equal_sidereal_12_v1',[0,11]),
 solar_rashi:common('sun.rashi12','equal_sidereal_12_v1',[0,11]),
 sun_nakshatra:common('sun.nakshatra27','equal_sidereal_27_no_abhijit_v1',[0,26]),
 nakshatra:common('moon.nakshatra27','equal_sidereal_27_no_abhijit_v1',[0,26]),
 jupiter_nakshatra:common('jupiter.nakshatra27','equal_sidereal_27_no_abhijit_attested_planet_v1',[0,26]),
 half_tithi:common('moon_sun.half_tithi60','elongation_6deg_v1',[0,59],'common_sun_moon_frame'),
 tithi15:common('moon_sun.tithi15','elongation_12deg_mod15_v1',[0,14],'common_sun_moon_frame'),
 tithi30:common('moon_sun.tithi30','elongation_12deg_v1',[0,29],'common_sun_moon_frame'),
 tithi_class:common('moon_sun.tithi_class5','elongation_12deg_mod5_v1',[0,4],'common_sun_moon_frame')
})
const scoped=(semantic_id,convention,unit,coordinate_frame='not_applicable',uncertainty='declared_input_validation')=>({semantic_id,convention,unit,coordinate_frame,type:'module_input',uncertainty,provenance:'caller_or_module_witness',provenance_tier:'witness_or_caller_declared',scope:'witness',reusable:false})
const LOCAL=freeze({
 malaAgniVasa:scoped('mala.agni_vasa_ritual_scope','mala_3_61_62_bright_first_sunday_one','structured','same_snapshot_time_axis','explicit_source_scoped_ritual_kind'),
 malaShavingContext:scoped('mala.shaving_context','mala_3_30_shaving_circumstances','structured','same_snapshot_time_axis','independent_context_facts'),
 malaReservoirPositions:scoped('mala.reservoir_positions','equal_sidereal_12_v1','structured',frame,'admitted_current_sign_sets'),
 martandaGodhuli:scoped('martanda.godhuli_38','martanda_4_38_fixed_15_pala_each_side','structured','same_snapshot_time_axis','exact_sunset_and_independent_qualifications'),
 martandaTravelDirection:scoped('martanda.travel_direction','martanda_7_7_8_cardinal_intercardinal_whole_sign','structured',frame,'declared_direction_and_sign_positions'),
 dipakaTravelDirection:scoped('dipaka.travel_direction','dipaka_32_cardinal_direction','structured',frame,'declared_cardinal_direction'),
 malaTithiInterval:scoped('mala.tithi_transit','mala_2_39_fixed_ghati_from_tithi_start','exact_days','same_snapshot_time_axis','complete_exact_events'),
 malaBhadraInterval:scoped('mala.bhadra_transit','mala_2_53_normalized_30_ghati_bhadra','exact_days','same_snapshot_time_axis','complete_exact_events'),
 malaNakshatraInterval:scoped('mala.nakshatra_transit','mala_2_60_62_scaled_nakshatra_transit','exact_days','same_snapshot_time_axis','complete_exact_events'),
 lagna_sign:scoped('lagna.rashi12','equal_sidereal_12_v1','zero_based_index',frame,'closed_angular_error'),
 dipakaPlanetPosition:scoped('dipaka.current_planet_sign','equal_sidereal_12_v1','structured',frame,'prepared_snapshot_admitted_sign_sets'),
 martandaMarriage32:scoped('martanda.marriage_32_sign_lord_relations','martanda_4_32_sign_lord_relations','structured',frame,'joint_lagna_d1_d9_and_sign_aspects'),
 martandaGeometricHora:scoped('martanda.marriage_32_geometric_hora','martanda_4_32_lagna_minus_sun_geometric','structured',frame,'closed_difference_interval_and_weekday'),
 martandaNatalMarriage:scoped('martanda.natal_marriage_30_31','martanda_4_30_31_selected_signs','structured',frame,'independent_natal_reference_and_joint_d1_d9'),
 malaPhysicalCycle:scoped('mala.physical_cycle','explicit_exact_physical_cycle_sunrise_sunday_zero','exact_days','same_snapshot_time_axis','complete_exact_events'),
 padaviGulika:scoped('padavi.1952_gulika_cycle','explicit_exact_physical_cycle_sunrise_sunday_zero','exact_days','same_snapshot_time_axis','complete_exact_events'),
 martandaPancaka:scoped('martanda.pancaka_29_policy','martanda_4_29_completed_bright_first_tithis','structured',frame,'admitted_lagna_tithi_and_source_scoped_context'),
 martandaKartari:scoped('martanda.kartari_28_policy','martanda_4_28_kartari_nine_graha_sign','structured',frame,'distinct_pair_signs_conditional_nature_and_same_snapshot_motion'),
 martandaThreadDignity:scoped('martanda.thread_selected_dignity','martanda_3_17_selected_graha_whole_sign','structured',frame,'joint_sign_navamsa_and_nature'),
 martandaTravelDignity:scoped('martanda.travel_natal_dignity','martanda_7_10_natal_dignity_current_lagna','structured',frame,'independent_natal_subject_and_current_lagna'),
 martandaJamitra:scoped('martanda.jamitra_core_policy','martanda_4_33_classical_whole_sign_core','structured',frame,'declared_classical_scope_and_admitted_sign_sets'),
 martandaDignity:scoped('martanda.dignity_subject','martanda_3_15_own_exalted_sign','structured',frame,'admitted_current_signs'),
 martandaJupiterMarriage:scoped('martanda.bride_jupiter_dignity_policy','martanda_3_15_bride_birth_moon','structured',frame,'explicit_bride_natal_reference_and_admitted_current_signs'),
 martandaShadvarga:scoped('martanda.lagna_shadvarga_policy','martanda_34_35_lagna_shadvarga','structured',frame,'joint_varga_cells_and_conditional_lord_nature'),
 lagna_longitude:scoped('lagna.longitude','wrapped_sidereal_degrees','exact_degrees',frame,'closed_angular_error'),
 dipakaNodePosition:scoped('dipaka.current_node_signs','equal_sidereal_12_v1','structured',frame,'prepared_snapshot_admitted_sign_sets'),
 martandaGrahaPositions:scoped('martanda.graha_sign_sets','equal_sidereal_12_v1','structured',frame,'prepared_snapshot_admitted_sign_sets'),
 martandaVishaRelief:scoped('martanda.visha_23_relief_facts','martanda_23_marriage_visha_five_alternatives','structured',frame,'same_snapshot_subject_specific_attestations_and_admitted_geometry'),
 martandaMahapata:scoped('martanda.mahapata_windows','martanda_21_26_attested_mahapata_windows','structured',frame,'complete_exact_half_open_event_coverage'),
 martandaLuminaryStrength:scoped('martanda.luminary_lagna_strength','martanda_26_luminary_lagna_strength','structured',frame,'same_snapshot_independent_luminary_strength_attestations'),
 martandaAssociatedMoonRelief:scoped('martanda.associated_moon_jupiter_aspect','martanda_25_associated_moon_jupiter','structured',frame,'same_snapshot_subject_target_attestation'),
 malaMoonGocara:scoped('mala.native_lunar_gochara','mala_522_current_sign_d9','structured',frame,'admitted_natal_current_sign_and_d9_sets'),
 cintamaniGocara:scoped('cintamani.gocara_convention','cintamani_piyushadhara_gocara_moon','structured',frame,'admitted_natal_and_current_sign_sets'),
 cintamaniMoonModifiers:scoped('cintamani.moon_v7_modifiers','piyushadhara_v7_conjunctive','structured',frame,'same_snapshot_attested_conditions'),
 martandaMoonRelief:scoped('martanda.moon_relief_qualitative_facts','martanda_25_moon_relief','structured',frame,'same_snapshot_subject_specific_attestation'),
 martandaBeneficNature:scoped('martanda.selected_saumya','martanda_24_selected_saumya','structured',frame,'same_snapshot_subject_specific_attestation'),
 martandaMarsCombustion:scoped('mars.astamgata_attestation','martanda_marriage_25_caller_attested','structured',frame,'same_snapshot_determined_attestation'),
 malaDaylight:scoped('mala.daylight_events','mala_daylight_quarters_and_midpoint','structured','same_snapshot_time_axis','complete_exact_events'),
 malaUndertaking:scoped('mala.undertaking_scope','mala_244_declared_activity_classification','structured','not_applicable'),
 malaBala:scoped('mala.graha_selection','source_specific_graha_components','structured',frame),
 malaLunarAge:scoped('mala.lunar_visibility_events','mala_288_visibility_cycle_elapsed_model_days','structured','same_snapshot_time_axis','complete_exact_events'),
 martandaBhava:scoped('martanda.bhava_geometry','martanda_cardinal_trisection_midpoint_sandhi','exact_degrees',frame,'exact_cardinal_and_body_positions'),
 padaviEclipse:scoped('padavi.visible_eclipse_civil_days','visible_eclipse_day_and_next_two_sunrise_days','structured','same_snapshot_time_axis','complete_exact_sunrise_and_event'),
 martandaIngress:scoped('martanda.solar_ingress_event','fixed_60_nadi_day_single_side','structured',frame,'complete_exact_event'),
 martanda_ingress_sign:scoped('sun.entered_sign','explicit_ingress_event','zero_based_index',frame),
 martandaVedha:scoped('martanda.vedic_transit_blocking','explicit_regional_seven_body_scope','structured',frame,'admissible_sign_sets'),
 ...Object.fromEntries(['sun','moon','mars','mercury','jupiter','venus','saturn'].map(body=>['natal_house_'+body,scoped(body+'.relative_natal_sign12','janma_rashi_equal_sidereal_12_v1','one_based_index',frame,'closed_angular_error_cartesian_sign_sets')])),
 explicit_star28:scoped('moon.explicit_star28','ashvini_first_28_abhijit_after_uttarashadha','zero_based_index','explicit_discrete_star_order','determined_caller_attested'),
 yogaTransit:scoped('muhurta.named_yoga_transit','ordinary_27_sum_fixed_60_ghati_day','exact_days',frame,'complete_exact_events_and_unique_angular_sector'),
 ...Object.fromEntries(['sun','moon','mars','mercury','jupiter','venus','saturn'].map(body=>['house_'+body,scoped(body+'.relative_house12','whole_sign_relative_from_declared_ascendant','one_based_index',frame,'closed_angular_error_cartesian_sign_sets')])),
 housePolicy:scoped('muhurta.house_policy','whole_sign_relative_from_declared_ascendant','identifier',frame),
 lunar_month_name:scoped('calendar.lunar_month_name','caller_attested_amanta_or_purnimanta','zero_based_chaitra_first_index','lunar_calendar','determined_month_name'),
 lunarMonth:scoped('calendar.lunar_month_evidence','caller_attested_amanta_or_purnimanta','structured','lunar_calendar'),
 martandaDayNight:scoped('martanda.physical_day_night','proportional_day_night_15','exact_days','same_snapshot_time_axis','complete_exact_event_times'),
 horaPolicy:scoped('dipaka.hora_policy','fixed_60_ghati_day_from_dipaka_vara','identifier','same_snapshot_time_axis'),
 dipakaPancaka:scoped('dipaka.pancaka_inputs','completed_month_tithis_plus_one_based_lagna','structured',frame,'determined_month_tithi_and_lagna'),
 dipakaGandanta:scoped('dipaka.gandanta_star_transit','fixed_60_ghati_day_exact_star_transit','exact_days',frame,'complete_exact_enclosing_events'),
 janma_rashi:scoped('natal.rashi12','equal_sidereal_12_v1','zero_based_index',frame),
 ghataVaraPolicy:scoped('dipaka.ghata_weekday_reading','explicit_digital_candidate','identifier'),
 vedha28:scoped('dipaka.vedha28_input','ashvini_first_28_abhijit_after_uttarashadha','structured','explicit_discrete_star_order','transit_completeness'),
 abhijitPolicy:scoped('dipaka.abhijit_overlay_policy','final_quarter_uttarashadha_first_fifteenth_shravana','identifier'),
 lunar_longitude:scoped('moon.longitude','wrapped_sidereal_degrees','exact_degrees',frame,'closed_angular_error'),
 vara:scoped('weekday.sunrise','enclosing_sunrise_sunday_zero_max2_v1','zero_based_index','local_time_axis','exact_enclosing_events_only'),
 dipaka_vara:scoped('weekday.dipaka','dipaka_vara_pravritti_1_7_scaled_span','zero_based_index','local_time_axis','exact_enclosing_events_only'),
 natal_nakshatra:scoped('natal.nakshatra27','equal_sidereal_27_no_abhijit_v1','zero_based_index',frame),
 activity_id:scoped('activity.id','caller_activity_v1','identifier'),
 activity_nature:scoped('activity.nature','traditional_nature_v1','identifier'),
 dipakaVara:scoped('dipaka.physical_cycles','dipaka_vara_pravritti_1_7_scaled_span','exact_days','same_snapshot_time_axis','exact_events_only'),
 martandaNakshatraInterval:scoped('martanda.nakshatra_transit','supplied_transit_scaled_sixtieths','exact_days','same_snapshot_time_axis','complete_event_interval'),
 martandaLunation:scoped('martanda.lunation','amanta_half_open_ingresses','exact_days','same_snapshot_time_axis','complete_event_stream'),
 martandaHouse:scoped('martanda.house_inputs','caller_declared_traditional_units','structured'),
 kalpadrumaYear:scoped('kalpadruma.quoted_year_inputs','explicit_saka_year','structured'),
 malaNumerals:scoped('mala.numeral_inputs','segmented_word_numerals','structured'),
 padaviChronogram:scoped('padavi.commentary_inputs','fixed_reading_katapayadi','structured')
})
const extras={mala_bala_component:['malaBala'],martanda_bhava_component:['martandaBhava'],weekday_tithi_set:['vara','tithi15'],padavi_eclipse_days:['padaviEclipse'],martanda_transit_vedha:['janma_rashi','martandaVedha'],martanda_ingress_window:['martandaIngress'],weekday_relative_ordinal:['vara','explicit_star28'],named_yoga_window:['yogaTransit'],weekday_star_set:['vara','nakshatra'],dipaka_weekday_star_set:['dipaka_vara','dipakaVara','nakshatra'],martanda_day_night:['martandaDayNight'],dipaka_fixed_hora:['dipaka_vara','dipakaVara','horaPolicy'],dipaka_pancaka:['dipakaPancaka'],dipaka_pancaka_activity:['dipakaPancaka','activity_id'],dipaka_gandanta:['nakshatra','dipakaGandanta'],dipaka_vedha_graph:['vedha28'],dipaka_angular_overlay:['lunar_longitude','abhijitPolicy'],martanda_visha_interval:['nakshatra','martandaNakshatraInterval'],martanda_lunation:['martandaLunation'],martanda_house_math:['martandaHouse'],kalpadruma_quoted_year:['kalpadrumaYear'],mala_word_numeral:['malaNumerals'],mala_digit_sequence:['malaNumerals'],padavi_commentary_chronogram:['padaviChronogram'],dipaka_boundary:['dipakaVara'],dipaka_weekday_slot:['dipaka_vara','dipakaVara'],dipaka_physical_window:['dipaka_vara','dipakaVara'],dipaka_weekday_pair:['tithi_class','dipaka_vara','dipakaVara'],dipaka_weekday_tithi:['tithi15','dipaka_vara','dipakaVara'],triple:['vara','tithi30','nakshatra']}
function dependencies(d){
 if(['pending','metadata'].includes(d.kind))return []
 const a=d.kind==='mala_agni_vasa'?(d.component==='residence'?['tithi30','vara']:d.component==='applicable'?['malaAgniVasa']:['tithi30','vara','malaAgniVasa']):['godhuli_window','godhuli_support'].includes(d.component)?['martandaGodhuli']:d.kind==='mala_activity_component'?(d.component==='reservoir_support'?['lagna_longitude','housePolicy','malaReservoirPositions']:d.component==='night'?['vara','malaPhysicalCycle']:d.component==='natal_star'?['natal_nakshatra','nakshatra']:['malaShavingContext']):d.kind==='travel_direction_component'?(d.component==='natal_nonupachaya'?['janma_rashi','lagna_longitude','housePolicy']:d.component==='direction_weekday'?['dipakaTravelDirection','dipaka_vara','dipakaVara']:d.component==='direction_star'?['dipakaTravelDirection','nakshatra']:['martandaTravelDirection','lagna_longitude','martandaGrahaPositions','housePolicy']):d.kind==='weekday_tithi_star_set'?['vara','tithi15','nakshatra']:d.kind==='mala_temporal_component'?(d.component==='randhra_relief'?['tithi30','malaTithiInterval']:d.component==='visha_interval'?['nakshatra','malaNakshatraInterval']:['half_tithi',...(['bhadra_realm','bhadra_realm_relief'].includes(d.component)?['lunar_rashi']:['bhadra_day_night','bhadra_midday'].includes(d.component)?['vara','malaPhysicalCycle']:['malaBhadraInterval'])]):d.kind==='indexed_set_predicate'?[d.origin,d.input]:d.kind==='activity_weekday_star_set'?['activity_id','vara','nakshatra']:d.component==='marriage32_shuddhi'?['lagna_longitude','martandaGrahaPositions','martandaMarriage32']:d.component==='marriage32_hora'?['lagna_longitude','solar_rashi','vara','martandaGeometricHora']:['natal_eighth','natal_eighth_relief'].includes(d.component)?['lagna_longitude','martandaNatalMarriage']:['praised_navamsa','final_navamsa'].includes(d.component)?['lagna_longitude','martandaNatalMarriage']:d.component==='movable_navamsa'?['lagna_longitude','lunar_rashi','martandaNatalMarriage']:d.kind==='dipaka_geometry_component'?(d.component==='planet_sign'?['dipakaPlanetPosition']:['lagna_longitude',...(['node_seventh','node_house'].includes(d.component)?['housePolicy','dipakaNodePosition']:[])]):d.kind==='source_time_component'?['vara',d.component==='gulika'?'padaviGulika':'malaPhysicalCycle']:d.component==='pancaka_category'?['lagna_longitude','tithi30','martandaPancaka']:['pancaka_context','pancaka_lagna_relief'].includes(d.component)?['lagna_longitude','tithi30','vara','activity_id','martandaDayNight','martandaPancaka']:['kartari_target','kartari_maha','kartari_relief'].includes(d.component)?['lagna_longitude','lunar_rashi','tithi30','martandaGrahaPositions','martandaKartari']:d.component==='thread_dignity_support'?['lagna_longitude','tithi30','martandaGrahaPositions','martandaThreadDignity']:d.component==='travel_natal_dignity_support'?['lagna_longitude','martandaGrahaPositions','martandaTravelDignity']:['jamitra_core_target','jamitra_core_relief'].includes(d.component)?['lagna_longitude','lunar_rashi','tithi30','martandaGrahaPositions','martandaJamitra']:d.component==='graha_own_or_exalted_sign'?['martandaGrahaPositions','martandaDignity']:['marriage_jupiter_natal_adverse','marriage_jupiter_natal_dignity_relief'].includes(d.component)?['martandaGrahaPositions','janma_rashi','martandaJupiterMarriage']:d.component==='marriage_lagna_shadvarga'?['lagna_longitude','tithi30','martandaGrahaPositions','martandaShadvarga']:d.component==='marriage_visha_interval'?['nakshatra','martandaNakshatraInterval']:d.component==='marriage_visha_relief'?['nakshatra','martandaNakshatraInterval','lunar_rashi','martandaBhava','martandaVishaRelief']:d.component==='marriage_mahapata_event'?['martandaMahapata']:d.component==='marriage_mahapata_luminary_relief'?['martandaMahapata','martandaLuminaryStrength']:d.component==='marriage_moon_association'?['lunar_rashi']:d.component==='marriage_moon_association_relief'?['lunar_rashi','martandaBhava','martandaAssociatedMoonRelief']:d.component==='native_lunar_gochara'?['janma_rashi','lunar_longitude','lunar_rashi','tithi30','malaMoonGocara']:d.component==='cintamani_cited_moon'?['janma_rashi','lunar_rashi','tithi30','cintamaniGocara','cintamaniMoonModifiers']:d.kind==='mala_bala_component'&&d.component==='necessary_tuesday'?['vara','activity_id']:d.kind==='mala_bala_component'&&d.component==='daylight_state'?['malaDaylight']:d.kind==='mala_bala_component'&&d.component==='undertaking_scope'?['malaUndertaking','activity_id']:d.kind==='mala_bala_component'&&d.component==='lunar_age'?['malaLunarAge']:d.kind==='conjunction_mask'?Object.keys(d.factors):extras[d.kind]??(d.kind==='indexed_predicate'?[d.origin,d.input,...(d.candidate_policy?['ghataVaraPolicy','dipakaVara']:[])]:['relative_cycle_category','relative_cycle_mask'].includes(d.kind)?[d.origin,'nakshatra']:d.kind==='solar_relative'?['sun_nakshatra','nakshatra']:d.kind==='rashi_tithi'?['solar_rashi',d.input]:d.kind==='nature_match'?['nakshatra','activity_nature']:[d.input])
 return [...new Set([...a,...(a.some(k=>k.startsWith('natal_house_'))?['janma_rashi']:[]),...(d.input?.startsWith('house_')?['housePolicy']:[]),...(a.includes('lunar_month_name')?['lunarMonth']:[]),...(d.input==='martanda_ingress_sign'?['martandaIngress']:[]),...(d.kind==='martanda_bhava_component'&&d.combustion_alternative?['martandaMarsCombustion']:[]),...(d.component==='marriage_moon_target_relief'?['tithi30','martandaMoonRelief']:[]),...(d.component==='marriage_selected_benefic_eighth'?['martandaBeneficNature']:[]),...(d.activity?['activity_id']:[])])]
}
function manifest(id,module,witness,profile,options=[],role='active'){
 const inputs={},outputs={}
 for(const [k,d] of Object.entries(profile.fields)){
  const deps=dependencies(d)
  for(const name of deps){const v=COMMON[name]??LOCAL[name];if(!v)throw Error('undeclared semantic input '+id+'.'+name);inputs[name]=v.scope==='witness'?{...v,witness_id:id}:v}
  const boolean=d.kind==='mala_agni_vasa'&&d.component!=='residence'||d.kind==='mala_activity_component'||d.kind==='travel_direction_component'||d.kind==='mala_temporal_component'&&d.component!=='bhadra_realm'||['weekday_tithi_star_set','indexed_set_predicate','activity_weekday_star_set'].includes(d.kind)||d.kind==='dipaka_geometry_component'||d.kind==='source_time_component'&&d.component==='slot'||(d.kind==='martanda_bhava_component'&&!['effect','pancaka_category','marriage32_hora'].includes(d.component))||d.kind==='mala_bala_component'&&['lunar_age','necessary_tuesday','cintamani_cited_moon','native_lunar_gochara'].includes(d.component)||['weekday_tithi_set','padavi_eclipse_days','martanda_transit_vedha','martanda_ingress_window','conjunction_mask','named_yoga_window','weekday_star_set','dipaka_weekday_star_set','dipaka_gandanta','dipaka_pancaka_activity','indexed_predicate','dipaka_vedha_graph','dipaka_angular_overlay','mask','nature_match','relative_cycle_mask','solar_relative','rashi_tithi','triple','dipaka_weekday_pair','dipaka_weekday_tithi','dipaka_physical_window'].includes(d.kind)
  const ordinal=d.kind==='weekday_relative_ordinal'||d.kind==='dipaka_weekday_slot'||d.kind==='relative_cycle_category'&&!d.partition
  const category=d.kind==='mala_agni_vasa'&&d.component==='residence'||['pancaka_category','marriage32_hora','bhadra_realm'].includes(d.component)||['martanda_day_night','dipaka_fixed_hora','dipaka_pancaka'].includes(d.kind)||d.kind==='category'||d.kind==='relative_cycle_category'&&d.partition
  outputs[k]={semantic_id:d.semantic??id+'.'+k,comparison_semantic_id:d.semantic??null,dependencies:deps,unit:boolean?'boolean':ordinal?'ordinal_or_remainder':category?'label':'structured_record',type:boolean?'raw_boolean_predicate':ordinal?'integer_classification':category?'categorical_classification':'typed_record',coordinate_frame:deps.some(x=>COMMON[x]?.coordinate_frame===frame)?frame:'field_specific_or_not_applicable',convention:id+'/'+k+'/1',source_tier:d.kind==='pending'?'unresolved':d.source_tier??profile.source_tier,...(d.source_witness_id?{source_witness_id:d.source_witness_id}:{}),...(d.printed_evidence?{printed_evidence:d.printed_evidence}:{}),uncertainty:'status_and_source_tier_separate',reusable:false,availability:d.kind==='pending'?'pending':d.kind==='metadata'?'metadata':d.research_only?'research_only':'implemented_subset',opt_in:d.opt_in===true}
 }
 return freeze({schema:'khagola.muhurta.manifest/1',version:'1.0.0',id,module,witness,role,edition:profile.edition,source_tier:profile.source_tier,sources:profile.sources.slice(),availability:profile.source_tier==='catalog_only'?'catalog_or_research_subset':'implemented_subset',options:options.slice(),inputs,outputs,pipeline:{enabled:false}})
}
// Per-request cache is bound to the actual immutable prepared snapshot.
// The contract names the convention and dimensions. Common keys deliberately
// omit witness identity only for the exact registered common contract.
function cacheKey(c,d,witness=null){
 if(!d||typeof d.semantic_id!=='string'||typeof d.convention!=='string')throw Error('explicit classification contract required')
 const normal=x=>x==null?null:str(q(x))
 return digest({schema:'khagola.muhurta.cache/1',contract:d,scope:d.scope==='common_snapshot'?'shared_astronomy':witness,frame:c.frame??null,coordinate_origin:c.coordinate_origin??null,calendar_policy:c.calendar_policy??null,astronomical_provider:c.astronomical_provider??null,source_tier:c.source_tier??null,source_provenance:c.source_provenance??null,snapshot:{day:normal(c.day),axis:c.day_axis??null,epoch:normal(c.epoch_julian_date),sun:normal(c.longitudes?.sun),moon:normal(c.longitudes?.moon),elongation:normal(c.phase?.elongation_deg),half_tithi:c.phase?.half_tithi_index??null,tithi:c.phase?.tithi_30??null,phase_status:c.phase?.status??null,nakshatra:c.nakshatra?.index??null,nakshatra_status:c.nakshatra?.status??null,nakshatra_convention:c.nakshatra?.convention??null,nakshatra_frame:c.nakshatra?.frame??null},uncertainty:{sun:normal(c.angular_error_deg?.sun??'0'),moon:normal(c.angular_error_deg?.moon??'0'),phase:normal(c.phase?.elongation_error_deg??'0')},planet:c.planet_positions?.jupiter??null})
}
const immutable=x=>x===null||typeof x!=='object'||Object.isFrozen(x)&&Object.values(x).every(immutable)
function createCache(context){
 if(!context||!immutable(context))throw Error('immutable prepared snapshot required')
 const values=new Map()
 return Object.freeze({read(c,name,contract,compute){
  // Reject custom or differently versioned contracts, including 28-star/overlay.
  if(c!==context||!Object.hasOwn(COMMON,name)||serialize(contract)!==serialize(COMMON[name]))return compute()
  const key=cacheKey(c,contract)
  if(!values.has(key)){const v=compute();values.set(key,v==null?null:freeze(v))}
  return values.get(key)
 },size:()=>values.size})
}
module.exports={freeze,COMMON,LOCAL,manifest,dependencies,cacheKey,createCache,serialize}
