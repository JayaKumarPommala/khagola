'use strict'
const A=require('node:assert/strict'),F=require('../runtime/rational.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),O=require('../runtime/muhurta-operators.cjs')
const {Q,add,mul,str}=F,frame='conventional_equal_sidereal'
let count=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const mart='muhurta-martanda',dip='muhurta-dipaka',mala='muhurta-mala',pad='muhurta-padavi-purushottama',ms=M.create(mart),ds=M.create(dip),ml=M.create(mala),ps=M.create(pad)
const pos=(lon,error='0')=>({longitude_deg:String(lon),angular_error_deg:error,source:'synthetic position',frame})
const ctx=(lagna,moon=1,day='1/4')=>({frame,day,day_axis:'model_day',activity:{id:'marriage'},longitudes:{moon:String(moon)},planet_positions:{lagna:pos(lagna)},phase:{elongation_deg:'90'}})
const natal=(reference,index)=>({reference,index,frame,convention:'equal_sidereal_12_v1',source:'independent synthetic natal reference '+reference})
const opts=(n=0)=>({martandaNatalMarriage:{policy:'martanda_4_30_31_selected_signs',source:'selected source reading',birth_moon:natal('birth_moon',n),birth_lagna:natal('birth_lagna',(n+1)%12)}})
const run=(m,k,c,o={})=>m.evaluate(c,{fields:[k],...o}).results[k]
const lords=[2,5,3,1,0,3,5,2,4,6,6,4],matrix=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO']
cat='natal_eighth'
for(const ref of ['birth_moon','birth_lagna'])for(let n=0;n<12;n++)for(let s=0;s<12;s++){
 const c=ctx(30*s+1),o=opts();o.martandaNatalMarriage[ref]=natal(ref,n)
 const raw='marriage_'+ref+'_eighth_restriction',relief='marriage_'+ref+'_eighth_specific_relief',j='marriage_'+ref+'_eighth_parihara'
 const r=ms.evaluate(c,{fields:[raw,relief],...o}),e=(n+7)%12,a=lords[n],b=lords[e],target=s===e,waiver=target&&(a===b||matrix[a][b]==='F'&&matrix[b][a]==='F')
 eq(r.results[raw].status,'determined');eq(r.results[raw].raw_match,target);eq(r.results[relief].raw_match,waiver)
 eq(N.evaluate(N.select(mart,j),r).results[j].target_resolution.disposition,target?(waiver?'relieved_by_listed_exception':'not_relieved_by_listed_exception'):'target_absent')
}
const c=ctx(211),o=opts();delete o.martandaNatalMarriage.birth_lagna
eq(run(ms,'marriage_birth_lagna_eighth_restriction',c,o).status,'unavailable');eq(run(ms,'marriage_birth_moon_eighth_restriction',c,o).raw_match,true)
const bad=opts();bad.martandaNatalMarriage.birth_moon.reference='birth_lagna'
eq(run(ms,'marriage_birth_moon_eighth_restriction',c,bad).status,'unavailable')
const u=ctx(210);u.planet_positions.lagna=pos(210,'1/3600')
eq(run(ms,'marriage_birth_moon_eighth_restriction',u,opts()).status,'underdetermined')
eq(run(ms,'marriage_birth_moon_eighth_restriction',c).status,'unavailable')
cat='navamsa'
for(let cell=0;cell<108;cell++){
 const x=str(Q(10*cell+1,3)),s=Math.floor(cell/9),d=cell%12
 const z=ctx(x),r=ms.evaluate(z,{fields:['marriage_lagna_navamsa_praised_sign','marriage_final_navamsa_nonvargottama_exclusion'],...opts()}).results
 eq(r.marriage_lagna_navamsa_praised_sign.raw_match,[2,5,8,10].includes(d));eq(r.marriage_final_navamsa_nonvargottama_exclusion.raw_match,cell%9===8&&d!==s)
 eq(run(ds,'marriage_human_navamsa_support',z).raw_match,[2,5,6,8].includes(d))
 for(let m=0;m<12;m++)eq(run(ms,'marriage_movable_navamsa_moon_condition_exclusion',ctx(x,30*m+1),opts()).raw_match,s%3===0&&d%3===0&&[6,9].includes(m))
}
cat='dipaka_nodes'
for(const b of ['rahu','ketu'])for(let s=0;s<12;s++)for(let t=0;t<12;t++){
 const c=ctx(30*s+1);c.planet_positions[b]=pos(30*t+1)
 eq(run(ds,'marriage_'+b+'_seventh_exclusion',c,{housePolicy:O.HOUSE}).raw_match,(t-s+12)%12===6)
}
const n=ctx(1);n.planet_positions.rahu=pos(180,'1/3600')
eq(run(ds,'marriage_rahu_seventh_exclusion',n,{housePolicy:O.HOUSE}).status,'underdetermined')
eq(run(ds,'marriage_rahu_seventh_exclusion',n).status,'unavailable')
eq(run(ds,'marriage_ketu_seventh_exclusion',n,{housePolicy:O.HOUSE}).status,'unavailable')
eq(M.manifest(dip).outputs.marriage_rahu_seventh_exclusion.dependencies.includes('dipakaNodePosition'),true)
cat='mala_tables'
const tithis={samvarta_weekday_tithi:[[7],[],[],[1],[],[],[]],dagdha_weekday_tithi:[12,11,5,3,6,8,9].map(x=>[x]),visha_weekday_tithi:[4,6,7,2,8,9,7].map(x=>[x]),vahnijihva_weekday_tithi:[12,6,7,8,9,10,11].map(x=>[x]),janma_weekday_tithi:[7,14,10,12,11,9,8].map(x=>[x]),siddha_weekday_tithi:[[],[],[3,8,13],[2,7,12],[5,10,15],[1,6,11],[4,9,14]]}
const stars={dagdha_weekday_star:[1,13,20,22,11,17,26],mrtyu_weekday_star:[16,20,23,0,4,8,12],yamaghanta_weekday_star:[9,15,5,18,2,3,12]}
const sunrise=w=>({axis:'model_day',start:'0',end:'1',weekday:w,source:'synthetic sunrise'})
for(let w=0;w<7;w++){
 for(let t=1;t<=30;t++){const c=ctx(1);c.phase={elongation_deg:String(12*(t-1)+1)}
 const r=ml.evaluate(c,{fields:Object.keys(tithis),sunrise:sunrise(w)}).results
 for(const [k,v] of Object.entries(tithis))eq(r[k].raw_match,v[w].includes((t-1)%15+1))}
 for(let s=0;s<27;s++){const c=ctx(1,str(Q(40*s+1,3))),r=ml.evaluate(c,{fields:Object.keys(stars),sunrise:sunrise(w)}).results
 for(const [k,v] of Object.entries(stars))eq(r[k].raw_match,v[w]===s)}
}
cat='source_time'
const policy='explicit_exact_physical_cycle_sunrise_sunday_zero'
const cycle=(sunset='1/2')=>({policy,axis:'model_day',start:'0',sunset,end:'1',eventsComplete:true,start_error_days:'0',sunset_error_days:'0',end_error_days:'0',source:'synthetic exact cycle'})
const fields={yamaghanta_day_core:['day',15,[10,8,6,4,2,14,12]],kulika_day_core:['day',15,[14,12,10,8,6,4,2]],kulika_night_core:['night',15,[13,11,9,7,5,3,1]],ardhayama_day_core:['day',8,[4,7,2,5,8,3,6]]}
for(let w=0;w<7;w++)for(const [k,[part,n,table]] of Object.entries(fields))for(const side of ['day','night'])for(let i=0;i<n;i++){
 const t=str(add(side==='day'?Q(0):Q(1,2),Q(2*i+1,4*n))),r=run(ml,k,ctx(1,1,t),{sunrise:sunrise(w),malaPhysicalCycle:cycle()})
 eq(r.status,'determined');eq(r.raw_match,side===part&&i+1===table[w]);eq(r.ordinal,i+1)
}
const pkey='gulika_rise_times_1952',table=[26,22,18,14,10,6,2]
for(let w=0;w<7;w++)for(const [a,b] of [[1,2],[1,3],[2,3]]){
 const r=run(ps,pkey,ctx(1),{sunrise:sunrise(w),padaviGulika:cycle(str(Q(a,b)))})
 eq(r.status,'determined');eq(r.value,{day:str(Q(a*table[w],b*30)),night:str(add(Q(a,b),Q((b-a)*table[(w+4)%7],b*30)))})
 eq(r.raw_match,undefined)
}
const pctx=ctx(1)
eq(run(ps,pkey,pctx).status,'unavailable')
eq(run(ps,pkey,pctx,{sunrise:sunrise(0),padaviGulika:{...cycle(),sunset_error_days:'1/3600'}}).status,'unavailable')
fail(()=>run(ps,pkey,pctx,{sunrise:sunrise(0),padaviGulika:{...cycle(),sunset_error_days:'-1'}}))
eq(run(ps,pkey,pctx,{sunrise:{...sunrise(0),end:'2'},padaviGulika:cycle()}).status,'unavailable')
eq(run(ml,'kulika_night_core',ctx(1,1,'1/2'),{sunrise:sunrise(6),malaPhysicalCycle:cycle()}).raw_match,true)
eq(run(ml,'kulika_night_core',ctx(1,1,'1'),{sunrise:sunrise(6),malaPhysicalCycle:cycle()}).status,'unavailable')
cat='plans'
for(const [id,keys] of [[mart,['marriage_birth_lagna_eighth_restriction','marriage_birth_moon_eighth_specific_relief']],[dip,['marriage_human_navamsa_support','marriage_rahu_seventh_exclusion']],[mala,[...Object.keys(tithis),...Object.keys(stars),...Object.keys(fields)]]]){
 const p=N.planActivity(id,{id:'marriage'});for(const k of keys)eq(p.fields.includes(k),true)
}
const p=N.planActivity(mart,{id:'marriage'},{marriage_natal_eighth_view:'selected'})
eq(p.named.ids.includes('marriage_birth_lagna_eighth_parihara'),true)
eq(p.named.ids.includes('marriage_birth_moon_eighth_parihara'),true)
console.log('PASS '+count+' consolidated source batch assertions '+JSON.stringify(counts))
