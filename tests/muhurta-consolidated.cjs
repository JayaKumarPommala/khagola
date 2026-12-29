'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),L=require('../runtime/lagadha.cjs'),F=require('../runtime/rational.cjs'),DV=require('../runtime/dipaka-vara.cjs'),O=require('../runtime/muhurta-operators.cjs')
const D=M.create('muhurta-dipaka'),B=M.create('muhurta-martanda'),frame='conventional_equal_sidereal'
let count=0,category='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[category]=(counts[category]??0)+1}
const fail=f=>{A.throws(f);count++;counts[category]=(counts[category]??0)+1}
const run=(k,c,o={})=>D.evaluate({frame,...c},{fields:k,...o}).results[k]
const star=i=>F.str(F.Q(40*i+1,3)),sign=i=>String(i*30+1)
const cycles=w=>({policy:DV.POLICY,axis:'model_day',source:'synthetic exact cycles',cycles:[-1,0,1].map(i=>({sunrise:String(i),sunset:F.str(F.add(F.Q(i),F.Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
category='classifications'
const deity=['ashvins','yama','agni','brahma','soma','shiva','aditi','brihaspati','serpents','pitrs','bhaga','aryaman','surya','vishvakarman','vayu','indragni','mitra','indra','nirriti','waters','vishvedevas','vishnu','vasus','varuna','ajaikapad','ahirbudhnya','pushan']
const mandala=['wind','fire','fire','indra','wind','water','wind','water','water','fire','fire','wind','wind','wind','wind','fire','indra','indra','water','water','indra','indra','indra','water','fire','water','fire']
for(let i=0;i<27;i++){
 const c={longitudes:{moon:star(i)}}
 eq(run('nakshatra_deity',c).value,deity[i]);eq(run('nakshatra_mandala',c).value,mandala[i])
}
const pairs=[[1,9],[13,15],[20,5],[22,18],[2,23],[17,3],[19,20]]
for(let w=0;w<7;w++){
 const c={day:'1/2',day_axis:'model_day'},o={dipakaVara:cycles(w)}
 eq(run('weekday_nature',c,o).value,['fixed','moving','fierce','mixed','quick','soft','sharp'][w])
 for(let i=0;i<27;i++)eq(run('weekday_star_pair_exclusion',{...c,longitudes:{moon:star(i)}},o).raw_match,pairs[w].includes(i))
}
for(let i=0;i<60;i++)eq(run('vishti_karana_raw',{phase:{elongation_deg:String(6*i+1)}}).raw_match,i>0&&i<57&&i%7===0)
eq(run('weekday_star_pair_exclusion',{day:'1/2',nakshatra:{index:1}}).status,'unavailable')
eq(run('weekday_star_pair_exclusion',{day:'1/2',longitudes:{moon:'40/3'},angular_error_deg:{moon:'1/3600'}},{dipakaVara:cycles(0)}).status,'underdetermined')
eq(run('nakshatra_deity',{nakshatra:{index:21,convention:'ashvini_first_28_abhijit_after_uttarashadha'}}).status,'unavailable')
category='houses'
const HOUSE='whole_sign_relative_from_declared_ascendant',hp={housePolicy:HOUSE}
const cases=[
 ['marriage_moon_house_exclusion','moon',[1,6,8],'marriage'],
 ['marriage_sun_house_exclusion','sun',[1,7],'marriage'],
 ['marriage_mars_house_exclusion','mars',[1,7,8],'marriage'],
 ['marriage_mercury_house_exclusion','mercury',[7,8],'marriage'],
 ['marriage_jupiter_house_exclusion','jupiter',[8],'marriage'],
 ['marriage_venus_house_exclusion','venus',[6,7,8],'marriage'],
 ['marriage_saturn_house_exclusion','saturn',[1,7],'marriage'],
 ['upanayana_moon_house_exclusion','moon',[1,6,8],'upanayana'],
 ['upanayana_venus_house_exclusion','venus',[6,8,12],'upanayana']]
const pos=(x,source='supplied')=>({longitude_deg:x,source,angular_error_deg:'0'})
for(const [k,body,targets,id] of cases)for(let a=0;a<12;a++)for(let b=0;b<12;b++){
 const c={activity:{id},planet_positions:{lagna:pos(sign(a))},longitudes:{}}
 if(['moon','sun'].includes(body))c.longitudes[body]=sign(b)
 else c.planet_positions[body]=pos(sign(b))
 const h=(b-a+12)%12+1
 eq(run(k,c,hp).raw_match,targets.includes(h))
}
const mc={activity:{id:'marriage'},planet_positions:{lagna:pos('1')},longitudes:{moon:'0'}}
eq(run('marriage_moon_house_exclusion',mc).status,'unavailable')
eq(run('marriage_moon_house_exclusion',{...mc,planet_positions:{}},hp).status,'unavailable')
eq(run('marriage_moon_house_exclusion',{...mc,longitudes:{moon:'30'},angular_error_deg:{moon:'1/3600'}},hp).status,'underdetermined')
eq(run('marriage_moon_house_exclusion',{...mc,longitudes:{moon:'0'},angular_error_deg:{moon:'1/3600'}},hp).status,'underdetermined')
eq(run('marriage_moon_house_exclusion',{...mc,planet_positions:{lagna:{...pos('30'),angular_error_deg:'1/3600'}},longitudes:{moon:'150'}},hp).status,'underdetermined')
eq(run('marriage_venus_house_exclusion',{...mc,planet_positions:{...mc.planet_positions,venus:pos('180','ss_mean_rotor_not_true_planet')}},hp).status,'unavailable')
eq(run('marriage_moon_house_exclusion',{...mc,frame:'tropical'},hp).status,'unavailable')
eq(O.relativeHouses([11,0],[0,1]),[1,2,3]);fail(()=>O.relativeHouses([12],[0]))
category='months'
const names=['chaitra','vaishakha','jyeshtha','ashadha','shravana','bhadrapada','ashvina','kartika','margashirsha','pausha','magha','phalguna']
for(const [k,id,targets] of [['upanayana_lunar_month_match','upanayana',[10,11,0,1,2]],['well_digging_lunar_month_match','well_digging',[11,9,1,4,8]],['ear_piercing_lunar_month_core_exclusion','ear_piercing',[0,9]]]){
 for(let i=0;i<12;i++)for(const basis of ['amanta','purnimanta'])eq(run(k,{activity:{id}},{lunarMonth:{name:names[i],basis,source:'synthetic explicit calendar'}}).raw_match,targets.includes(i))
 eq(run(k,{activity:{id},longitudes:{sun:'15'}}).status,'unavailable')
 eq(run(k,{activity:{id}},{lunarMonth:{name:'chaitra',basis:'solar',source:'synthetic'}}).status,'unavailable')
 eq(run(k,{activity:{id}},{lunarMonth:{name:'chaitra',basis:'amanta'}}).status,'unavailable')
 fail(()=>run(k,{activity:{id}},{lunarMonth:{name:'unknown',basis:'amanta',source:'synthetic'}}))
}
category='activity_tables'
for(const [k,id,targets] of [
 ['ear_piercing_nakshatra_match','ear_piercing',[16,7,4,26,0,21,22,12,13]],
 ['annaprashana_nakshatra_core_match','annaprashana',[0,3,4,6,7,11,12,13,20,21,22,25,26]],
 ['vidyarambha_archery_nakshatra_exclusion','archery_study',[2,4,11,20,25]],
 ['clothing_nakshatra_core_match','new_clothes',[0,12,13,14,15,16,22,26]],
 ['choula_nakshatra_core_match','choula',[0,4,6,7,12,13,14,21,22,23,26]]
])for(let i=0;i<27;i++)eq(run(k,{longitudes:{moon:star(i)},activity:{id}}).raw_match,targets.includes(i))
for(let w=0;w<7;w++)for(const [k,id,targets] of [['annaprashana_weekday_match','annaprashana',[3,4,5]],['clothing_weekday_match','new_clothes',[3,4,5]],['choula_weekday_exclusion','choula',[0,2,6]]])eq(run(k,{day:'1/2',activity:{id}},{dipakaVara:cycles(w)}).raw_match,targets.includes(w))
for(let t=0;t<30;t++){
 const phase={elongation_deg:String(12*t+1)}
 eq(run('annaprashana_tithi_exclusion',{phase,activity:{id:'annaprashana'}}).raw_match,[1,6,8,11,12,16,21,23,26,27,30].includes(t+1))
 eq(run('clothing_rikta_exclusion',{phase,activity:{id:'new_clothes'}}).raw_match,t%5===3)
 eq(run('choula_tithi_core_exclusion',{phase,activity:{id:'choula'}}).raw_match,[1,4,6,9,14,15].includes(t%15+1))
}
category='cyclic'
const jewels=[...Array(3).fill('sun'),...Array(5).fill('mars'),...Array(3).fill('venus'),...Array(2).fill('rahu'),...Array(7).fill('mercury'),...Array(2).fill('saturn'),'jupiter',...Array(3).fill('moon'),'ketu']
for(let s=0;s<27;s++)for(let m=0;m<27;m++){
 const c={longitudes:{sun:star(s),moon:star(m)}},d=(m-s+27)%27
 eq(run('jewellery_cakra_planet',{...c,activity:{id:'jewellery_rite'}}).value,jewels[d])
 const r=D.evaluate({frame,...c,activity:{id:'well_digging'}},{fields:['well_cakra_center_match','well_cakra_east_match']}).results
 eq(r.well_cakra_center_match.raw_match,d<3);eq(r.well_cakra_east_match.raw_match,d>=3&&d<6)
}
eq(run('well_cakra_center_match',{longitudes:{sun:star(0),moon:'40'},angular_error_deg:{moon:'1/3600'},activity:{id:'well_digging'}}).status,'underdetermined')
eq(run('quoted_dipotsava_bridal_return_waiver_factors',{}).value,['venus_dosha','jupiter_dosha','tara_bala','candra_bala'])
category='martanda'
const day=['shiva','serpents','mitra','pitrs','vasus','waters','vishvedevas','abhijit','brahma','indra','indragni','nirriti','varuna','aryaman','bhaga']
const night=['shiva','ajaikapad','ahirbudhnya','pushan','ashvins','yama','agni','brahma','soma','aditi','brihaspati','vishnu','surya','tvashtri','vayu']
const physical=s=>({policy:'proportional_day_night_15',axis:'model_day',start:'0',sunset:F.str(s),end:'1',source:'synthetic exact physical cycle',eventsComplete:true})
const mr=(t,x)=>B.evaluate({day:F.str(t),day_axis:'model_day',frame},{fields:'day_night_muhurta',martandaDayNight:x}).results.day_night_muhurta
for(const s of [F.Q(1,3),F.Q(1,2),F.Q(2,3),F.Q(21,40)])for(const [part,start,end,names] of [['day',F.Q(0),s,day],['night',s,F.Q(1),night]]){
 const w=F.div(F.sub(end,start),F.Q(15))
 for(let i=0;i<15;i++){
  const a=F.add(start,F.mul(F.Q(i),w)),b=F.add(a,w)
  for(const t of [a,F.sub(b,F.div(w,F.Q(1000)))]){
   const r=mr(t,physical(s));eq(r.value,names[i]);eq(r.part,part);eq(r.ordinal,i+1);eq(r.start,F.str(a));eq(r.end,F.str(b))
  }
 }
}
eq(mr(F.Q(1),physical(F.Q(1,2))).status,'unavailable')
eq(mr(F.Q(1,4),{...physical(F.Q(1,2)),eventsComplete:false}).status,'unavailable')
eq(mr(F.Q(1,4),{...physical(F.Q(1,2)),sunset_error_days:'1/86400'}).status,'unavailable')
fail(()=>mr(F.Q(1,4),{...physical(F.Q(1,2)),sunset:'1'}))
category='integration'
const newFields=['nakshatra_deity','weekday_nature','vishti_karana_raw','weekday_star_pair_exclusion',
'marriage_moon_house_exclusion','marriage_sun_house_exclusion','marriage_mars_house_exclusion','marriage_mercury_house_exclusion','marriage_jupiter_house_exclusion','marriage_venus_house_exclusion','marriage_saturn_house_exclusion',
'upanayana_moon_house_exclusion','upanayana_venus_house_exclusion','upanayana_lunar_month_match','well_digging_lunar_month_match','ear_piercing_lunar_month_core_exclusion',
'ear_piercing_nakshatra_match','annaprashana_nakshatra_core_match','annaprashana_weekday_match','annaprashana_tithi_exclusion','vidyarambha_archery_nakshatra_exclusion','clothing_nakshatra_core_match','clothing_weekday_match','clothing_rikta_exclusion','choula_nakshatra_core_match','choula_weekday_exclusion','choula_tithi_core_exclusion','jewellery_cakra_planet','nakshatra_mandala','well_cakra_center_match','well_cakra_east_match','quoted_dipotsava_bridal_return_waiver_factors']
eq(newFields.length,32)
for(const k of newFields){eq(D.fields().includes(k),false);eq(D.fields('all').includes(k),true)}
eq(B.fields().includes('day_night_muhurta'),false)
const req={day:'915/62',frame:'sidereal',longitudes:{lagna:'0',venus:'180'},modules:[{id:'dipaka',fields:['marriage_venus_house_exclusion','marriage_moon_house_exclusion'],inputs:hp}],ruleContext:{ruleIdentities:true,activity:{id:'marriage'}},diagnostics:true}
const chart=L.muhurta(req),v=chart.rulesByProvider['muhurta-dipaka'].results,ids=chart.ruleIdentitiesByProvider['muhurta-dipaka']
eq(v.marriage_venus_house_exclusion.raw_match,true);eq(ids.marriage_venus_house_exclusion.value,true);eq(ids.marriage_venus_house_exclusion.dependencies,['house_venus','activity_id'])
eq(chart.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
const sel=R.select({rules:['muhurta-martanda'],ruleFields:{'muhurta-martanda':'day_night_muhurta'},ruleInputs:{'muhurta-martanda':{martandaDayNight:physical(F.Q(1,2))}},ruleContext:{ruleIdentities:true}})
const ro=R.evaluateContext({day:'1/4',day_axis:'model_day',frame},sel)
eq(ro.rulesByProvider['muhurta-martanda'].results.day_night_muhurta.value,'abhijit')
eq(ro.ruleIdentitiesByProvider['muhurta-martanda'].day_night_muhurta.value,'abhijit')
const ss=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':'well_digging_lunar_month_match'},ruleInputs:{'muhurta-dipaka':{lunarMonth:{name:'phalguna',basis:'amanta',source:'synthetic'}}},ruleContext:{ruleIdentities:true,activity:{id:'well_digging'}}})
eq(R.evaluateContext({frame},ss).ruleIdentitiesByProvider['muhurta-dipaka'].well_digging_lunar_month_match.value,true)
const sp=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':'quoted_dipotsava_bridal_return_waiver_factors'},ruleContext:{ruleIdentities:true}})
eq(R.evaluateContext({frame},sp).ruleIdentitiesByProvider['muhurta-dipaka'],{})
console.log('PASS '+count+' consolidated Dīpaka and Mārtaṇḍa assertions '+JSON.stringify(counts))
