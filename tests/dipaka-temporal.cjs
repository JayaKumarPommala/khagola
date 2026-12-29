'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),DV=require('../runtime/dipaka-vara.cjs'),T=require('../runtime/muhurta-modules/dipaka-time.cjs')
const D=M.create('muhurta-dipaka'),frame='conventional_equal_sidereal'
let count=0,category='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[category]=(counts[category]??0)+1}
const fail=f=>{A.throws(f);count++;counts[category]=(counts[category]??0)+1}
const run=(k,c,o={})=>D.evaluate({frame,...c},{fields:k,...o}).results[k]
const cycles=w=>({policy:DV.POLICY,axis:'model_day',source:'synthetic cycles',cycles:[-1,0,1].map(i=>({sunrise:String(i),sunset:F.str(F.add(F.Q(i),F.Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
const star=i=>F.str(F.Q(40*i+1,3))
category='hora'
const order=['sun','venus','mercury','moon','saturn','jupiter','mars'],starts=[0,3,6,2,5,1,4]
for(let w=0;w<7;w++){
 const o={dipakaVara:cycles(w),horaPolicy:T.HORA},a=F.Q(-1,80)
 for(let i=0;i<24;i++){
  const t=F.add(a,F.Q(i,24)),end=F.add(a,F.Q(i+1,24)),lord=order[(starts[w]+i)%7]
  const r=run('hora_lord',{day:F.str(t)},o)
  eq(r.value,lord);eq(r.ordinal,i+1);eq(r.start,F.str(t));eq(r.end,F.str(end));eq(r.traditional_class,['moon','mercury','jupiter','venus'].includes(lord)?'preferred':'ordinary')
  const last=run('hora_lord',{day:F.str(F.sub(end,F.Q(1,86400)))},o)
  eq(last.value,lord)
 }
 eq(order[(starts[w]+24)%7],order[starts[(w+1)%7]])
}
eq(run('hora_lord',{day:'1/2'},{dipakaVara:cycles(0)}).status,'unavailable')
eq(run('hora_lord',{day:'1/2'},{horaPolicy:T.HORA}).status,'unavailable')
const nonuniform={...cycles(0),cycles:cycles(0).cycles.map((x,i)=>i===1?{...x,sunset:'3/5'}:x)}
eq(run('hora_lord',{day:'1/2'},{dipakaVara:nonuniform,horaPolicy:T.HORA}).reason,'fixed_24_hora_requires_unit_shifted_day')
category='pancaka'
const labels=['none','mrtyu','vahni','none','raja','none','chora','none','roga']
const activityMap={marriage:1,house_building:2,service:4,travel:6,vow:8}
const pc=(t,l,basis='amanta')=>({policy:T.PANCAKA,month_basis:basis,frame,completed_tithis:t,lagna_ordinal:l,tithi_source:'synthetic lunar month count',lagna_source:'synthetic ascendant'})
for(let t=0;t<30;t++)for(let l=1;l<=12;l++){
 const p=pc(t,l),c={phase:{elongation_deg:String(t*12+1)}},n=(t+l)%9
 const r=run('pancaka_category',c,{dipakaPancaka:p})
 eq(r.value,labels[n]);eq(r.remainder,n)
 for(const [id,x] of Object.entries(activityMap))eq(run('pancaka_activity_exclusion',{...c,activity:{id}},{dipakaPancaka:p}).raw_match,n===x)
}
for(let t=0;t<30;t++)eq(run('pancaka_category',{phase:{elongation_deg:String(t*12+1)}},{dipakaPancaka:pc((t+15)%30,1,'purnimanta')}).remainder,((t+15)%30+1)%9)
eq(run('pancaka_category',{},{}).status,'unavailable')
eq(run('pancaka_category',{}, {dipakaPancaka:{...pc(0,1),lagna_source:null}}).status,'unavailable')
eq(run('pancaka_activity_exclusion',{}, {dipakaPancaka:pc(0,1)}).status,'unavailable')
eq(run('pancaka_category',{phase:{elongation_deg:'12',elongation_error_deg:'1/3600'}},{dipakaPancaka:pc(1,1)}).status,'unavailable')
fail(()=>run('pancaka_category',{phase:{elongation_deg:'12'}},{dipakaPancaka:pc(0,1)}))
fail(()=>run('pancaka_category',{}, {dipakaPancaka:pc(30,1)}))
fail(()=>run('pancaka_category',{}, {dipakaPancaka:pc(0,0)}))
category='gandanta'
const before=[8,17,26],after=[0,9,18]
const transit=i=>({policy:T.GANDANTA,axis:'model_day',frame,convention:'equal_sidereal_27_no_abhijit_v1',source:'synthetic exact transit',eventsComplete:true,index:i,start:'0',end:'1'})
const tests=[['0',false,true],['1/30',false,false],['1/60',false,true],['1/2',false,false],['29/30',true,false],['1739/1800',false,false],['59/60',true,false],['1799/1800',true,false]]
for(let i=0;i<27;i++){
 for(const [day,b,a] of tests){
  const r=run('gandanta_nakshatra_active',{day,nakshatra:{index:i}},{dipakaGandanta:transit(i)})
  eq(r.status,'determined');eq(r.raw_match,b&&before.includes(i)||a&&after.includes(i))
  eq(r.side,before.includes(i)?'before_junction':after.includes(i)?'after_junction':'none')
 }
}
eq(run('gandanta_nakshatra_active',{day:'1',nakshatra:{index:8}},{dipakaGandanta:transit(8)}).status,'unavailable')
eq(run('gandanta_nakshatra_active',{day:'1/2',nakshatra:{index:8}},{dipakaGandanta:{...transit(8),end_error_days:'1/86400'}}).reason,'exact_star_event_times_required')
eq(run('gandanta_nakshatra_active',{day:'1/2',nakshatra:{index:8}},{dipakaGandanta:{...transit(8),eventsComplete:false}}).status,'unavailable')
eq(run('gandanta_nakshatra_active',{day:'1/2',nakshatra:{index:8,status:'underdetermined'}},{dipakaGandanta:transit(8)}).status,'unavailable')
fail(()=>run('gandanta_nakshatra_active',{day:'1/2',nakshatra:{index:7}},{dipakaGandanta:transit(8)}))
category='well_tree'
for(let i=0;i<27;i++){
 const c={longitudes:{moon:star(i)}}
 eq(run('well_digging_nakshatra_core_match',{...c,activity:{id:'well_digging'}}).raw_match,[3,7,11,12,16,20,22,23,25].includes(i))
 eq(run('tree_planting_nakshatra_match',{...c,activity:{id:'tree_planting'}}).raw_match,[0,3,4,7,11,12,13,15,16,18,20,23,25,26].includes(i))
}
for(let t=1;t<=30;t++)eq(run('well_digging_tithi_core_exclusion',{phase:{elongation_deg:String((t-1)*12+1)},activity:{id:'well_digging'}}).raw_match,[4,8,9,12,14].includes((t-1)%15+1))
for(let w=0;w<7;w++)eq(run('well_digging_weekday_match',{day:'1/2',activity:{id:'well_digging'}},{dipakaVara:cycles(w)}).raw_match,[1,3,4].includes(w))
category='quoted_tadaga'
const partition=['east','southeast','south','southwest','west','northwest','north','northeast'].flatMap(x=>[x,x]).concat(Array(5).fill('center'),Array(6).fill('water_channel'))
for(let s=0;s<27;s++)for(let m=0;m<27;m++){
 const r=run('quoted_tadaga_sector',{longitudes:{sun:star(s),moon:star(m)},activity:{id:'pond_rite'}})
 eq(r.value,partition[(m-s+27)%27]);eq(r.source_tier,'source_based_reconstruction')
}
category='integration'
const fields=['hora_lord','pancaka_category','pancaka_activity_exclusion','gandanta_nakshatra_active','well_digging_tithi_core_exclusion','well_digging_weekday_match','well_digging_nakshatra_core_match','tree_planting_nakshatra_match','quoted_tadaga_sector']
for(const k of fields){eq(D.fields().includes(k),false);eq(D.fields('all').includes(k),true)}
const sel=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':fields.slice(0,4)},ruleInputs:{'muhurta-dipaka':{dipakaVara:cycles(0),horaPolicy:T.HORA,dipakaPancaka:pc(0,1),dipakaGandanta:transit(0)}},ruleContext:{ruleIdentities:true,activity:{id:'marriage'}}})
const out=R.evaluateContext({day:'1/60',day_axis:'model_day',frame,nakshatra:{index:0},phase:{elongation_deg:'1'}},sel)
const rec=out.ruleIdentitiesByProvider['muhurta-dipaka'],rs=out.rulesByProvider['muhurta-dipaka'].results
eq(rec.hora_lord.value,rs.hora_lord.value);eq(rec.pancaka_category.value,'mrtyu');eq(rec.pancaka_activity_exclusion.value,true);eq(rec.gandanta_nakshatra_active.value,true)
eq(rec.hora_lord.dependencies,['dipaka_vara','dipaka_hora_slot']);eq(rec.pancaka_category.dependencies,['dipaka_pancaka_input'])
console.log('PASS '+count+' Dipaka temporal, pancaka and water/tree assertions '+JSON.stringify(counts))
