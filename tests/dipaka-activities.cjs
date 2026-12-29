'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),DV=require('../runtime/dipaka-vara.cjs')
const D=M.create('muhurta-dipaka'),frame='conventional_equal_sidereal'
let count=0,category='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[category]=(counts[category]??0)+1}
const run=(k,c,o={})=>D.evaluate({frame,...c},{fields:k,...o}).results[k]
const star=i=>F.str(F.Q(40*i+1,3))
const cycles=w=>({policy:DV.POLICY,axis:'model_day',source:'synthetic cycles',cycles:[-1,0,1].map(i=>({sunrise:String(i),sunset:F.str(F.add(F.Q(i),F.Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
category='marriage'
for(let t=1;t<=30;t++)eq(run('marriage_new_moon_adjacent_exclusion',{phase:{elongation_deg:String((t-1)*12+1)},activity:{id:'marriage'}}).raw_match,[1,29,30].includes(t))
for(let s=0;s<12;s++)eq(run('marriage_solar_pisces_exclusion',{longitudes:{sun:String(s*30+1)},activity:{id:'marriage'}}).raw_match,s===11)
eq(run('marriage_new_moon_adjacent_exclusion',{phase:{elongation_deg:'336',elongation_error_deg:'1/3600'},activity:{id:'marriage'}}).status,'underdetermined')
eq(run('marriage_new_moon_adjacent_exclusion',{phase:{elongation_deg:'0',elongation_error_deg:'1/3600'},activity:{id:'marriage'}}).raw_match,true)
eq(run('marriage_solar_pisces_exclusion',{longitudes:{sun:'0'},angular_error_deg:{sun:'1/3600'},activity:{id:'marriage'}}).status,'underdetermined')
category='education'
for(let i=0;i<27;i++){
 const c={longitudes:{moon:star(i)}}
 eq(run('vidyarambha_nakshatra_match',{...c,activity:{id:'vidyarambha'}}).raw_match,[0,4,5,6,7,8,10,12,13,14,18,19,21,24].includes(i))
 eq(run('upanayana_nakshatra_match',{...c,activity:{id:'upanayana'}}).raw_match,[0,4,6,7,12,13,14,21,22,26].includes(i))
}
for(let t=1;t<=30;t++){
 const c={phase:{elongation_deg:String(12*(t-1)+1)}}
 eq(run('vidyarambha_tithi_core_exclusion',{...c,activity:{id:'vidyarambha'}}).raw_match,[1,4,8,9,13,14,15].includes((t-1)%15+1))
 eq(run('upanayana_bright_tithi_match',{...c,activity:{id:'upanayana'}}).raw_match,[2,3,5,10,11,12].includes(t))
}
for(let w=0;w<7;w++)eq(run('vidyarambha_weekday_match',{day:'1/2',day_axis:'model_day',activity:{id:'vidyarambha'}},{dipakaVara:cycles(w)}).raw_match,[0,3,4,5].includes(w))
eq(run('vidyarambha_weekday_match',{day:'1/2',activity:{id:'vidyarambha'},sunrise:{start:'0',end:'1',weekday:0,source:'fixture'}}).status,'unavailable')
eq(run('upanayana_bright_tithi_match',{phase:{elongation_deg:'12',elongation_error_deg:'1/3600'},activity:{id:'upanayana'}}).status,'underdetermined')
eq(run('vidyarambha_nakshatra_match',{longitudes:{moon:'40/3'},angular_error_deg:{moon:'1/3600'},activity:{id:'vidyarambha'}}).status,'underdetermined')
category='naming_house'
for(let i=0;i<27;i++){
 const c={longitudes:{moon:star(i)}}
 eq(run('naming_nakshatra_match',{...c,activity:{id:'naming'}}).raw_match,[0,3,4,6,7,11,12,13,14,16,20,21,22,23,25,26].includes(i))
 eq(run('house_building_nakshatra_match',{...c,activity:{id:'house_building'}}).raw_match,[3,4,7,11,12,14,20,22,23,25].includes(i))
}
const directions=['east','west','south','north','north','south','west','east','north','south','west','east']
for(let s=0;s<12;s++)eq(run('house_building_door_direction',{longitudes:{sun:String(30*s+1)},activity:{id:'house_building'}}).value,directions[s])
for(let w=0;w<7;w++)eq(run('house_building_weekday_match',{day:'1/2',day_axis:'model_day',activity:{id:'house_building'}},{dipakaVara:cycles(w)}).raw_match,[3,4,5,6].includes(w))
eq(run('house_building_door_direction',{longitudes:{sun:'0'},angular_error_deg:{sun:'1/3600'},activity:{id:'house_building'}}).value,'east')
eq(run('house_building_door_direction',{longitudes:{sun:'30'},angular_error_deg:{sun:'1/3600'},activity:{id:'house_building'}}).status,'underdetermined')
category='seed_sowing'
for(let i=0;i<27;i++)eq(run('seed_sowing_nakshatra_match',{longitudes:{moon:star(i)},activity:{id:'seed_sowing'}}).raw_match,[0,3,4,7,9,11,12,13,14,16,18,20,22,25,26].includes(i))
const seq=[...Array(3).fill('head'),...Array(3).fill('neck'),...Array(12).fill('belly'),...Array(4).fill('tail'),...Array(5).fill('outside')]
for(let s=0;s<27;s++)for(let m=0;m<27;m++){
 const c={longitudes:{sun:star(s),moon:star(m)},activity:{id:'seed_sowing'}},offset=(m-s+27)%27
 const r=D.evaluate({frame,...c},{fields:['seed_sowing_serpent_sector','seed_sowing_serpent_belly_match']}).results
 eq(r.seed_sowing_serpent_sector.value,seq[offset]);eq(r.seed_sowing_serpent_belly_match.raw_match,offset>=6&&offset<18)
}
const c={longitudes:{sun:star(0),moon:'80'},angular_error_deg:{moon:'1/3600'},activity:{id:'seed_sowing'}}
eq(run('seed_sowing_serpent_sector',c).status,'underdetermined')
eq(run('seed_sowing_serpent_belly_match',c).status,'underdetermined')
eq(run('seed_sowing_serpent_sector',{activity:{id:'seed_sowing'},longitudes:{moon:'80'}}).status,'unavailable')
category='integration'
const fields=['marriage_solar_pisces_exclusion','marriage_new_moon_adjacent_exclusion','vidyarambha_nakshatra_match','vidyarambha_weekday_match','vidyarambha_tithi_core_exclusion','upanayana_nakshatra_match','upanayana_bright_tithi_match','naming_nakshatra_match','house_building_nakshatra_match','house_building_weekday_match','house_building_door_direction','seed_sowing_nakshatra_match','seed_sowing_serpent_sector','seed_sowing_serpent_belly_match']
for(const k of fields){
 eq(D.fields().includes(k),false);eq(D.fields('all').includes(k),true)
 eq(run(k,{}).reason,'activity_required')
}
const sel=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':['vidyarambha_weekday_match','vidyarambha_tithi_core_exclusion']},ruleInputs:{'muhurta-dipaka':{dipakaVara:cycles(3)}},ruleContext:{ruleIdentities:true,activity:{id:'vidyarambha'}}})
const out=R.evaluateContext({day:'1/2',day_axis:'model_day',frame,phase:{elongation_deg:'12'}},sel)
const rec=out.ruleIdentitiesByProvider['muhurta-dipaka']
eq(rec.vidyarambha_weekday_match.value,true);eq(rec.vidyarambha_weekday_match.dependencies,['dipaka_vara','activity_id']);eq(rec.vidyarambha_tithi_core_exclusion.value,false)
const sel2=R.select({rules:'muhurta-dipaka',ruleFields:['marriage_solar_pisces_exclusion','marriage_new_moon_adjacent_exclusion'],ruleContext:{ruleIdentities:true,activity:{id:'marriage'}}})
const rs=R.evaluateContext({frame,longitudes:{sun:'345'},phase:{elongation_deg:'350'}},sel2)
eq(rs.rules.results.marriage_solar_pisces_exclusion.raw_match,true);eq(rs.rules.results.marriage_new_moon_adjacent_exclusion.raw_match,true)
eq(M.profiles['muhurta-dipaka'].fields.marriage_rules.kind,'pending');eq(M.profiles['muhurta-dipaka'].fields.study_rules.kind,'pending')
console.log('PASS '+count+' Dipaka activity and serpent cycle assertions '+JSON.stringify(counts))
