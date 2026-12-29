'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),E=require('../runtime/muhurta-modules/padavi-events.cjs')
const frame='conventional_equal_sidereal',m=M.create('muhurta-martanda'),d=M.create('muhurta-dipaka'),p=M.create('muhurta-padavi-purushottama')
let count=0,cat='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
function fail(f){A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const run=(provider,key,c,o={})=>provider.evaluate({frame,...c},{fields:key,...o}).results[key]
const phase=t=>({elongation_deg:String(t*12+1)})
const pos=i=>({longitude_deg:String(30*i+1),source:'synthetic exact position',frame})
const natal=i=>({index:i,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const names=['chaitra','vaishakha','jyeshtha','ashadha','shravana','bhadrapada','ashvina','kartika','margashirsha','pausha','magha','phalguna']
const month=i=>({name:names[i],basis:'amanta',source:'synthetic lunar month'})
const place=(c,b,i)=>{if(b==='sun'||b==='moon')c.longitudes[b]=String(30*i+1);else c.planet_positions[b]=pos(i)}
cat='vedha'
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn'],pairs=[[3,12],[11,5],[6,9]],partner=Object.fromEntries(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
for(const body of ['mars','saturn'])for(const reference of ['both_from_natal','blocker_from_target'])for(let j=0;j<12;j++)for(let h=1;h<=12;h++)for(let s=0;s<12;s++){
 const t=(j+h-1)%12,origin=reference==='both_from_natal'?j:t,blocked=partner[h]==null?-1:(origin+partner[h]-1)%12,other=(blocked+1+12)%12,c={longitudes:{},planet_positions:{}}
 for(const b of bodies)place(c,b,other)
 place(c,body,t);place(c,'jupiter',s);if(body==='saturn')place(c,'sun',blocked<0?0:blocked)
 const o={janmaRashi:natal(j),martandaVedha:{reference,scope:'seven_classical_bodies',source:'synthetic declared reference'}}
 const r=run(m,'gochara_'+body+'_vedha_raw',c,o)
 eq(r.raw_match,s===blocked);eq(r.effective_match,null)
}
cat='rite_stars'
const union=[0,3,4,6,7,11,12,13,14,16,20,21,22,23,25,26]
for(const [provider,key,id,targets] of [[m,'ear_rite_nakshatra_core_match','ear_rite',union.filter(i=>i!==14&&i!==23)],[m,'annaprashana_nakshatra_core_match','annaprashana',union],[m,'choula_nakshatra_match','choula',[0,4,6,7,12,13,14,17,21,22,23,26]],[m,'aksharambha_nakshatra_match','aksharambha',[0,6,12,13,14,16,17,21,26]],[m,'upanayana_nakshatra_exclusion','upanayana',[1,2,9,15,17]],[d,'ear_ornament_nakshatra_match','ear_ornament',[0,12,13,14,15,16,22,26]],[d,'clothing_additional_male_nakshatra_match','new_clothes_male_source_scope',[3,6,7,11,20,25]]]){
 for(let i=0;i<27;i++)eq(run(provider,key,{nakshatra:{index:i},activity:{id}}).raw_match,targets.includes(i))
 eq(run(provider,key,{nakshatra:{index:0}}).status,'unavailable')
}
cat='rite_tithis_months'
for(let t=0;t<30;t++){
 for(const [key,id,targets,monthly] of [['ear_rite_tithi_core_exclusion','ear_rite',[3,7,8,10,13],false],['annaprashana_tithi_core_exclusion','annaprashana',[0,3,5,7,8,10,11,13],false],['choula_tithi_core_exclusion','choula',[3,5,8,13,14,18,20,23,28],true],['upanayana_bright_paksha_match','upanayana',Array.from({length:15},(_,i)=>i),true],['upanayana_tithi_core_exclusion','upanayana',[3,6,8,12,13],false]])eq(run(m,key,{phase:phase(t),activity:{id}}).raw_match,targets.includes(monthly?t:t%15))
}
for(const [key,id,targets] of [['ear_rite_lunar_month_match','ear_rite',[0,7,9,11]],['choula_lunar_month_core_match','choula',[10,11,1,2]],['upanayana_lunar_month_match','upanayana',[10,11,0,1,2]]]){
 for(let i=0;i<12;i++)eq(run(m,key,{activity:{id}},{lunarMonth:month(i)}).raw_match,targets.includes(i))
 eq(run(m,key,{activity:{id}}).status,'unavailable')
 eq(run(m,key,{activity:{id}},{lunarMonth:{...month(0),basis:'solar'}}).status,'unavailable')
}
cat='study_months'
for(const [name,i,ordinals] of [['pausha',9,[11,17,22,24]],['phalguna',11,[17,22,24]],['magha',10,[2,4,7,12,17,22,24]],['kartika',7,[2,9,11,12,17,27,28]]]){
 const key='vedic_study_'+name+'_tithi_core_exclusion'
 for(let t=0;t<30;t++)for(let j=0;j<12;j++)eq(run(m,key,{phase:phase(t),activity:{id:'vedic_study'}},{lunarMonth:month(j)}).raw_match,j===i&&ordinals.includes(t+1))
 eq(run(m,key,{phase:phase(ordinals[0]-1),activity:{id:'vedic_study'}}).status,'unavailable')
}
cat='moon_house'
const hp={housePolicy:'whole_sign_relative_from_declared_ascendant'}
for(const [provider,key,targets] of [[m,'general_moon_house_core_exclusion',[1,6,8,12]],[p,'moon_house_nityadosha_core',[6,8,12]]]){
 for(let j=0;j<12;j++)for(let s=0;s<12;s++){
 const r=run(provider,key,{planet_positions:{lagna:pos(j)},longitudes:{moon:String(30*s+1)}},hp)
 eq(r.raw_match,targets.includes((s-j+12)%12+1));eq(r.effective_match,null)
 }
 eq(run(provider,key,{longitudes:{moon:'1'}},hp).status,'unavailable')
 eq(run(provider,key,{planet_positions:{lagna:pos(0)},longitudes:{moon:'1'}}).status,'unavailable')
}
cat='eclipse'
const e={policy:E.POLICY,axis:'model_day',kind:'solar',visible:true,eventsComplete:true,source:'synthetic exact local eclipse',time:'1/2',sunrises:['0','25/24','2','73/24']}
const key='visible_eclipse_three_day_core'
for(const [day,expected,ordinal] of [['-1/86400',false,null],['0',true,1],['1/4',true,1],['25/24',true,2],['2',true,3],['73/24',false,null]]){
 const r=run(p,key,{day},{padaviEclipse:e})
 eq(r.raw_match,expected);eq(r.day_ordinal,ordinal);eq(r.start,'0');eq(r.end,'73/24');eq(r.source_witness_id,'vasudeva_sharma_1952_indexed_commentary')
}
eq(run(p,key,{day:'0'}).status,'unavailable')
for(const delta of [{visible:false},{eventsComplete:false},{event_error_days:'1/86400'},{sunrise_error_days:['0','1/86400','0','0']},{axis:'julian_date_ut'}])eq(run(p,key,{day:'0'},{padaviEclipse:{...e,...delta}}).status,'unavailable')
fail(()=>run(p,key,{day:'0'},{padaviEclipse:{...e,time:'25/24'}}))
fail(()=>run(p,key,{day:'0'},{padaviEclipse:{...e,sunrises:['0','1','1','3']}}))
fail(()=>run(p,key,{day:'0'},{padaviEclipse:{...e,event_error_days:'-1'}}))
fail(()=>run(p,key,{day:'0',sunrise:{start:'-1',end:'1',weekday:0,source:'synthetic'}},{padaviEclipse:e}))
cat='integration'
const sel=R.select({rules:['muhurta-padavi-purushottama','muhurta-martanda'],ruleFields:{'muhurta-padavi-purushottama':[key,'moon_house_nityadosha_core'],'muhurta-martanda':['vedic_study_magha_tithi_core_exclusion']},ruleInputs:{'muhurta-padavi-purushottama':{...hp,padaviEclipse:e},'muhurta-martanda':{lunarMonth:month(10)}},ruleContext:{ruleIdentities:true,activity:{id:'vedic_study'}}})
const out=R.evaluateContext({day:'1/4',frame,phase:phase(1),longitudes:{moon:'151'},planet_positions:{lagna:pos(0)}},sel),ids=out.ruleIdentitiesByProvider
eq(ids['muhurta-padavi-purushottama'][key].value,true)
eq(ids['muhurta-padavi-purushottama'].moon_house_nityadosha_core.value,true)
eq(ids['muhurta-martanda'].vedic_study_magha_tithi_core_exclusion.value,true)
eq(ids['muhurta-martanda'].vedic_study_magha_tithi_core_exclusion.dependencies,['lunar_month_name','tithi30','activity_id'])
eq(M.manifest('muhurta-martanda').outputs.vedic_study_magha_tithi_core_exclusion.dependencies.includes('lunarMonth'),true)
eq(p.fields().includes(key),false);eq(p.fields().includes('moon_house_nityadosha_core'),false)
console.log('PASS '+count+' extraction closure assertions '+JSON.stringify(counts))
