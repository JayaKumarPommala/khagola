'use strict'
const A=require('node:assert/strict'),F=require('../runtime/rational.cjs'),B=require('../runtime/muhurta-bala-operators.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),R=require('../runtime/rules.cjs'),L=require('../runtime/lagadha.cjs')
const MA=require('../runtime/muhurta-modules/mala-bala.cjs'),MT=require('../runtime/muhurta-modules/martanda-bala.cjs')
const mala='muhurta-mala',mart='muhurta-martanda',dip='muhurta-dipaka',frame='conventional_equal_sidereal'
const m=M.create(mala),b=M.create(mart),d=M.create(dip)
let count=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const {Q,add,sub,div,mul,mod,str,cmp}=F
const pos=(x,e='0',source='synthetic')=>({longitude_deg:String(x),angular_error_deg:e,source,frame})
const phase=t=>({elongation_deg:String(t*12+1)})
const run=(p,k,c,o={})=>p.evaluate({frame,...c},{fields:k,...o}).results[k]
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
const place=(c,body,x,e='0')=>{if(['sun','moon'].includes(body)){c.longitudes[body]=String(x);(c.angular_error_deg??={})[body]=e}else c.planet_positions[body]=pos(x,e)}
cat='nature'
for(let t=0;t<30;t++)eq(run(m,'graha_nature',{phase:phase(t)},{malaBala:{body:'moon'}}).value,t<15?'saumya':'papa')
eq(run(m,'graha_nature',{phase:{elongation_deg:'180',elongation_error_deg:'1/3600'}},{malaBala:{body:'moon'}}).status,'underdetermined')
for(const body of ['sun','mars','saturn','jupiter','venus'])eq(run(m,'graha_nature',{},{malaBala:{body}}).value,['jupiter','venus'].includes(body)?'saumya':'papa')
eq(run(m,'graha_nature',{},{malaBala:{body:'mercury'}}).status,'unavailable')
for(const [value,expected] of [['with_malefic','papa'],['without_malefic','saumya']])eq(run(m,'graha_nature',{},{malaBala:{body:'mercury',mercury_association:{value,source:'synthetic'}}}).value,expected)
eq(run(m,'graha_nature',{},{malaBala:{body:'mercury',mercury_association:{value:'with_malefic'}}}).status,'unavailable')
cat='dignity_aspect'
const ex=[0,1,9,5,3,11,6],degrees=[10,3,28,15,5,27,20],aspects={3:'1/4',10:'1/4',5:'1/2',9:'1/2',4:'3/4',8:'3/4',7:'1'}
for(let bi=0;bi<7;bi++){
 const body=bodies[bi],peak=30*ex[bi]+degrees[bi],nadir=(peak+180)%360
 for(let s=0;s<12;s++){
  const c={longitudes:{},planet_positions:{}};place(c,body,30*s+1)
  const r=run(m,'graha_dignity',c,{malaBala:{body}})
  eq(r.value,s===ex[bi]?'exaltation_sign':s===(ex[bi]+6)%12?'debilitation_sign':'other_sign')
  eq(r.peak_longitude_deg,String(peak));eq(r.nadir_longitude_deg,String(nadir))
 }
 for(const [lon,p,n] of [[peak,true,false],[nadir,false,true]]){
  const c={longitudes:{},planet_positions:{}};place(c,body,lon)
  const r=run(m,'graha_dignity',c,{malaBala:{body}});eq(r.peak.match,p);eq(r.nadir.match,n)
  place(c,body,lon,'1/3600');const u=run(m,'graha_dignity',c,{malaBala:{body}});eq(p?u.peak.match:u.nadir.match,null)
 }
 const target=body==='moon'?'sun':'moon',special=body==='mars'?[4,8]:body==='jupiter'?[5,9]:body==='saturn'?[3,10]:[]
 for(let a=0;a<12;a++)for(let t=0;t<12;t++){
  const c={longitudes:{},planet_positions:{}};place(c,body,30*a+1);place(c,target,30*t+1)
  const r=run(m,'graha_aspect_fraction',c,{malaBala:{body,target_body:target}}),h=(t-a+12)%12+1
  eq(r.value,special.includes(h)?'1':aspects[h]??'0');eq(r.relative_sign_houses,[h])
 }
}
eq(run(m,'graha_aspect_fraction',{longitudes:{sun:'1',moon:'1'}},{malaBala:{body:'sun',target_body:'sun'}}).status,'unavailable')
eq(run(m,'graha_dignity',{planet_positions:{mars:pos('1','0','mean_rotor')}},{malaBala:{body:'mars'}}).status,'unavailable')
eq(run(m,'graha_aspect_fraction',{longitudes:{sun:'1',moon:'60'},angular_error_deg:{moon:'1/3600'}},{malaBala:{body:'sun',target_body:'moon'}}).status,'underdetermined')
cat='lunar_age'
const events={policy:MA.AGE,axis:'model_day',eventsComplete:true,event_kind:'successive_first_and_last_visibility',rise:'1',set:'26',rise_error_days:'0',set_error_days:'0',source:'synthetic visibility events'}
for(const [day,value] of [['1','young'],['172799/86400','young'],['2','neither'],['1987199/86400','neither'],['23','old'],['25','old']]){
 const r=run(m,'lunar_age_core',{day},{malaLunarAge:events});eq(r.value,value);eq(r.raw_match,value!=='neither');eq(r.alternative_young_favorable,value==='young')
}
for(const day of ['0','26'])eq(run(m,'lunar_age_core',{day},{malaLunarAge:events}).status,'unavailable')
for(const patch of [{eventsComplete:false},{event_kind:'daily_moonrise_moonset'},{rise_error_days:'1/86400'},{set_error_days:null},{set:'3'}])eq(run(m,'lunar_age_core',{day:'1'},{malaLunarAge:{...events,...patch}}).status,'unavailable')
fail(()=>run(m,'lunar_age_core',{day:'1'},{malaLunarAge:{...events,rise_error_days:'-1'}}))
cat='bhava_geometry'
// Exercise exact cardinal opposition, unequal quadrant lengths, wrap,
// all 12 centers, both sides of every sandhi, and intermediate fractions.
for(const L0 of [0,17,181,359])for(const delta of [30,60,90,120,150]){
 const mc=(L0-delta+360)%360,g=B.cardinalTrisection(String(L0),String(mc)),absolute=x=>str(mod(add(Q(L0),x),Q(360)))
 eq(absolute(g.centers[0]),String(L0));eq(absolute(g.centers[9]),String(mc))
 eq(absolute(g.centers[6]),String((L0+180)%360));eq(absolute(g.centers[3]),String((mc+180)%360))
 for(let i=0;i<12;i++){
  const center=g.centers[i],left=i===0?sub(g.sandhis[11],Q(360)):g.sandhis[i-1],right=g.sandhis[i]
  const at=B.centerFraction(g,absolute(center)),edge=B.centerFraction(g,absolute(right))
  eq(at.house,i+1);eq(at.fraction,'1');eq(at.position,'center')
  eq(edge.house,(i+1)%12+1);eq(edge.fraction,'0');eq(edge.position,'sandhi')
  for(const x of [div(add(center,left),Q(2)),div(add(center,right),Q(2))]){
   const r=B.centerFraction(g,absolute(x));eq(r.house,i+1);eq(r.fraction,'1/2')
  }
  eq(B.centerFraction(g,absolute(sub(right,Q(1,3600)))).house,i+1)
  eq(B.centerFraction(g,absolute(add(right,Q(1,3600)))).house,(i+1)%12+1)
 }
}
fail(()=>B.cardinalTrisection('0','0'));fail(()=>B.cardinalTrisection('0','180'))
// Explicit degenerate/reversed cardinal arcs and strict positive limits.
// No reflection or reordering of supplied astronomical cardinal points.
for(const lagna of [0,17,181,359]){
 for(const delta of ['180','648001/3600','181','359','1295999/3600','0']){
  const mc=str(mod(sub(Q(lagna),require('../runtime/rule-geometry.cjs').q(delta)),Q(360)))
  A.throws(()=>B.cardinalTrisection(String(lagna),mc),/invalid cardinal ordering/)
  count++;counts[cat]=(counts[cat]??0)+1
 }
 for(const delta of ['1/3600','647999/3600']){
  const arc=require('../runtime/rule-geometry.cjs').q(delta),mc=str(mod(sub(Q(lagna),arc),Q(360)))
  const geometry=B.cardinalTrisection(String(lagna),mc),absolute=x=>str(mod(add(Q(lagna),x),Q(360)))
  eq(absolute(geometry.centers[9]),mc)
  eq(geometry.centers.every((x,i)=>i===0||cmp(x,geometry.centers[i-1])>0),true)
  for(let i=0;i<12;i++){
   const center=B.centerFraction(geometry,absolute(geometry.centers[i]))
   const edge=B.centerFraction(geometry,absolute(geometry.sandhis[i]))
   eq(center.house,i+1);eq(center.fraction,'1')
   eq(edge.house,(i+1)%12+1);eq(edge.fraction,'0')
  }
 }
}
cat='bhava_adapter'
const geometry={policy:MT.POLICY,axis:'model_day',day:'1',frame,mc_deg:'240',mc_error_deg:'0',source:'synthetic MC',body:'mercury',planet_nature:{value:'saumya',source:'synthetic declared nature'}}
const context={day:'1',day_axis:'model_day',activity:{id:'marriage'},longitudes:{},planet_positions:{lagna:pos(0),mercury:pos(0),venus:pos(0),jupiter:pos(0)}}
const g=B.cardinalTrisection('0','240')
for(const body of ['mercury','venus','jupiter'])for(let i=0;i<12;i++){
 const c={...context,planet_positions:{...context.planet_positions,[body]:pos(str(g.centers[i]))}},key='marriage_'+body+'_bhava_waiver_location'
 const r=run(b,key,c,{martandaBhava:geometry});eq(r.raw_match,[1,4,5,7,9,10].includes(i+1));eq(r.house,i+1);eq(r.fraction,'1');eq(r.effective_match,null)
 const edge=run(b,key,{...c,planet_positions:{...c.planet_positions,[body]:pos(str(g.sandhis[i]))}},{martandaBhava:geometry});eq(edge.raw_match,false);eq(edge.fraction,'0')
}
const r=run(b,'bhava_effect_fraction',{...context,planet_positions:{...context.planet_positions,mercury:pos('5')}},{martandaBhava:geometry})
eq(r.house,1);eq(r.value,'1/2')
eq(run(b,'bhava_effect_fraction',context,{}).status,'unavailable')
for(const patch of [{day:'2'},{frame:'lahiri_sidereal'},{source:''},{mc_error_deg:null}])eq(run(b,'bhava_effect_fraction',context,{martandaBhava:{...geometry,...patch}}).status,'unavailable')
eq(run(b,'bhava_effect_fraction',context,{martandaBhava:{...geometry,mc_error_deg:'1/3600'}}).status,'underdetermined')
eq(run(b,'bhava_effect_fraction',{...context,planet_positions:{...context.planet_positions,mercury:pos('0','1/3600')}},{martandaBhava:geometry}).status,'underdetermined')
eq(run(b,'bhava_effect_fraction',{...context,planet_positions:{...context.planet_positions,lagna:pos('0','1/3600')}},{martandaBhava:geometry}).status,'underdetermined')
eq(run(b,'general_lagna_bhava_support',context,{martandaBhava:geometry}).raw_match,true)
eq(run(b,'general_lagna_bhava_support',context,{martandaBhava:{...geometry,planet_nature:{value:'anya',source:'synthetic'}}}).raw_match,false)
eq(run(b,'general_lagna_bhava_support',context,{martandaBhava:{...geometry,planet_nature:undefined}}).status,'unavailable')
// Every public bhava component uses the same strict geometry guard.
for(const key of ['bhava_effect_fraction','general_lagna_bhava_support',...['mercury','venus','jupiter'].map(body=>'marriage_'+body+'_bhava_waiver_location')]){
 for(const mc_deg of ['0','180','647999/3600','179','1/3600']){
  A.throws(()=>run(b,key,context,{martandaBhava:{...geometry,mc_deg}}),/invalid cardinal ordering/)
  count++;counts[cat]=(counts[cat]??0)+1
 }
 eq(run(b,key,context,{martandaBhava:{...geometry,mc_deg:'179',mc_error_deg:'1/3600'}}).status,'underdetermined')
}
cat='knowledge'
const bool=v=>v===null?{status:'unavailable'}:{status:'determined',raw_match:v}
const evalj=(provider,id,raw,inputs={})=>N.evaluate(N.select(provider,id,inputs),{provider,results:raw}).results[id]
for(const body of ['mercury','venus','jupiter']){
 const key='marriage_'+body+'_bhava_waiver_location',j='marriage_'+body+'_strength_criterion'
 for(const location of [true,false])for(const bala of ['strong','not_strong']){
  const z=evalj(mart,j,{[key]:bool(location)},{[body+'_bala']:bala,[body+'_bala_source']:'synthetic independent assessment'})
  eq(z.value,!location?'location_criterion_not_met':bala==='strong'?'strength_and_location_criteria_established':'strength_criterion_not_met');eq(z.full_activity_suitability,'not_evaluated');eq(z.traditional_phala,[])
 }
 eq(evalj(mart,j,{[key]:bool(true)}).status,'unavailable')
 fail(()=>N.select(mart,j,{[body+'_bala']:'strong'}))
}
eq(evalj(mala,'krakaca_lagna_shuddhi_view',{krakacha_tithi_match:bool(true)}).status,'unavailable')
eq(evalj(mala,'krakaca_lagna_shuddhi_view',{krakacha_tithi_match:bool(true)},{lagna_shuddhi:'established',lagna_shuddhi_source:'synthetic independent fact'}).value,'relief_under_selected_opinion')
fail(()=>N.select(mala,'krakaca_lagna_shuddhi_view',{lagna_shuddhi:'established'}))
eq(evalj(mala,'lunar_age_primary_view',{lunar_age_core:{status:'determined',value:'young'}}).alternatives[0].status,'attested_alternate')
for(const [a,z,expected] of [[true,null,'listed_favorable_moon_transit'],[false,true,'listed_favorable_moon_transit'],[false,false,'outside_listed_favorable_moon_transit']])eq(evalj(mart,'moon_gochara_core',{gochara_moon_raw_match:bool(a),gochara_moon_bright_additional_match:bool(z)}).value,expected)
const labels=['janma','sampat','vipat','kshema','pratyari','sadhaka','vadha','maitra','atimaitra']
for(let i=0;i<27;i++)for(let j=0;j<27;j++){
 const a=d.evaluate({frame,nakshatra:{index:j}},{fields:['tara_ordinal','tara_raw_exclusion'],natalNakshatra:{index:i,frame,source:'synthetic'}})
 const z=N.evaluate(N.select(dip,'tara_day_indication'),a).results.tara_day_indication
 eq(z.value,labels[((j-i+27)%27)%9]);eq(z.empirical_prediction_status,'not_established')
}
eq(N.planActivity(mart,{id:'marriage'},{mercury_bala:'strong',mercury_bala_source:'synthetic'}).named.ids,['marriage_mercury_strength_criterion'])
eq(N.planActivity(mala,{id:'marriage'},{lagna_shuddhi:'established',lagna_shuddhi_source:'synthetic'}).named.ids.includes('krakaca_lagna_shuddhi_view'),true)
cat='integration'
const selection=R.select({rules:[mart,mala],ruleFields:{[mart]:['bhava_effect_fraction','marriage_mercury_bhava_waiver_location'],[mala]:['graha_dignity']},ruleInputs:{[mart]:{martandaBhava:geometry},[mala]:{malaBala:{body:'mercury'}}},ruleContext:{ruleIdentities:true,activity:{id:'marriage'}}})
const out=R.evaluateContext({frame,...context},selection)
eq(out.ruleIdentitiesByProvider[mart].bhava_effect_fraction.value,'1')
eq(out.ruleIdentitiesByProvider[mart].marriage_mercury_bhava_waiver_location.value,true)
eq(out.ruleIdentitiesByProvider[mala].graha_dignity.value,'other_sign')
const other=R.evaluateContext({frame,...context,planet_positions:{...context.planet_positions,mercury:pos('5')}},selection)
eq(out.ruleIdentitiesByProvider[mart].bhava_effect_fraction.input_key===other.ruleIdentitiesByProvider[mart].bhava_effect_fraction.input_key,false)
const req={day:'915/62',diagnostics:true,longitudes:{lagna:'0',mercury:'0'}},plain=L.chart(req)
const rr=L.muhurta({...req,modules:[{id:'martanda',judgments:'activity',inputs:{martandaBhava:{...geometry,day:req.day}},judgmentInputs:{mercury_bala:'strong',mercury_bala_source:'synthetic'}},{id:'mala',fields:['graha_nature'],inputs:{malaBala:{body:'moon'}}}],ruleContext:{activity:{id:'marriage'},ruleIdentities:true}})
eq(rr.layers,plain.layers);eq(rr.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(rr.nirnayaByProvider[mart].results.marriage_mercury_strength_criterion.value,'strength_and_location_criteria_established')
eq(rr.nirnayaByProvider[mart].activity_assessment.full_activity_suitability,'not_evaluated')
eq(rr.rulesByProvider[mala].results.graha_nature.status,'determined')
for(const p of [m,b])for(const k of p.fields('all').filter(x=>['graha_nature','graha_dignity','graha_aspect_fraction','lunar_age_core','bhava_effect_fraction','general_lagna_bhava_support'].includes(x)||x.endsWith('_bhava_waiver_location')))eq(p.fields().includes(k),false)
console.log('PASS '+count+' source-specific Bala and integrated judgment assertions '+JSON.stringify(counts))
