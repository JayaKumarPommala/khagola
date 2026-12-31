'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),L=require('../runtime/lagadha.cjs'),S=require('../runtime/muhurta-shastra.cjs')
let count=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const frame='conventional_equal_sidereal',m=M.create('muhurta-mala'),b=M.create('muhurta-martanda')
const run=(p,k,c,o={})=>p.evaluate({frame,...c},{fields:k,...o}).results[k]
const phase=t=>({elongation_deg:String(12*t+1)})
const week=w=>({day:'1/2',day_axis:'model_day',sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'}})
const natal=i=>({index:i,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const pos=i=>({longitude_deg:String(30*i+1),source:'supplied exact fixture'})
const place=(c,b,i)=>{if(b==='sun'||b==='moon')c.longitudes[b]=String(30*i+1);else c.planet_positions[b]=pos(i)}
cat='printed_tables'
const classes=['nanda','bhadra','jaya','rikta','purna'],wclass=[0,1,0,2,3,1,4]
for(let w=0;w<7;w++)for(let t=0;t<30;t++){
 const c={...week(w),phase:phase(t)}
 eq(run(m,'krakacha_tithi_match',c).raw_match,w+1+(t%15+1)===13)
 for(let cl=0;cl<5;cl++)eq(run(m,'amrita_'+classes[cl]+'_weekday_match',c).raw_match,wclass[w]===cl&&t%5===cl)
}
eq(run(m,'krakacha_tithi_match',{phase:phase(11)}).status,'unavailable')
eq(run(m,'krakacha_tithi_match',{...week(0),phase:{elongation_deg:'132',elongation_error_deg:'1/3600'}}).status,'underdetermined')
eq(run(m,'krakacha_tithi_match',{...week(0),phase:phase(11)}).printed_evidence.pdf_pages,[58,59])
eq(M.manifest('muhurta-mala').outputs.krakacha_tithi_match.dependencies,['vara','tithi15'])
eq(M.manifest('muhurta-mala').outputs.sarvartha_siddhi_weekday_star.printed_evidence.pdf_pages,[84])
cat='directed_vedha'
const tables={mercury:[[8,1],[2,5],[10,8],[4,3],[6,9],[11,12]],venus:[[2,7],[1,8],[4,10],[5,9],[11,3],[8,5],[3,1],[12,6],[9,11]],jupiter:[[2,12],[5,4],[11,8],[7,3],[9,10]]},bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
for(const [body,rows] of Object.entries(tables))for(const ref of ['both_from_natal','blocker_from_target'])for(let j=0;j<12;j++)for(let h=1;h<=12;h++){
 const target=(j+h-1)%12,partner=rows.find(r=>r[0]===h)?.[1],origin=ref==='both_from_natal'?j:target,blocked=partner===undefined?-1:(origin+partner-1)%12,other=(blocked+1+12)%12,key='gochara_'+body+'_vedha_raw'
 for(let s=0;s<12;s++){
  const c={longitudes:{},planet_positions:{}}
  for(const v of bodies)place(c,v,other)
  place(c,body,target);place(c,'mars',s)
  const o={janmaRashi:natal(j),martandaVedha:{reference:ref,scope:'seven_classical_bodies',source:'synthetic'}}
  const r=run(b,key,c,o)
  if(partner===undefined){eq(r.status,'unavailable');eq(r.reason,'target_outside_attested_favorable_rows')}
  else{eq(r.status,'determined');eq(r.raw_match,s===blocked);eq(r.relation,'listed_favorable_to_blocker')}
 }
}
const directOpts={janmaRashi:natal(0),martandaVedha:{reference:'both_from_natal',scope:'seven_classical_bodies',source:'synthetic'}}
const cc={longitudes:{sun:'31',moon:'31'},planet_positions:{mercury:pos(7),mars:pos(0),jupiter:pos(1),venus:pos(1),saturn:pos(1)}}
eq(run(b,'gochara_mercury_vedha_raw',cc,directOpts).raw_match,true)
eq(run(b,'gochara_mercury_vedha_raw',{...cc,planet_positions:{...cc.planet_positions,mars:pos(9)}},directOpts).raw_match,false)
eq(run(b,'gochara_mercury_vedha_raw',{...cc,longitudes:{sun:'31',moon:'1'},planet_positions:{...cc.planet_positions,mars:pos(1)}},directOpts).raw_match,false)
eq(run(b,'gochara_mercury_vedha_raw',{longitudes:{sun:'31'},planet_positions:{mercury:pos(7)}},directOpts).status,'unavailable')
eq(run(b,'gochara_mercury_vedha_raw',{...cc,planet_positions:{...cc.planet_positions,mars:{longitude_deg:'30',source:'supplied',angular_error_deg:'1/3600'}}},directOpts).status,'underdetermined')
cat='judgment_logic'
const mala='muhurta-mala',mart='muhurta-martanda',dip='muhurta-dipaka',pad='muhurta-padavi-purushottama'
const bool=v=>v===null?{status:'unavailable'}:v==='u'?{status:'underdetermined'}:{status:'determined',raw_match:v}
const evalj=(provider,id,raw,inputs={})=>N.evaluate(N.select(provider,id,inputs),{provider,results:raw}).results[id]
const mraw=(k,s)=>({krakacha_tithi_match:bool(k),sarvartha_siddhi_weekday_star:bool(s)})
for(const reg of ['huna','vanga','khasha','other'])for(const k of [false,true])for(const s of [false,true]){
 const r=evalj(mala,'yoga_precedence',mraw(k,s),{region:reg,region_source:'explicit fixture'})
 const expected=k?(reg==='other'?(s?'favorable_indication_regional_restriction_not_applicable':'regional_restriction_not_applicable'):(s?'favorable_yoga_prevails':'adverse_indication')):(s?'favorable_indication':'neither_listed_indication')
 eq(r.status,'determined');eq(r.value,expected);eq(r.full_activity_suitability,'not_evaluated');eq(r.empirical_prediction_status,'not_established');eq(r.alternatives.length,1)
}
eq(evalj(mala,'yoga_precedence',mraw(true,true)).status,'unavailable')
eq(evalj(mala,'yoga_precedence',mraw(false,true)).value,'favorable_indication')
eq(evalj(mala,'yoga_precedence',mraw('u',true),{region:'huna',region_source:'fixture'}).status,'underdetermined')
eq(evalj(mala,'yoga_precedence',mraw(true,null),{region:'huna',region_source:'fixture'}).status,'unavailable')
for(const [t,d,n] of [[true,false,3],[false,true,2],[false,false,null]]){
 const r=evalj(mala,'pushkara_phala',{tripushkara_match:bool(t),dvipushkara_match:bool(d)})
 eq(r.status,'determined');eq(r.traditional_phala[0]?.factor??null,n)
}
eq(evalj(mala,'pushkara_phala',{tripushkara_match:bool(true),dvipushkara_match:bool(true)}).status,'no_conclusion')
eq(evalj(mala,'pushkara_phala',{tripushkara_match:bool(true),dvipushkara_match:bool(null)}).traditional_phala,[])
for(const [a,v,x] of [[true,true,'reversed_to_adverse'],[false,true,'reversed_to_favorable'],[true,false,'favorable_within_listed_scope'],[false,false,'adverse_within_listed_scope']])
 eq(evalj(mart,'sun_transit_phala',{gochara_sun_raw_match:bool(a),gochara_sun_vedha_raw:bool(v)}).value,x)
eq(evalj(mart,'sun_transit_phala',{gochara_sun_raw_match:bool(true),gochara_sun_vedha_raw:bool(null)}).status,'unavailable')
eq(evalj(dip,'pancaka_activity',{pancaka_category:{status:'determined',value:'mrtyu'},pancaka_activity_exclusion:bool(true)}).value,'activity_restriction_indicated')
eq(evalj(pad,'nityadosha_core',{moon_house_nityadosha_core:bool(false),visible_eclipse_three_day_core:bool(true)}).value,'raw_eclipse_restriction_exception_unresolved')
eq(evalj(pad,'nityadosha_core',{moon_house_nityadosha_core:bool(true),visible_eclipse_three_day_core:bool(null)}).value,'raw_moon_house_restriction_indicated')
eq(evalj(pad,'nityadosha_core',{moon_house_nityadosha_core:bool(false),visible_eclipse_three_day_core:bool(null)}).status,'unavailable')
fail(()=>N.select(mala,'yoga_precedence',{region:'huna'}))
fail(()=>N.select(mala,'yoga_precedence',{region:'modern_texas',region_source:'fixture'}))
fail(()=>N.select(mala,['pushkara_phala','pushkara_phala']))
fail(()=>N.select('muhurta-darpana','all'))
fail(()=>N.evaluate(N.select(mala,'yoga_precedence'),{provider:dip,results:mraw(true,true)}))
eq(N.evaluate(N.select(mala,'yoga_precedence'),{results:mraw(true,true)}).results.yoga_precedence.status,'unavailable')
eq(S.judgmentManifest('darpana').judgments,{})
cat='integration'
const selected=N.select(mala,'yoga_precedence',{region:'huna',region_source:'synthetic traditional scope'})
const sel=R.select({rules:[mala],ruleFields:{[mala]:selected.fields},ruleContext:{ruleIdentities:true}})
const ro=R.evaluateContext({...week(0),frame,phase:phase(11),nakshatra:{index:0}},sel)
const actual=N.evaluate(selected,ro.rulesByProvider[mala],ro.ruleIdentity,ro.ruleIdentitiesByProvider[mala])
eq(actual.results.yoga_precedence.value,'favorable_yoga_prevails')
eq(actual.rule_input_identities.krakacha_tithi_match.dependencies,['vara','tithi15'])
eq(actual.astronomy_snapshot_identity,ro.ruleIdentity)
const base={day:'915/62',diagnostics:true},plain=L.chart(base)
const r=L.muhurta({...base,modules:[{id:'mala',judgments:'all',judgmentInputs:{region:'huna',region_source:'fixture'}}],ruleContext:{ruleIdentities:true,sunrise:{start:'14',end:'15',weekday:0,source:'synthetic'}}})
eq(r.layers,plain.layers);eq(r.panchanga,plain.panchanga)
eq(r.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(Object.keys(r.rulesByProvider[mala].results),['krakacha_tithi_match','sarvartha_siddhi_weekday_star','tripushkara_match','dvipushkara_match','lunar_age_core','daylight_prahara_state','undertaking_scope_244','necessary_tuesday_raw','cintamani_141_cited_moon_condition','paksha_randhra_exclusion','paksha_randhra_elapsed_relief','bhadra_vishti_restriction','bhadra_day_night_relief','bhadra_after_midday_relief','bhadra_nonhuman_realm_relief','bhadra_tail_relief','shunya_month_tithi_exclusion','shunya_tithi_lagna_exclusion','vidyarambha_nakshatra_exclusion','vidyarambha_alternate_star_relief','vidyarambha_weekday_exclusion','vidyarambha_alternate_sunday_relief','jewellery_making_weekday_exclusion','agni_vasa_residence','agni_vasa_applicable'])
eq(Object.keys(r.nirnayaByProvider[mala].results),['yoga_precedence','pushkara_phala','krakaca_lunar_strength_view','krakaca_lagna_shuddhi_view','lunar_age_primary_view','krakaca_daytime_prahara_view','krakaca_journey_battle_view','necessary_tuesday_afternoon_view','krakaca_cintamani_reference_view','krakaca_cintamani_141_relief_view','randhra_elapsed_view','bhadra_day_night_view','bhadra_midday_view','bhadra_realm_view','bhadra_tail_view','shunya_month_tithi_region_view','shunya_tithi_lagna_region_view','vidyarambha_alternate_star_view','vidyarambha_alternate_sunday_view','jewellery_tripushkara_weekday_view','agni_vasa_homa_indication'])
eq(r.nirnayaByProvider[mala].astronomy_snapshot_identity,r.ruleIdentity)
const empty=L.muhurta({...base,modules:[]});eq(empty.nirnayaByProvider,undefined);eq(empty.diagnostics.vm_steps,plain.diagnostics.vm_steps)
const multi=L.muhurta({...base,modules:[{id:'mala',judgments:'pushkara_phala'},{id:'dipaka',judgments:'pancaka_activity'}]})
eq(Object.keys(multi.nirnayaByProvider),[mala,dip]);eq(multi.nirnayaByProvider[dip].results.pancaka_activity.status,'unavailable')
fail(()=>L.muhurta({...base,modules:[{id:'mala',judgmentInputs:{region:'huna'}}]}))
fail(()=>L.muhurta({...base,modules:[{id:'mala',judgments:'pushkara_phala',fields:['bad']}]}))
for(const id of ['amrita_jaya_weekday_match','amrita_rikta_weekday_match','amrita_purna_weekday_match','krakacha_tithi_match'])eq(m.fields().includes(id),false)
for(const id of Object.keys(tables))eq(b.fields().includes('gochara_'+id+'_vedha_raw'),false)
console.log('PASS '+count+' printed collation and Nirnaya assertions '+JSON.stringify(counts))
