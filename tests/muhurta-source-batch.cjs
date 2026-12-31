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

{
const MC=require('../runtime/muhurta-modules/martanda-marriage32.cjs'),MG=require('../runtime/muhurta-modules/martanda-graha.cjs'),R=require('../runtime/rules.cjs')
const natalSign=index=>({index,frame,convention:'equal_sidereal_12_v1',source:'independent synthetic natal sign'})
const names=O.MONTH_NAMES,month=(i,basis='amanta')=>({name:names[i],basis,source:'synthetic supplied lunar month'})
const set=(c,b,x,err='0')=>{if(b==='sun'||b==='moon'){c.longitudes[b]=String(x);(c.angular_error_deg??={})[b]=err}else c.planet_positions[b]=pos(x,err)}
const starDeg=i=>str(Q(i*40+1,3))
cat='mala_full_ghata'
const gc=[0,5,10,4,9,2,8,1,11,4,8,10],gv=[0,6,1,3,6,6,4,5,5,2,4,5],gn=[9,12,14,16,18,21,23,26,1,3,5,8]
for(let n=0;n<12;n++){
 for(let s=0;s<12;s++)eq(run(ml,'ghata_candra',ctx(1,30*s+1),{janmaRashi:natalSign(n)}).raw_match,s===gc[n])
 for(let w=0;w<7;w++)eq(run(ml,'ghata_vara',ctx(1),{janmaRashi:natalSign(n),sunrise:sunrise(w)}).raw_match,w===gv[n])
 for(let k=0;k<27;k++)eq(run(ml,'ghata_nakshatra',ctx(1,starDeg(k)),{janmaRashi:natalSign(n)}).raw_match,k===gn[n])
}
eq(run(ml,'ghata_candra',ctx(1,151),{janmaRashi:natalSign(1)}).raw_match,true)
eq(run(ds,'ghata_candra',ctx(1,151),{janmaRashi:natalSign(1)}).raw_match,false)
eq(run(ml,'ghata_nakshatra',ctx(1,starDeg(23)),{janmaRashi:natalSign(6)}).raw_match,true)
eq(run(ds,'ghata_nakshatra',ctx(1,starDeg(23)),{janmaRashi:natalSign(6)}).raw_match,false)
eq(run(ml,'ghata_candra',ctx(1)).status,'unavailable')
eq(run(ml,'ghata_vara',ctx(1),{janmaRashi:natalSign(0)}).status,'unavailable')
const gu=ctx(1,150);gu.angular_error_deg={moon:'1/3600'}
eq(run(ml,'ghata_candra',gu,{janmaRashi:natalSign(1)}).status,'underdetermined')
cat='mala_shunya'
const sr=['kumbha','mina','vrshabha','mithuna','mesha','kanya','vrshchika','tula','dhanu','karka','makara','simha']
const st=[[[8,9],[8,9]],[[12],[12]],[[13],[14]],[[7],[6]],[[2,3],[2,3]],[[1,2],[1,2]],[[10,11],[10,11]],[[14],[5]],[[7,8],[7,8]],[[4,5],[4,5]],[[6],[5]],[[3],[4]]]
const sn=[[3,0],[14,13],[20,7],[10,22],[21,20],[23,26],[24],[2,9],[13,15],[12,5,0],[18,21],[17,1]]
for(let m=0;m<12;m++)for(const basis of ['amanta','purnimanta']){
 const o={lunarMonth:month(m,basis)}
 eq(run(ml,'shunya_month_rashi',ctx(1),o).value,sr[m])
 for(let t=0;t<30;t++){
  const z=ctx(1);z.phase={elongation_deg:String(12*t+1)}
  eq(run(ml,'shunya_month_tithi_exclusion',z,o).raw_match,st[m][Math.floor(t/15)].includes(t%15+1))
 }
 for(let k=0;k<27;k++)eq(run(ml,'shunya_month_nakshatra_exclusion',ctx(1,starDeg(k)),o).raw_match,sn[m].includes(k))
}
const sl={1:[6,9],3:[9,4],5:[2,5],7:[8,3],9:[4,3],11:[8,11],13:[1,11]}
for(let t=0;t<30;t++)for(let s=0;s<12;s++){
 const c=ctx(30*s+1);c.phase={elongation_deg:String(12*t+1)}
 eq(run(ml,'shunya_tithi_lagna_exclusion',c).raw_match,(sl[t%15+1]??[]).includes(s))
}
eq(run(ml,'shunya_month_tithi_exclusion',ctx(1)).status,'unavailable')
const mt=ctx(1);mt.phase={elongation_deg:'96',elongation_error_deg:'1/3600'}
eq(run(ml,'shunya_month_tithi_exclusion',mt,{lunarMonth:month(0)}).raw_match,true)
mt.phase={elongation_deg:'108',elongation_error_deg:'1/3600'}
eq(run(ml,'shunya_month_tithi_exclusion',mt,{lunarMonth:month(0)}).status,'underdetermined')
eq(run(ml,'shunya_month_rashi',ctx(1),{lunarMonth:{...month(0),basis:'solar'}}).status,'unavailable')
const lu=ctx(180);lu.planet_positions.lagna=pos(180,'1/3600');lu.phase={elongation_deg:'1'}
eq(run(ml,'shunya_tithi_lagna_exclusion',lu).status,'underdetermined')
cat='mala_activity_pairs'
const map={travel:[6,3],marriage:[4,7],house_entry:[2,0]}
for(const act of [...Object.keys(map),'naming'])for(let w=0;w<7;w++)for(let k=0;k<27;k++){
 const c=ctx(1,starDeg(k));c.activity={id:act}
 eq(run(ml,'activity_weekday_star_exclusion',c,{sunrise:sunrise(w)}).raw_match,!!map[act]&&map[act][0]===w&&map[act][1]===k)
}
const missingAct=ctx(1);delete missingAct.activity
eq(run(ml,'activity_weekday_star_exclusion',missingAct).status,'unavailable')
eq(run(ml,'activity_weekday_star_exclusion',ctx(1,starDeg(7))).status,'unavailable')
cat='dark_terminal'
for(let t=0;t<30;t++){
 const c=ctx(1);c.phase={elongation_deg:String(12*t+1)}
 eq(run(ms,'dark_terminal_tithi_exclusion',c).raw_match,[0,27,28,29].includes(t))
}
const dark=ctx(1);dark.phase={elongation_deg:'324',elongation_error_deg:'1/3600'}
eq(run(ms,'dark_terminal_tithi_exclusion',dark).status,'underdetermined')
dark.phase={elongation_deg:'0',elongation_error_deg:'1/3600'}
eq(run(ms,'dark_terminal_tithi_exclusion',dark).raw_match,true)
eq(run(ms,'dark_terminal_civil_day_exclusion',dark).reason,'edition_collation_pending')
cat='dipaka_rite_placements'
const dt={sun:[1,8],mars:[1,8],saturn:[1,8],mercury:[8],jupiter:[8],rahu:[1,8]}
for(const [body,targets] of Object.entries(dt))for(let s=0;s<12;s++)for(let h=1;h<=12;h++){
 const c=ctx(s*30+1);c.activity={id:'upanayana'};set(c,body,30*((s+h-1)%12)+1)
 eq(run(ds,'upanayana_'+body+'_house_exclusion',c,{housePolicy:O.HOUSE}).raw_match,targets.includes(h))
}
for(let s=0;s<12;s++){
 const c=ctx(1);c.activity={id:'annaprashana'};set(c,'sun',30*s+1);set(c,'jupiter',30*s+1)
 eq(run(ds,'annaprashana_solar_dhanu_mina_exclusion',c).raw_match,[8,11].includes(s))
 eq(run(ds,'annaprashana_jupiter_leo_exclusion',c).raw_match,s===4)
}
const pu=ctx(1);pu.activity={id:'annaprashana'};set(pu,'jupiter',120,'1/3600')
eq(run(ds,'annaprashana_jupiter_leo_exclusion',pu).status,'underdetermined')
eq(run(ds,'annaprashana_jupiter_leo_exclusion',ctx(1)).status,'unavailable')
cat='martanda_shuddhi32'
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
const ordinary={3:'1/4',10:'1/4',5:'1/2',9:'1/2',4:'3/4',8:'3/4',7:'1'},special={mars:[4,8],jupiter:[5,9],saturn:[3,10]}
function sees(b,x,y,policy){const h=(y-x+12)%12+1,f=(special[b]??[]).includes(h)?'1':ordinary[h]??'0';return policy===MG.FULL?f==='1':f!=='0'}
const sopts=policy=>({martandaMarriage32:{policy:MC.POLICY,aspect_policy:policy,source:'synthetic selected source'}})
const refs=[['udaya',0],['asta',6]]
for(const [ref,offset] of refs)for(let cell=0;cell<108;cell++)for(const policy of [MG.FULL,MG.NONZERO]){
 const s=(Math.floor(cell/9)+offset)%12,n=(cell%12+offset)%12,A=bodies[lords[s]],D=bodies[lords[n]]
 for(const pair of [[s,n],[n,s],[(s+2)%12,(n+4)%12]]){
  const c=ctx(str(Q(10*cell+1,3))),x=pair[0],y=A===D?pair[0]:pair[1]
  set(c,A,30*x+1);set(c,D,30*y+1)
  const expected=(x===s||sees(A,x,s,policy))&&(y===n||sees(D,y,n,policy))||x===n&&y===s||sees(A,x,n,policy)&&sees(D,y,s,policy)
  const r=run(ms,'marriage_'+ref+'_shuddhi_support',c,sopts(policy))
  eq(r.status,'determined');eq(r.raw_match,expected)
  eq(r.branches[0].sign_lord_position,x);eq(r.branches[0].navamsa_lord_position,y)
 }
}
const su=ctx(1);set(su,'mars',1);eq(run(ms,'marriage_udaya_shuddhi_support',su,sopts(MG.FULL)).raw_match,true)
eq(run(ms,'marriage_udaya_shuddhi_support',ctx(1),sopts(MG.FULL)).status,'unavailable')
eq(run(ms,'marriage_udaya_shuddhi_support',su).status,'unavailable')
const support=ms.evaluate(su,{fields:['marriage_udaya_shuddhi_support'],...sopts(MG.FULL)})
const sj=N.evaluate(N.select(mart,'marriage_udaya_shuddhi_view'),support).results.marriage_udaya_shuddhi_view
eq(sj.value,'selected_support_established');eq(sj.traditional_phala[0].value,'udaya_shuddhi_favorable_indication')
cat='martanda_geometric_hora'
const order=['sun','venus','mercury','moon','saturn','jupiter','mars'],week=['sun','moon','mars','mercury','jupiter','venus','saturn']
const ho=w=>({sunrise:sunrise(w),martandaGeometricHora:{policy:MC.HORA,source:'synthetic selected geometric Hora'}})
for(let w=0;w<7;w++)for(let ss=0;ss<12;ss++)for(let h=0;h<24;h++){
 const c=ctx((ss*30+15*h)%360);set(c,'sun',ss*30)
 const r=run(ms,'marriage_geometric_hora_lord',c,ho(w))
 eq(r.status,'determined');eq(r.value,order[(order.indexOf(week[w])+h)%7]);eq(r.hora_ordinals,[h+1])
}
const hw=ctx(0);set(hw,'sun',0);hw.planet_positions.lagna=pos(0,'1/3600')
eq(run(ms,'marriage_geometric_hora_lord',hw,ho(0)).status,'underdetermined')
eq(run(ms,'marriage_geometric_hora_lord',hw,ho(0)).hora_ordinals,[1,24])
eq(run(ms,'marriage_geometric_hora_lord',ctx(1),ho(0)).status,'unavailable')
cat='second_batch_integration'
const plan=N.planActivity(mart,{id:'marriage'},{marriage_shuddhi32_view:'selected'})
for(const k of ['marriage_udaya_shuddhi_view','marriage_asta_shuddhi_view'])eq(plan.named.ids.includes(k),true)
eq(plan.plan.roles.classification.includes('marriage_geometric_hora_lord'),true)
eq(N.planActivity(dip,{id:'upanayana'}).fields.includes('upanayana_rahu_house_exclusion'),true)
eq(N.planActivity(mala,{id:'travel'}).fields.includes('shunya_month_nakshatra_exclusion'),true)
const lc=ctx(180);lc.phase={elongation_deg:'1'};const rr=ml.evaluate(lc,{fields:['shunya_tithi_lagna_exclusion']})
const identity=require('../runtime/rule-identities.cjs').records(lc,{},rr,{context_key:'synthetic',input_key:'synthetic'})
eq(identity.shunya_tithi_lagna_exclusion.value,true);eq(identity.shunya_tithi_lagna_exclusion.inputs_complete,true)
}


{
const T=require('../runtime/muhurta-modules/mala-temporal.cjs'),D=require('../runtime/muhurta-modules/travel-direction.cjs'),DV=require('../runtime/dipaka-vara.cjs')
const {sub,div,cmp}=F
const star=i=>str(Q(40*i+1,3))
const phase=(c,h)=>{c.phase={elongation_deg:String(h*6+1)};return c}
const month=(name,basis='amanta')=>({name,basis,source:'synthetic month'})
const transit=(policy,index,start='0',end='1')=>({policy,index,frame,axis:'model_day',start,end,start_error_days:'0',end_error_days:'0',eventsComplete:true,source:'synthetic exact transit'})
const judge=(name,results,inputs={})=>N.evaluate(N.select(mala,name,inputs),{provider:mala,results}).results[name]
cat='third_mala_yoga'
const hal=[[4,12],[5,4],[6,0],[7,16],[8,7],[9,26],[10,3]]
const ts={1:20,2:16,3:11,5:9,6:3,7:12,8:24,9:2,11:3,12:8,13:13}
for(let w=0;w<7;w++)for(let t=0;t<30;t++)for(let k=0;k<27;k++){
 const c=phase(ctx(1,star(k)),2*t)
 const r=ml.evaluate(c,{fields:['halahala_weekday_tithi_star','tithi_star_exclusion'],sunrise:sunrise(w)}).results
 eq(r.halahala_weekday_tithi_star.raw_match,t%15===hal[w][0]&&k===hal[w][1])
 eq(r.tithi_star_exclusion.raw_match,ts[t%15+1]===k)
}
eq(run(ml,'halahala_weekday_tithi_star',ctx(1)).status,'unavailable')
const nadi={1:'janma',10:'karma',16:'sanghatika',18:'samudaya',23:'vinashaka',25:'manasa'}
for(let n=0;n<27;n++)for(let k=0;k<27;k++){
 const r=run(ml,'natal_nadi_star_label',ctx(1,star(k)),{natalNakshatra:{index:n,frame,source:'synthetic natal'}})
 eq(r.value,nadi[(k-n+27)%27+1]??'unlisted')
}
cat='third_mala_randhra'
const thresholds={4:8,6:9,8:14,9:25,12:10,14:9}
for(let t=0;t<30;t++){
 const k=thresholds[t%15+1]??0
 for(const at of [Q(0),Q(k,60),Q(59,60)]){
  const c=phase(ctx(1,1,str(at)),2*t),o={malaTithiInterval:transit(T.FIXED,t)}
  const r=ml.evaluate(c,{fields:['paksha_randhra_exclusion','paksha_randhra_elapsed_relief'],...o}).results
  const expected=k>0&&cmp(at,Q(k,60))>=0
  eq(r.paksha_randhra_exclusion.raw_match,k>0);eq(r.paksha_randhra_elapsed_relief.raw_match,expected)
  eq(judge('randhra_elapsed_view',r).target_resolution.disposition,!k?'target_absent':expected?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 }
 if(k){const c=phase(ctx(1,1,str(sub(Q(k,60),Q(1,86400)))),2*t);eq(run(ml,'paksha_randhra_elapsed_relief',c,{malaTithiInterval:transit(T.FIXED,t)}).raw_match,false)}
}
const rc=phase(ctx(1),6)
eq(run(ml,'paksha_randhra_elapsed_relief',rc).status,'unavailable')
eq(run(ml,'paksha_randhra_elapsed_relief',rc,{malaTithiInterval:{...transit(T.FIXED,3),start_error_days:'1/86400'}}).status,'unavailable')
fail(()=>run(ml,'paksha_randhra_elapsed_relief',rc,{malaTithiInterval:{...transit(T.FIXED,3),start_error_days:'-1'}}))
cat='third_mala_bhadra'
const vis=[7,14,21,28,35,42,49,56],realm=['heaven','heaven','heaven','human','human','underworld','underworld','heaven','underworld','underworld','human','human']
for(let h=0;h<60;h++)for(let m=0;m<12;m++){
 const c=phase(ctx(1,30*m+1),h),active=vis.includes(h)
 const r=ml.evaluate(c,{fields:['bhadra_vishti_restriction','bhadra_realm','bhadra_nonhuman_realm_relief']}).results
 eq(r.bhadra_vishti_restriction.raw_match,active)
 eq(r.bhadra_realm.value,active?realm[m]:'absent')
 eq(r.bhadra_nonhuman_realm_relief.raw_match,active&&realm[m]!=='human')
 eq(judge('bhadra_realm_view',r).target_resolution.disposition,!active?'target_absent':realm[m]==='human'?'not_relieved_by_listed_exception':'relieved_by_listed_exception')
}
for(let h=0;h<60;h++)for(const time of ['0','1/8','1/4','3/8','1/2','3/4']){
 const c=phase(ctx(1,1,time),h),o={sunrise:sunrise(0),malaPhysicalCycle:cycle()}
 const r=ml.evaluate(c,{fields:['bhadra_vishti_restriction','bhadra_day_night_relief','bhadra_after_midday_relief'],...o}).results
 const active=vis.includes(h),day=cmp(F.parse(time),Q(1,2))<0
 const p=active&&(h%2===0?!day:day),m=active&&h%2===0&&day&&cmp(F.parse(time),Q(1,4))>=0
 eq(r.bhadra_day_night_relief.raw_match,p);eq(r.bhadra_after_midday_relief.raw_match,m)
 eq(judge('bhadra_day_night_view',r).target_resolution.disposition,!active?'target_absent':p?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
 eq(judge('bhadra_midday_view',r).target_resolution.disposition,!active?'target_absent':m?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
}
const bc=phase(ctx(1,120),7);bc.angular_error_deg={moon:'1/3600'}
eq(run(ml,'bhadra_nonhuman_realm_relief',bc).raw_match,false)
bc.longitudes.moon='90'
eq(run(ml,'bhadra_nonhuman_realm_relief',bc).status,'underdetermined')
eq(run(ml,'bhadra_day_night_relief',bc).status,'unavailable')
eq(run(ml,'bhadra_after_midday_relief',bc).raw_match,false)
cat='third_mala_face_tail'
const face=[1,2,3,4,4,3,2,1],tail=[4,1,2,3,3,2,1,4],epsilon=Q(1,86400)
for(let i=0;i<8;i++)for(const span of [Q(1,2),Q(2,3),Q(1)]){
 const h=vis[i],q=div(span,Q(4)),fa=mul(q,Q(face[i]-1)),fb=add(fa,mul(span,Q(5,30))),tb=mul(q,Q(tail[i])),ta=sub(tb,mul(span,Q(3,30)))
 for(const [key,a,b] of [['bhadra_face_exclusion',fa,fb],['bhadra_tail_relief',ta,tb]])for(const t of [sub(a,epsilon),a,add(a,epsilon),sub(b,epsilon),b,add(b,epsilon)]){
  if(cmp(t,Q(0))<0||cmp(t,span)>=0)continue
  const c=phase(ctx(1,1,str(t)),h),o={malaBhadraInterval:transit(T.SEGMENT,h,'0',str(span))}
  const r=run(ml,key,c,o)
  eq(r.status,'determined');eq(r.raw_match,cmp(t,a)>=0&&cmp(t,b)<0);eq(r.start,str(a));eq(r.end,str(b))
 }
}
eq(run(ml,'bhadra_face_exclusion',phase(ctx(1),7)).status,'unavailable')
eq(run(ml,'bhadra_tail_relief',phase(ctx(1),0)).raw_match,false)
cat='third_mala_visha'
const ks=[50,24,30,40,14,21,30,20,32,30,20,18,21,20,14,14,10,14,56,24,20,10,10,18,16,24,30]
for(let n=0;n<27;n++)for(const span of [Q(1),Q(21,20),Q(3,4)]){
 const a=mul(span,Q(ks[n],60)),b=add(a,mul(span,Q(4,60)))
 for(const t of [sub(a,epsilon),a,add(a,epsilon),sub(b,epsilon),b]){
  if(cmp(t,span)>=0)continue
  const c=ctx(1,star(n),str(t)),o={malaNakshatraInterval:transit('mala_2_60_62_scaled_nakshatra_transit',n,'0',str(span))}
  const r=run(ml,'nakshatra_visha_interval',c,o)
  eq(r.status,'determined');eq(r.raw_match,cmp(t,a)>=0&&cmp(t,b)<0);eq(r.start,str(a));eq(r.end,str(b))
 }
}
eq(run(ml,'nakshatra_visha_interval',ctx(1)).status,'unavailable')
cat='third_mala_region'
for(const [name,target] of [['shunya_month_tithi_region_view','shunya_month_tithi_exclusion'],['shunya_tithi_lagna_region_view','shunya_tithi_lagna_exclusion']])for(const raw of [true,false])for(const region of ['madhyadesha','outside_madhyadesha']){
 const r=judge(name,{[target]:{status:'determined',raw_match:raw}},{shunya_region:region,shunya_region_source:'synthetic selected historical region'})
 eq(r.target_resolution.disposition,!raw?'target_absent':region==='outside_madhyadesha'?'not_applicable_under_selected_region':'not_relieved_by_listed_exception')
}
fail(()=>N.select(mala,'shunya_month_tithi_region_view',{shunya_region:'outside_madhyadesha'}))
fail(()=>N.select(mala,'shunya_month_tithi_region_view',{shunya_region:'other',shunya_region_source:'synthetic'}))
eq(judge('shunya_month_tithi_region_view',{shunya_month_tithi_exclusion:{status:'determined',raw_match:true}}).status,'unavailable')
cat='third_martanda_travel'
const set=(c,b,x,err='0')=>{if(b==='sun'||b==='moon'){c.longitudes[b]=String(x);(c.angular_error_deg??={})[b]=err}else c.planet_positions[b]=pos(x,err)}
const tc=s=>{const c=ctx(30*s+1);c.activity={id:'travel'};return c}
const dirs=['east','southeast','south','southwest','west','northwest','north','northeast'],agents=['sun','venus','mars','rahu','saturn','moon','mercury','jupiter'],targets=[[1],[11,12],[10],[8,9],[7],[5,6],[4],[2,3]]
for(let d=0;d<8;d++)for(let s=0;s<12;s++)for(let h=1;h<=12;h++){
 const c=tc(s);set(c,agents[d],30*((s+h-1)%12)+1)
 const o={housePolicy:O.HOUSE,martandaTravelDirection:{policy:D.MART,direction:dirs[d],source:'synthetic direction'}}
 const r=ms.evaluate(c,{fields:['travel_direction_lalatagata_exclusion','travel_direction_lord_kendra_support'],...o}).results
 eq(r.travel_direction_lalatagata_exclusion.raw_match,targets[d].includes(h))
 eq(r.travel_direction_lord_kendra_support.raw_match,[1,4,7,10].includes(h)&&!targets[d].includes(h))
}
for(let n=0;n<12;n++)for(let s=0;s<12;s++){
 const c=tc(s),o={housePolicy:O.HOUSE,janmaRashi:{index:n,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal'}}
 eq(run(ms,'travel_lagna_natal_nonupachaya_exclusion',c,o).raw_match,![3,6,10,11].includes((s-n+12)%12+1))
 eq(run(ms,'travel_lagna_aquarius_exclusion',c).raw_match,s===10)
 eq(run(ms,'travel_lagna_prishthodaya_exclusion',c).raw_match,[0,1,3,8,9].includes(s))
}
eq(run(ms,'travel_direction_lalatagata_exclusion',tc(0)).status,'unavailable')
cat='third_dipaka_travel'
const cardinal=['east','south','west','north'],weekdays=[[6,1],[4],[5,0],[3,2]],stars=[[17,18],[21,22,23,24,25,26],[7,3],[11,12]]
const geom=w=>({policy:DV.POLICY,intervalPolicy:DV.INTERVAL_POLICY,axis:'model_day',source:'synthetic exact cycles',cycles:[-2,-1,0,1].map(i=>({sunrise:String(i),sunset:str(add(Q(i),Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
for(let d=0;d<4;d++){
 const policy={policy:D.DIP,direction:cardinal[d],source:'synthetic selected direction'}
 for(let w=0;w<7;w++)eq(run(ds,'travel_direction_weekday_exclusion',tc(0),{dipakaTravelDirection:policy,dipakaVara:geom(w)}).raw_match,weekdays[d].includes(w))
 for(let k=0;k<27;k++){const c=tc(0);c.longitudes.moon=star(k)
  eq(run(ds,'travel_direction_star_exclusion',c,{dipakaTravelDirection:policy}).raw_match,stars[d].includes(k))
  eq(run(ds,'travel_nakshatra_core_match',c).raw_match,[0,4,6,7,12,16,21,22,26].includes(k))
 }
}
for(let t=0;t<30;t++)eq(run(ds,'travel_rikta_exclusion',phase(tc(0),2*t)).raw_match,[3,8,13].includes(t%15))
eq(run(ds,'travel_direction_weekday_exclusion',tc(0),{dipakaTravelDirection:{policy:D.DIP,direction:'east',source:'synthetic'}}).status,'unavailable')
cat='third_integration'
const mp=N.planActivity(mala,{id:'travel'},{mala_bhadra_realm_view:'selected',shunya_region:'outside_madhyadesha',shunya_region_source:'synthetic'})
eq(mp.named.ids.includes('bhadra_realm_view'),true);eq(mp.named.ids.includes('shunya_month_tithi_region_view'),true)
const r={provider:mala,results:{bhadra_vishti_restriction:{status:'determined',raw_match:true},bhadra_nonhuman_realm_relief:{status:'determined',raw_match:true},shunya_month_tithi_exclusion:{status:'determined',raw_match:true},shunya_tithi_lagna_exclusion:{status:'determined',raw_match:false},ghata_tithi:{status:'determined',raw_match:true}}}
const summary=N.evaluateActivity(mp,r).activity_assessment.resolution_summary
eq(summary.resolved_under_selected_opinions.includes('bhadra_vishti_restriction'),true)
eq(summary.resolved_under_selected_opinions.includes('shunya_month_tithi_exclusion'),true)
eq(summary.remaining_listed_restrictions.includes('ghata_tithi'),true)
eq(summary.full_activity_suitability,'not_evaluated')
eq(N.planActivity(dip,{id:'travel'}).fields.includes('tara_raw_exclusion'),true)
eq(N.planActivity(mart,{id:'travel'}).fields.includes('travel_direction_lalatagata_exclusion'),true)
}


{
const star=i=>str(Q(40*i+1,3)),groups={fixed:[3,11,20,25],moving:[6,14,21,22,23],fierce:[1,9,10,19,24],mixed:[2,15],quick:[0,7,12],soft:[4,13,16,26],sharp:[5,8,17,18]}
cat='mala_activity_nature'
for(let i=0;i<27;i++){
 const c=ctx(1,star(i)),nature=Object.keys(groups).find(k=>groups[k].includes(i))
 eq(run(ml,'nakshatra_nature',c).value,nature)
 for(const n of Object.keys(groups)){c.activity={id:'clothing',nature:n};eq(run(ml,'activity_nakshatra_match',c).raw_match,n===nature)}
}
for(let w=0;w<7;w++)eq(run(ml,'weekday_nature',ctx(1),{sunrise:sunrise(w)}).value,Object.keys(groups)[w])
eq(run(ml,'activity_nakshatra_match',ctx(1)).status,'unavailable')
cat='mala_activity_chapter3'
const excluded=[1,2,3,9,11,15,16,17,20,25,26],fixed=[3,11,20,25]
const stars={
 clothing:{clothing_nakshatra_match:[0,3,6,7,11,12,13,14,15,16,20,22,25,26]},
 vidyarambha:{vidyarambha_nakshatra_exclusion:excluded,vidyarambha_nakshatra_match:Array.from({length:27},(_,i)=>i).filter(i=>!excluded.includes(i)),vidyarambha_alternate_star_relief:[...fixed,16,26]},
 jewellery_making:{jewellery_making_nakshatra_match:[...groups.moving,...groups.quick,...groups.fixed]},
 boat_building:{boat_building_nakshatra_match:Array.from({length:27},(_,i)=>i).filter(i=>![9,1,2,3,17,8,5,15].includes(i))}
}
const weekdays={clothing:{clothing_weekday_exclusion:[1,2,6]},vidyarambha:{vidyarambha_weekday_exclusion:[0,1,2,6],vidyarambha_alternate_sunday_relief:[0]},jewellery_making:{jewellery_making_weekday_exclusion:[0,2,6]},boat_building:{boat_building_weekday_match:[0,4,5]}}
for(const act of Object.keys(stars)){
 const plan=N.planActivity(mala,{id:act})
 eq(plan.fields.includes('bhadra_vishti_restriction'),true);eq(plan.fields.includes('nakshatra_nature'),true)
 eq(new Set(plan.fields).size,plan.fields.length)
 for(let k=0;k<27;k++){const c=ctx(1,star(k));c.activity={id:act};for(const [key,list] of Object.entries(stars[act]))eq(run(ml,key,c).raw_match,list.includes(k))}
 for(let w=0;w<7;w++){const c=ctx(1);c.activity={id:act};for(const [key,list] of Object.entries(weekdays[act]))eq(run(ml,key,c,{sunrise:sunrise(w)}).raw_match,list.includes(w))}
}
for(let t=0;t<30;t++){
 const c=ctx(1);c.activity={id:'clothing'};c.phase={elongation_deg:String(12*t+1)}
 eq(run(ml,'clothing_rikta_exclusion',c).raw_match,t%5===3)
 c.activity={id:'vidyarambha'};eq(run(ml,'vidyarambha_tithi_match',c).raw_match,[1,2,4,5,9,10,11].includes(t%15))
}
eq(run(ml,'clothing_nakshatra_match',ctx(1)).status,'unavailable')
eq(N.planActivity(mala,{id:'boat_travel'}).fields.includes('boat_building_nakshatra_match'),false)
eq(N.planActivity(mala,{id:'marriage'}).fields.includes('vidyarambha_tithi_match'),false)
cat='mala_activity_alternate_views'
for(const [key,target,waiver] of [['vidyarambha_alternate_star_view','vidyarambha_nakshatra_exclusion','vidyarambha_alternate_star_relief'],['vidyarambha_alternate_sunday_view','vidyarambha_weekday_exclusion','vidyarambha_alternate_sunday_relief'],['jewellery_tripushkara_weekday_view','jewellery_making_weekday_exclusion','tripushkara_match']])for(const a of [true,false])for(const b of [true,false]){
 const r=N.evaluate(N.select(mala,key),{provider:mala,results:{[target]:{status:'determined',raw_match:a},[waiver]:{status:'determined',raw_match:b}}}).results[key]
 eq(r.target_resolution.disposition,!a?'target_absent':b?'relieved_by_listed_exception':'not_relieved_by_listed_exception')
}
const plan=N.planActivity(mala,{id:'vidyarambha'},{mala_study_star_view:'selected',mala_study_sunday_view:'selected'})
eq(plan.named.ids.includes('vidyarambha_alternate_star_view'),true);eq(plan.named.ids.includes('vidyarambha_alternate_sunday_view'),true)
const c=ctx(1,star(16));c.activity={id:'vidyarambha'}
const r=ml.evaluate(c,{fields:plan.fields,sunrise:sunrise(0)})
const summary=N.evaluateActivity(plan,r).activity_assessment.resolution_summary
eq(summary.resolved_under_selected_opinions.includes('vidyarambha_nakshatra_exclusion'),true)
eq(summary.resolved_under_selected_opinions.includes('vidyarambha_weekday_exclusion'),true)
eq(summary.full_activity_suitability,'not_evaluated')
const jplan=N.planActivity(mala,{id:'jewellery_making'},{mala_jewellery_tripushkara_view:'selected'})
eq(jplan.named.ids.includes('jewellery_tripushkara_weekday_view'),true)
eq(jplan.fields.filter(k=>k==='tripushkara_match').length,1)
}


{
const A=require('../runtime/muhurta-modules/mala-activity-core.cjs'),Gd=require('../runtime/muhurta-modules/martanda-godhuli.cjs')
const {sub,cmp}=F,star=i=>str(Q(40*i+1,3))
const cFor=(activity,lagna=1,moon=1,day='1/4')=>({...ctx(lagna,moon,day),activity:{id:activity}})
cat='mala_reservoir'
for(let l=0;l<12;l++)for(const j of [false,true])for(const m of [false,true])for(const v of [false,true])for(let n=0;n<12;n++){
 const c=cFor('reservoir_excavation',l*30+1,n*30+1)
 c.planet_positions.jupiter=pos(30*((l+(j?0:1))%12)+1)
 c.planet_positions.mercury=pos(30*((l+(m?0:1))%12)+1)
 c.planet_positions.venus=pos(30*((l+(v?9:8))%12)+1)
 eq(run(ml,'reservoir_excavation_planetary_support',c,{housePolicy:O.HOUSE}).raw_match,(j||m)&&v&&[3,7,11].includes(n))
}
const wc=cFor('reservoir_excavation',1,91);wc.planet_positions.jupiter=pos(1);wc.planet_positions.venus=pos(271)
eq(run(ml,'reservoir_excavation_planetary_support',wc,{housePolicy:O.HOUSE}).raw_match,true)
delete wc.planet_positions.jupiter
eq(run(ml,'reservoir_excavation_planetary_support',wc,{housePolicy:O.HOUSE}).status,'unavailable')
wc.longitudes.moon='1';eq(run(ml,'reservoir_excavation_planetary_support',wc,{housePolicy:O.HOUSE}).raw_match,false)
eq(run(ml,'reservoir_excavation_planetary_support',wc).status,'unavailable')
cat='mala_shaving'
for(let w=0;w<7;w++)eq(run(ml,'shaving_weekday_exclusion',cFor('shaving'),{sunrise:sunrise(w)}).raw_match,[0,2,6].includes(w))
for(const t of ['0','1/4','1/2','3/4']){
 const c=cFor('shaving',1,1,t)
 eq(run(ml,'shaving_night_exclusion',c,{sunrise:sunrise(0),malaPhysicalCycle:cycle()}).raw_match,cmp(F.parse(t),Q(1,2))>=0)
}
const sc=cFor('shaving'),fact=(facts,twilight='not_twilight')=>({malaShavingContext:{policy:A.POLICY,axis:'model_day',day:sc.day,source:'synthetic independent context',facts,twilight}})
for(let mask=0;mask<64;mask++){
 const f=Object.fromEntries(A.FLAGS.map((k,i)=>[k,!!(mask&(1<<i))]))
 eq(run(ml,'shaving_circumstance_exclusion',sc,fact(f)).raw_match,mask!==0)
}
eq(run(ml,'shaving_circumstance_exclusion',sc,fact({after_eating:true})).raw_match,true)
eq(run(ml,'shaving_circumstance_exclusion',sc,fact({after_eating:false})).status,'unavailable')
fail(()=>run(ml,'shaving_circumstance_exclusion',sc,fact({unknown:true})))
eq(run(ml,'shaving_twilight_exclusion',sc,fact({},'twilight')).raw_match,true)
eq(run(ml,'shaving_twilight_exclusion',sc,fact({})).raw_match,false)
eq(run(ml,'shaving_twilight_exclusion',sc).status,'unavailable')
for(let n=0;n<27;n++)for(let k=0;k<27;k++){
 const c=cFor('shaving',1,star(k)),o={natalNakshatra:{index:n,frame,source:'synthetic independent natal star'}}
 eq(run(ml,'shaving_natal_star_exclusion',c,o).raw_match,n===k)
}
eq(run(ml,'shaving_natal_star_exclusion',sc,{natalNakshatra:{index:0,frame}}).status,'unavailable')
cat='mala_cultivation'
const interior=[2,3,4,5,9,10,11,12,16,17,18,19,22,23,24,25]
for(let k=0;k<27;k++){
 const c=cFor('crop_transplanting',1,star(k))
 eq(run(ml,'crop_transplanting_nakshatra_match',c).raw_match,[3,11,15,18,23,25].includes(k))
 eq(run(ml,'crop_work_nakshatra_site',c).value,interior.includes(k)?'interior':'exterior')
}
for(let l=0;l<12;l++)eq(run(ml,'grain_harvesting_fixed_lagna_support',cFor('grain_harvesting',l*30+1)).raw_match,[1,4,7,10].includes(l))
for(let w=0;w<7;w++)eq(run(ml,'grain_harvesting_weekday_exclusion',cFor('grain_harvesting'),{sunrise:sunrise(w)}).raw_match,[2,6].includes(w))
cat='martanda_godhuli'
const eps=Q(1,86400),a=Q(119,240),b=Q(121,240),sunset=Q(1,2)
const oFor=t=>({martandaGodhuli:{policy:Gd.POLICY,axis:'model_day',start:'0',sunset:'1/2',end:'1',sunset_error_days:'0',eventsComplete:true,source:'synthetic exact sunset'}})
const raw='marriage_godhuli_window_match',support='marriage_godhuli_selected_scope_support'
for(const t of [sub(a,eps),a,add(a,eps),sunset,sub(b,eps),b,add(b,eps)]){
 const c=ctx(1,1,str(t)),o=oFor(t),r=run(ms,raw,c,o)
 eq(r.status,'determined');eq(r.raw_match,cmp(t,a)>=0&&cmp(t,b)<0);eq(r.start,str(a));eq(r.end,str(b))
 eq(run(ms,support,c,o).status,r.raw_match?'unavailable':'determined')
}
const gc=ctx(1,1,'1/2')
const att=value=>({day:'1/2',axis:'model_day',status:'determined',value,source:'synthetic selected source qualification'})
for(const x of [true,false,null])for(const y of [true,false,null]){
 const o=oFor(sunset);if(x!==null)o.martandaGodhuli.selected_scope=att(x);if(y!==null)o.martandaGodhuli.panchanga_shuddhi=att(y)
 const r=run(ms,support,gc,o)
 eq(r.raw_match,x===false||y===false?false:x===null||y===null?null:true)
}
const u=oFor(sunset);u.martandaGodhuli.sunset_error_days='1/86400';eq(run(ms,raw,gc,u).status,'unavailable')
u.martandaGodhuli.sunset_error_days='-1';fail(()=>run(ms,raw,gc,u))
cat='fourth_integration'
for(const [act,key] of [['reservoir_excavation','reservoir_excavation_planetary_support'],['shaving','shaving_night_exclusion'],['crop_transplanting','crop_work_nakshatra_site'],['grain_harvesting','grain_harvesting_fixed_lagna_support']]){
 const p=N.planActivity(mala,{id:act});eq(p.fields.includes(key),true);eq(p.fields.includes('bhadra_vishti_restriction'),true);eq(p.fields.length,new Set(p.fields).size)
}
eq(N.planActivity(mart,{id:'marriage'}).fields.includes(support),true)
eq(N.planActivity(mart,{id:'marriage'}).plan.roles.classification.includes(raw),true)
}


{
const AV=require('../runtime/muhurta-modules/mala-agni-vasa.cjs'),keys=['agni_vasa_residence','agni_vasa_applicable','agni_vasa_adverse_restriction','agni_vasa_earth_support'],judgment='agni_vasa_homa_indication'
const labels=['earth','heaven','underworld','earth'],phala={earth:'saukhya',heaven:'prana_nasha',underworld:'artha_nasha'}
const ritual=(t,w,kind='elective_homa')=>({c:{...ctx(1),activity:{id:'sacred_fire'},phase:{elongation_deg:String(t*12+1)}},o:{sunrise:sunrise(w),malaAgniVasa:{policy:AV.POLICY,axis:'model_day',day:'1/4',status:'determined',ritual_kind:kind,source:'synthetic selected ritual scope'}}})
const evalAll=(c,o)=>ml.evaluate(c,{fields:keys,...o})
const judge=r=>N.evaluate(N.select(mala,judgment),r).results[judgment]
cat='mala_agni_vasa'
for(let t=0;t<30;t++)for(let w=0;w<7;w++){
 const {c,o}=ritual(t,w),r=evalAll(c,o),n=(t+w+3)%4,label=labels[n]
 eq(r.results[keys[0]].value,label)
 eq(r.results[keys[0]].branches,[{tithi_ordinal:t+1,weekday_ordinal:w+1,remainder:n,residence:label}])
 eq(r.results[keys[1]].raw_match,true);eq(r.results[keys[2]].raw_match,label!=='earth');eq(r.results[keys[3]].raw_match,label==='earth')
 eq(judge(r).value,phala[label]);eq(judge(r).traditional_phala[0].value,phala[label])
 for(const k of ['samskara','nitya','naimittika']){
  const z=evalAll(c,{...o,malaAgniVasa:{...o.malaAgniVasa,ritual_kind:k}})
  eq(z.results[keys[1]].raw_match,false);eq(z.results[keys[2]].raw_match,false);eq(z.results[keys[3]].raw_match,false)
  eq(judge(z).value,'not_applicable_to_listed_rite');eq(judge(z).traditional_phala,[])
 }
}
const {c,o}=ritual(0,0)
const missingScope=evalAll(c,{sunrise:o.sunrise})
eq(missingScope.results[keys[0]].value,'earth');eq(missingScope.results[keys[1]].status,'unavailable');eq(judge(missingScope).status,'unavailable')
const missingCalendar={...c,phase:undefined};const exempt={...o,malaAgniVasa:{...o.malaAgniVasa,ritual_kind:'nitya'}}
eq(judge(evalAll(missingCalendar,exempt)).value,'not_applicable_to_listed_rite')
eq(run(ml,keys[2],missingCalendar,exempt).raw_match,false)
for(const patch of [{day:'1/3'},{axis:'julian_date_ut'},{source:''},{ritual_kind:'unknown'},{status:'underdetermined'}])eq(run(ml,keys[1],c,{...o,malaAgniVasa:{...o.malaAgniVasa,...patch}}).status,'unavailable')
for(const [t,w,categoryStatus,adverse] of [[1,0,'determined',false],[2,0,'underdetermined',null],[3,0,'underdetermined',true]]){
 const x=ritual(t,w);x.c.phase={elongation_deg:String(12*t),elongation_error_deg:'1/3600'}
 const r=evalAll(x.c,x.o)
 eq(r.results[keys[0]].status,categoryStatus);eq(r.results[keys[2]].raw_match,adverse)
}
eq(run(ml,keys[0],c,{sunrise:{...o.sunrise,axis:'julian_date_ut'}}).status,'unavailable')
fail(()=>AV.category(30,0));fail(()=>AV.category(0,7))
cat='mala_agni_vasa_integration'
const plan=N.planActivity(mala,{id:'sacred_fire'});for(const k of keys)eq(plan.fields.includes(k),true)
eq(plan.named.ids.includes(judgment),true);eq(plan.fields.includes('bhadra_vishti_restriction'),true)
eq(N.planActivity(mala,{id:'marriage'}).fields.includes(keys[0]),false)
eq(M.manifest(mala).outputs[keys[0]].type,'categorical_classification')
const r=evalAll(c,o),summary=N.evaluateActivity(plan,{provider:mala,results:{...r.results,bhadra_vishti_restriction:{status:'determined',raw_match:true}}}).activity_assessment.resolution_summary
eq(summary.remaining_listed_restrictions.includes('bhadra_vishti_restriction'),true);eq(summary.full_activity_suitability,'not_evaluated')
}

console.log('PASS '+count+' consolidated source batch assertions '+JSON.stringify(counts))
