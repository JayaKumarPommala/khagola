'use strict'
const A=require('node:assert/strict'),G=require('../runtime/cintamani-moon-geometry.cjs'),T=require('../runtime/cintamani-gochara.cjs'),MC=require('../runtime/muhurta-cintamani.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),L=require('../runtime/lagadha.cjs'),F=require('../runtime/rational.cjs'),R=require('../runtime/rule-geometry.cjs')
const frame='conventional_equal_sidereal',id='muhurta-cintamani',mala='muhurta-mala',key='moon_gochara_v7_valence',mk='cintamani_141_cited_moon_condition',jk='krakaca_cintamani_reference_view'
const {Q,add,mul,div,floor,str}=F
let checks=0,cat='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);checks++;counts[cat]=(counts[cat]??0)+1}
const fail=f=>{A.throws(f);checks++;counts[cat]=(counts[cat]??0)+1}
const pos=(x,e='0',source='synthetic positions')=>({longitude_deg:String(x),angular_error_deg:e,source,frame})
const bodies=['sun','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const mal=['sun','mars','saturn','rahu','ketu']
const lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const att=(body,value)=>({body,value,status:'determined',source:'independent scoped nature'})
const f=value=>({value,status:'determined',source:'independent scoped fact'})
const a={policy:'piyushadhara_v7_conjunctive',geometry_policy:G.POLICY,nature_policy:G.NATURE,geometry_source:'explicit sign and D9 reconstruction',body:'moon',frame,axis:'model_day',day:'1',nature:{mercury:att('mercury','saumya'),moon:att('moon','saumya')},adhimitra_navamsa:f(false),jupiter_aspect:f(true)}
const policy={policy:T.POLICY,convention:'kashyapa_no_vedha_outside',scope:'nine_grahas_except_moon_mercury',source:'synthetic declared convention'}
const natal=index=>({index,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const put=(c,b,s,e='0')=>{if(b==='sun'){c.longitudes.sun=String(s);c.angular_error_deg.sun=e}else c.planet_positions[b]=pos(s,e)}
const ctx=(moon)=>{const c={frame,day:'1',day_axis:'model_day',phase:{elongation_deg:'90'},longitudes:{moon:String(moon)},angular_error_deg:{moon:'0'},planet_positions:{}};const off=(Math.floor(Number(moon)/30)+3)%12;for(const b of bodies)put(c,b,30*off+1);return c}
const val=(r,k)=>r.facts[k].values
const run=(c,index=0,modifiers=a)=>MC.evaluate(c,{fields:key,janmaRashi:natal(index),cintamaniGocara:policy,cintamaniMoonModifiers:modifiers}).results[key]
cat='contacts'
for(let m=0;m<12;m++)for(let left=0;left<12;left++)for(let right=0;right<12;right++){
 const c=ctx(30*m+1);put(c,'mars',30*left+1);put(c,'saturn',30*right+1)
 const r=G.geometry(c,a),offset=[(left-m+12)%12,(right-m+12)%12]
 eq(val(r,'malefic_enclosure'),[offset.includes(11)&&offset.includes(1)])
 eq(val(r,'malefic_conjunction'),[offset.includes(0)])
 eq(val(r,'malefic_seventh'),[offset.includes(6)])
}
for(const b of bodies)for(const off of [0,6,1,11]){
 const c=ctx(1);put(c,b,off*30+1);const r=G.geometry(c,a)
 eq(val(r,'malefic_conjunction'),[off===0&&mal.includes(b)])
 eq(val(r,'malefic_seventh'),[off===6&&mal.includes(b)])
}
cat='d9'
for(let i=0;i<108;i++){
 const c=ctx(1);c.longitudes.moon=str(add(mul(Q(i),Q(10,3)),Q(1,10)))
 const r=G.geometry(c,a),lord=lords[i%12]
 eq(r.trace.navamsa_cells,[i]);eq(r.trace.navamsa_signs,[i%12]);eq(r.trace.navamsa_lords,[lord]);eq(val(r,'saumya_navamsa'),[!mal.includes(lord)])
}
for(const [lon,expected] of [['0',[0,107]],['10/3',[0,1]],['30',[8,9]],['359999/1000',[107]]]){
 const c=ctx(1);c.longitudes.moon=lon;c.angular_error_deg.moon='1/3600';eq(G.geometry(c,a).trace.navamsa_cells,expected)
}
const moonLord=ctx(11);eq(G.geometry(moonLord,{...a,nature:{mercury:a.nature.mercury}}).facts.saumya_navamsa.missing,true)
const mercuryLord=ctx(7);eq(G.geometry(mercuryLord,{...a,nature:{moon:a.nature.moon}}).facts.saumya_navamsa.missing,true)
eq(val(G.geometry(mercuryLord,{...a,nature:{...a.nature,mercury:att('mercury','papa')}}),'saumya_navamsa'),[false])
cat='uncertainty'
const c=ctx(1)
delete c.planet_positions.rahu
let r=G.geometry(c,a);eq(val(r,'malefic_conjunction'),[false,true]);eq(r.facts.malefic_conjunction.missing,true)
put(c,'mars',1);r=G.geometry(c,a);eq(val(r,'malefic_conjunction'),[true]);eq(r.facts.malefic_conjunction.missing,false)
eq(run(c).raw_match,false)
const u=ctx(1);put(u,'mars',30,'1/3600')
r=G.geometry(u,a);eq(val(r,'malefic_conjunction'),[false,true]);eq(r.facts.malefic_conjunction.missing,false);eq(run(u).status,'underdetermined')
const v=ctx(1);put(v,'mercury',1);let z=G.geometry(v,{...a,nature:{moon:a.nature.moon}})
eq(val(z,'malefic_conjunction'),[false,true]);eq(z.facts.malefic_conjunction.missing,true)
eq(val(G.geometry(v,{...a,nature:{...a.nature,mercury:att('mercury','papa')}}),'malefic_conjunction'),[true])
// A single uncertain malefic cannot form a two-sided enclosure alone.
const w=ctx(1);put(w,'mars',180,'180');eq(val(G.geometry(w,a),'malefic_enclosure'),[false])
eq(G.geometry(ctx(1),{...a,geometry_policy:'other'}),null)
fail(()=>G.geometry(ctx(1),{...a,malefic_conjunction:f(false)}))
fail(()=>G.geometry(ctx(1),{...a,nature:{...a.nature,sun:att('sun','saumya')}}))
eq(run(ctx(1),0,{...a,day:'2'}).status,'unavailable')
eq(run(ctx(1),0,{...a,geometry_policy:'other'}).status,'unavailable')
cat='integration'
const good=ctx(4),rr=run(good);eq(rr.raw_match,true);eq(rr.modifier_facts.saumya_navamsa,true);eq(rr.modifier_geometry.navamsa_signs,[1])
const bad=ctx(4);put(bad,'mars',4);eq(run(bad).raw_match,false)
const rescue=run(good,9);eq(rescue.before_v7.value,'adverse');eq(rescue.raw_match,true)
eq(run(good,9,{...a,jupiter_aspect:f(false)}).raw_match,false)
eq(run(good,9,{...a,jupiter_aspect:undefined}).status,'unavailable')
const legacy={policy:'piyushadhara_v7_conjunctive',body:'moon',frame,axis:'model_day',day:'1',malefic_enclosure:f(false),malefic_conjunction:f(false),malefic_seventh:f(false)}
eq(run(bad,0,legacy).raw_match,true);eq(run(bad,0,legacy).modifier_geometry,undefined)
// Compare against the actual existing Lagadha SVM D9 for supplied positions.
const day='7',plain=L.chart({day,chartType:'D9'}),moon=plain.layers.planets.bodies.moon.longitude_deg,mSign=Number(floor(div(R.q(moon),Q(30)))),off=(mSign+3)%12
const req={day,frame:'sidereal',chartType:'D9',diagnostics:true,longitudes:Object.fromEntries(bodies.filter(b=>b!=='sun').map(b=>[b,String(off*30+1)]))}
const opts={janmaRashi:natal(mSign),cintamaniGocara:policy,cintamaniMoonModifiers:{...a,day}}
const out=L.chart({...req,rules:[id],ruleFields:{[id]:[key]},ruleInputs:{[id]:opts},ruleContext:{ruleIdentities:true}})
const raw=out.rulesByProvider[id].results[key]
eq(raw.modifier_geometry.navamsa_signs,[out.layers.planets.bodies.moon.vargas.D9])
eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
const cited={...opts,cintamaniGocara:{...policy,citation:'mala_244_cintamani_141'}}
const mo=L.muhurta({...req,modules:[{id:'mala',fields:[mk],inputs:cited}],ruleContext:{ruleIdentities:true}})
eq(mo.rulesByProvider[mala].results[mk].cited_reference.modifier_geometry,raw.modifier_geometry)
eq(mo.layers,out.layers)
eq(mo.rulesByProvider[id],undefined)
eq(mo.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(MC.fields().includes(key),false);eq(M.create(mala).fields().includes(mk),false)

cat='conditional_nature'
const selectedNature={...a,nature:{},conditional_nature_policies:{moon:G.MOON_NATURE,mercury:G.MERCURY_NATURE},friendship_reference:G.FRIENDSHIP}
// All thirty tithis, including both unresolved boundary tithis.
// The fixture's phase is supplied independently for rule testing.
for(let i=0;i<30;i++){
 const c=ctx(11);c.phase={elongation_deg:String(i*12+1)}
 const r=G.geometry(c,selectedNature),t=r.trace.conditional_nature.moon
 const boundary=i===7||i===22,papa=i<7||i>22
 eq(t.possible_papa,boundary?[false,true]:[papa])
 eq(t.status,boundary?'unavailable':'determined')
 eq(t.tithi30,[i])
 eq(val(r,'saumya_navamsa'),boundary?[false,true]:[!papa])
}
for(const [e,expected,status] of [['84',[false,true],'unavailable'],['96',[false,true],'unavailable'],['264',[false,true],'unavailable'],['276',[false,true],'unavailable'],['180',[false],'determined'],['0',[true],'determined']]){
 const c=ctx(11);c.phase={elongation_deg:e,elongation_error_deg:'1/3600'}
 const r=G.geometry(c,selectedNature).trace.conditional_nature.moon
 eq(r.possible_papa,expected);eq(r.status,status)
}
const phaseMissing=ctx(11);delete phaseMissing.phase
eq(G.geometry(phaseMissing,selectedNature).trace.conditional_nature.moon.status,'unavailable')
// Mercury association: four source-listed bodies only, not the nodes.
// Exhaustive independent Boolean oracle across all exact sign offsets,
// for both diminished and full Moon. All other bodies are placed away.
for(let m=0;m<12;m++)for(const bright of [false,true])for(let ms=0;ms<12;ms++)for(const b of ['sun','mars','saturn','rahu','ketu','jupiter','venus','moon']){
 const c=ctx(30*m+1);c.phase={elongation_deg:bright?'150':'30'}
 const mercury=(m+1)%12,off=(mercury+3)%12
 for(const z of bodies)put(c,z,30*off+1)
 put(c,'mercury',30*mercury+1)
 if(b==='moon')c.longitudes.moon=String(30*ms+1)
 else put(c,b,30*ms+1)
 const x=G.geometry(c,selectedNature).trace.conditional_nature.mercury
 const expected=['sun','mars','saturn'].includes(b)&&ms===mercury||!bright&&(b==='moon'?ms:m)===mercury
 eq(x.possible_papa,[expected]);eq(x.status,'determined')
}
const mc=ctx(1);mc.phase={elongation_deg:'150'};for(const b of bodies)put(mc,b,91)
put(mc,'mercury',31)
delete mc.planet_positions.mars
eq(G.geometry(mc,selectedNature).trace.conditional_nature.mercury.status,'unavailable')
put(mc,'sun',31)
eq(G.geometry(mc,selectedNature).trace.conditional_nature.mercury.possible_papa,[true])
put(mc,'sun',91);put(mc,'mars',30,'1/3600')
eq(G.geometry(mc,selectedNature).trace.conditional_nature.mercury.status,'underdetermined')
const mb=ctx(1);mb.phase={elongation_deg:'90'};put(mb,'mercury',1)
eq(G.geometry(mb,selectedNature).trace.conditional_nature.mercury.status,'unavailable')
put(mb,'sun',1);eq(G.geometry(mb,selectedNature).trace.conditional_nature.mercury.possible_papa,[true])
fail(()=>G.geometry(ctx(1),{...selectedNature,nature:{moon:att('moon','saumya')}}))
fail(()=>G.geometry(ctx(1),{...selectedNature,nature:{mercury:att('mercury','saumya')}}))
eq(G.geometry(ctx(1),{...selectedNature,conditional_nature_policies:{moon:'unknown'}}),null)
eq(G.geometry(ctx(1),{...selectedNature,friendship_reference:'unknown'}),null)
fail(()=>G.geometry(ctx(1),{...selectedNature,conditional_nature_policies:{mars:'unknown'}}))
// Independent selection: computed Mercury may consume a separately
// attested lunar nature; a computed Moon may coexist with attested Mercury.
const mixed=ctx(1);put(mixed,'mercury',1)
const mercuryOnly={...a,nature:{moon:att('moon','papa')},conditional_nature_policies:{mercury:G.MERCURY_NATURE}}
eq(G.geometry(mixed,mercuryOnly).trace.conditional_nature.mercury.possible_papa,[true])
const moonOnly={...a,nature:{mercury:att('mercury','saumya')},conditional_nature_policies:{moon:G.MOON_NATURE}}
eq(G.geometry(ctx(1),moonOnly).trace.conditional_nature.mercury.possible_papa,[false])
cat='natural_friendship'
const grahas=['sun','moon','mars','mercury','jupiter','venus','saturn']
// Explicit directed table, independently transcribed from 6.27–28.
// Order Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn.
const matrix=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO']
const lookup={O:'own',F:'friend',E:'enemy',N:'neutral'}
for(let i=0;i<7;i++)for(let j=0;j<7;j++)eq(G.naturalFriendship(grahas[i],grahas[j]),lookup[matrix[i][j]])
eq(G.naturalFriendship('moon','rahu'),null)
eq(G.naturalFriendship('moon','mercury'),'friend');eq(G.naturalFriendship('mercury','moon'),'enemy')
const friendTrace=G.geometry(ctx(7),selectedNature).trace
eq(friendTrace.natural_friendship,[{navamsa_sign:2,lord:'mercury',moon_to_lord:'friend',lord_to_moon:'enemy'}])
eq(friendTrace.adhimitra_inferred,false)
// Natural friendship cannot manufacture an Adhimitra truth value.
const ft=ctx(17);ft.phase={elongation_deg:'150'}
const fUnknown=run(ft,9,{...selectedNature,adhimitra_navamsa:undefined})
eq(fUnknown.modifier_geometry.adhimitra_inferred,false)
eq(fUnknown.modifier_facts.adhimitra_navamsa,null)
cat='conditional_integration'
const opts2={...opts,cintamaniMoonModifiers:{...selectedNature,day}}
const cOut=L.chart({...req,rules:[id],ruleFields:{[id]:[key]},ruleInputs:{[id]:opts2},ruleContext:{ruleIdentities:true}})
const cRaw=cOut.rulesByProvider[id].results[key]
eq(cRaw.modifier_geometry.conditional_nature.moon.policy,G.MOON_NATURE)
eq(cRaw.modifier_geometry.conditional_nature.mercury.policy,G.MERCURY_NATURE)
eq(cRaw.modifier_geometry.adhimitra_inferred,false)
eq(cOut.layers,out.layers);eq(cOut.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
const cMo=L.muhurta({...req,modules:[{id:'mala',fields:[mk],inputs:{...opts2,cintamaniGocara:{...policy,citation:'mala_244_cintamani_141'}}}],ruleContext:{ruleIdentities:true}})
eq(cMo.rulesByProvider[mala].results[mk].cited_reference.modifier_geometry,cRaw.modifier_geometry)
eq(cMo.layers,cOut.layers)
eq(cMo.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)


cat='conditional_downstream'
// The Moon is the subject, not an eligible self-contact.
// A textual boundary uncertainty remains unavailable when material,
// whereas positional uncertainty under a fixed convention is underdetermined.
for(const phase of ['90','270']){
 const c=ctx(11);c.phase={elongation_deg:phase};put(c,'mercury',11)
 const g=G.geometry(c,selectedNature)
 eq(g.trace.conditional_nature.moon.status,'unavailable')
 eq(g.trace.conditional_nature.mercury.status,'unavailable')
 eq(g.facts.malefic_conjunction,{values:[false,true],missing:true,causes:['textual_boundary_unresolved']})
 const r=run(c,0,selectedNature)
 eq(r.before_v7.value,'favorable');eq(r.status,'unavailable');eq(r.raw_match,null)
 eq(r.modifier_facts.malefic_conjunction,null);eq(r.possible,['adverse','favorable'])
 const d=ctx(11);d.phase={elongation_deg:phase}
 const nd=run(d,9,selectedNature)
 eq(nd.before_v7.value,'adverse');eq(nd.modifier_facts.saumya_navamsa,null)
 eq(nd.status,'unavailable');eq(nd.raw_match,null)
 // Independently known adverse contact can decide the favorable branch.
 put(c,'mars',11);const hit=run(c,0,selectedNature)
 eq(hit.status,'determined');eq(hit.raw_match,false)
}
for(const [phase,papa] of [['30',true],['150',false]]){
 const c=ctx(11);c.phase={elongation_deg:phase};put(c,'mercury',11)
 const r=run(c,0,selectedNature)
 eq(r.modifier_geometry.conditional_nature.moon.possible_papa,[papa])
 eq(r.modifier_geometry.conditional_nature.mercury.possible_papa,[papa])
 eq(r.modifier_facts.malefic_conjunction,papa)
 eq(r.status,'determined');eq(r.raw_match,!papa)
 const d=ctx(11);d.phase={elongation_deg:phase}
 const noSelf=run(d,0,selectedNature)
 eq(noSelf.modifier_facts.malefic_conjunction,false)
 eq(noSelf.modifier_facts.malefic_enclosure,false)
 eq(noSelf.modifier_facts.malefic_seventh,false)
 eq(noSelf.raw_match,true)
}
// A geometrically uncertain association under an established nature
// convention propagates underdetermined to the final V7 indication.
const uncertainContact=ctx(1);uncertainContact.phase={elongation_deg:'150'}
put(uncertainContact,'mercury',1);put(uncertainContact,'mars',30,'1/3600')
const uc=run(uncertainContact,0,selectedNature)
eq(uc.modifier_geometry.conditional_nature.mercury.status,'underdetermined')
eq(uc.status,'underdetermined');eq(uc.raw_match,null)
// Nodes do not supply Varaha's Mercury association, but they do
// participate as fixed papa contacts in V7.
const nodes=ctx(1);nodes.phase={elongation_deg:'150'}
put(nodes,'mercury',1);put(nodes,'rahu',1)
const nr=run(nodes,0,selectedNature)
eq(nr.modifier_geometry.conditional_nature.mercury.possible_papa,[false])
eq(nr.modifier_facts.malefic_conjunction,true);eq(nr.raw_match,false)
// The same Mercury at the ordinary Vedha blocker sign is exempt.
// Use a complete blocker set in a distinct sign.
const ve=ctx(1);ve.phase={elongation_deg:'30'}
put(ve,'mercury',121)
const vv=MC.evaluate(ve,{fields:'moon_gochara_vedha_valence',janmaRashi:natal(0),
 cintamaniGocara:{...policy,convention:'narada_both_natal'}}).results.moon_gochara_vedha_valence
eq(vv.branches[0].vedha,false);eq(vv.raw_match,true)


cat='reason_codes'
for(const phase of ['90','270']){
 const c=ctx(11);c.phase={elongation_deg:phase};put(c,'mercury',11)
 const rr=run(c,0,selectedNature)
 eq(rr.reason,'textual_boundary_unresolved')
 eq(rr.reason_codes,['textual_boundary_unresolved'])
 eq(rr.modifier_diagnostics.malefic_conjunction,{status:'unavailable',possible:[false,true],reason_codes:['textual_boundary_unresolved']})
 const d=ctx(11);d.phase={elongation_deg:phase}
 const nd=run(d,9,selectedNature)
 eq(nd.reason,'textual_boundary_unresolved')
 eq(nd.modifier_diagnostics.saumya_navamsa.reason_codes,['textual_boundary_unresolved'])
 put(c,'mars',11);const hit=run(c,0,selectedNature)
 eq(hit.reason,null);eq(hit.reason_codes,[])
}
eq(uc.reason,'angular_uncertainty')
eq(uc.reason_codes,['angular_uncertainty'])
eq(uc.modifier_diagnostics.malefic_conjunction.status,'underdetermined')
const absentBlock=ctx(1);delete absentBlock.planet_positions.rahu
const ab=run(absentBlock)
eq(ab.reason,'missing_required_evidence')
eq(ab.modifier_diagnostics.malefic_conjunction.reason_codes,['missing_required_evidence'])
const missingAspect=run(good,9,{...a,jupiter_aspect:undefined})
eq(missingAspect.reason,'missing_required_evidence')
eq(missingAspect.modifier_diagnostics.jupiter_aspect.status,'unavailable')
eq(run(good,9,{...a,jupiter_aspect:f(false)}).reason,null)

cat='compound_friendship'
const temporaryFriends=[2,3,4,10,11,12]
for(let from=0;from<12;from++)for(let to=0;to<12;to++){
 const h=(to-from+12)%12+1
 eq(G.temporaryFriendship(from,to),temporaryFriends.includes(h)?'friend':'enemy')
}
for(const [natural,temp,expected] of [
 ['friend','friend','great_friend'],['friend','enemy','neutral'],
 ['neutral','friend','friend'],['neutral','enemy','enemy'],
 ['enemy','friend','neutral'],['enemy','enemy','great_enemy'],
 ['own','enemy','own']
])eq(G.compoundFriendship(natural,temp),expected)
fail(()=>G.temporaryFriendship(-1,0));fail(()=>G.temporaryFriendship(0,12))
eq(G.compoundFriendship('other','friend'),null)
const auto={...selectedNature,conditional_nature_policies:{moon:G.MIDPOINT,mercury:G.MERCURY_NATURE},compound_friendship_policy:G.COMPOUND,jupiter_aspect_policy:G.ASPECT}
delete auto.adhimitra_navamsa;delete auto.jupiter_aspect
for(let cell=0;cell<108;cell++)for(let sign=0;sign<12;sign++){
 const c=ctx(1);c.longitudes.moon=str(add(mul(Q(cell),Q(10,3)),Q(1,10)))
 const lord=lords[cell%12],m=Math.floor(cell/9)
 if(lord!=='moon')put(c,lord,30*sign+1)
 const r=G.geometry(c,auto)
 const expected=['sun','mercury'].includes(lord)&&temporaryFriends.includes((sign-m+12)%12+1)
 eq(val(r,'adhimitra_navamsa'),[expected])
 eq(r.trace.compound_friendship[0].moon_sign,m)
 eq(r.trace.compound_friendship[0].lord,lord)
}
const missingLord=ctx(7);delete missingLord.planet_positions.mercury
eq(G.geometry(missingLord,auto).facts.adhimitra_navamsa.missing,true)
const neutralLord=ctx(1);delete neutralLord.planet_positions.mars
eq(val(G.geometry(neutralLord,auto),'adhimitra_navamsa'),[false])
const boundaryLord=ctx(7);put(boundaryLord,'mercury',30,'1/3600')
eq(G.geometry(boundaryLord,auto).facts.adhimitra_navamsa,{values:[false,true],missing:false,causes:['angular_uncertainty']})
// D9 cell 17 belongs to D1 sign 1 and cell 18 to D1 sign 2.
// Mercury is not a temporary friend from its actual D1 branch (same sign).
const correlated=ctx(60);correlated.angular_error_deg.moon='1/3600';put(correlated,'mercury',31)
eq(val(G.geometry(correlated,auto),'adhimitra_navamsa'),[false])
fail(()=>G.geometry(ctx(1),{...auto,adhimitra_navamsa:f(true)}))
eq(G.geometry(ctx(1),{...auto,compound_friendship_policy:'invalid'}),null)
cat='jupiter_aspect'
const quarterOracle=[0,0,1,3,4,0,4,3,4,1,0,0]
for(let m=0;m<12;m++)for(let j=0;j<12;j++){
 const c=ctx(m*30+1);put(c,'jupiter',j*30+1)
 const q=quarterOracle[(m-j+12)%12]
 eq(G.jupiterAspectQuarters(j,m),q)
 eq(val(G.geometry(c,auto),'jupiter_aspect'),[q>0])
 eq(val(G.geometry(c,{...auto,jupiter_aspect_policy:G.FULL_ASPECT}),'jupiter_aspect'),[q===4])
}
const uncertainJ=ctx(1);put(uncertainJ,'jupiter',90,'1/3600')
eq(G.geometry(uncertainJ,auto).facts.jupiter_aspect,{values:[false,true],missing:false,causes:['angular_uncertainty']})
delete uncertainJ.planet_positions.jupiter
eq(G.geometry(uncertainJ,auto).facts.jupiter_aspect.missing,true)
fail(()=>G.geometry(ctx(1),{...auto,jupiter_aspect:f(true)}))
eq(G.geometry(ctx(1),{...auto,jupiter_aspect_policy:'invalid'}),null)
cat='midpoint_ashtami'
for(let h=0;h<60;h++){
 const c=ctx(11);c.phase={elongation_deg:String(h*6+1)}
 const r=G.geometry(c,auto).trace.conditional_nature.moon
 eq(r.half_tithi,[h]);eq(r.possible_papa,[h<15||h>=45]);eq(r.status,'determined')
}
for(const [e,papa] of [['84',true],['323999/3600',true],['90',false],['324001/3600',false],['264',false],['971999/3600',false],['270',true],['972001/3600',true],['0',true]]){
 const c=ctx(11);c.phase={elongation_deg:e}
 eq(G.lunarNature(c,G.MIDPOINT).values,[papa])
}
for(const e of ['90','270']){
 const c=ctx(11);c.phase={elongation_deg:e,elongation_error_deg:'1/3600'}
 const r=G.geometry(c,auto)
 eq(r.trace.conditional_nature.moon.status,'underdetermined')
 eq(r.facts.saumya_navamsa,{values:[false,true],missing:false,causes:['angular_uncertainty']})
 eq(G.geometry(c,selectedNature).trace.conditional_nature.moon.status,'unavailable')
}
const missingPhase=ctx(11);delete missingPhase.phase
eq(G.geometry(missingPhase,auto).trace.conditional_nature.moon.status,'unavailable')
fail(()=>G.geometry(ctx(1),{...auto,nature:{moon:att('moon','saumya')}}))
cat='cited_relief'
const cr='krakaca_cintamani_141_relief_view',reliefContext={cintamani_cited_relief_view:'selected'}
const rescueAuto=ctx(14);rescueAuto.phase={elongation_deg:'90'};put(rescueAuto,'sun',31);put(rescueAuto,'jupiter',241)
const solved=run(rescueAuto,9,auto)
eq(solved.before_v7.value,'adverse');eq(solved.modifier_facts.saumya_navamsa,false)
eq(solved.modifier_facts.adhimitra_navamsa,true);eq(solved.modifier_facts.jupiter_aspect,true)
eq(solved.raw_match,true);eq(solved.full_lunar_strength,'not_evaluated')
put(rescueAuto,'jupiter',271);eq(run(rescueAuto,9,auto).raw_match,true);eq(run(rescueAuto,9,{...auto,jupiter_aspect_policy:G.FULL_ASPECT}).raw_match,false)
put(rescueAuto,'jupiter',1);eq(run(rescueAuto,9,auto).raw_match,false)
put(rescueAuto,'jupiter',241)
const caOpts={janmaRashi:natal(9),cintamaniGocara:{...policy,citation:'mala_244_cintamani_141'},cintamaniMoonModifiers:auto}
const caRaw=M.create(mala).evaluate(rescueAuto,{fields:['krakacha_tithi_match',mk],...caOpts,sunrise:{start:'1',end:'2',weekday:4,source:'synthetic'}})
eq(caRaw.results.krakacha_tithi_match.raw_match,true);eq(caRaw.results[mk].raw_match,true)
const relief=N.evaluate(N.select(mala,cr,reliefContext),caRaw).results[cr]
eq(relief.target_resolution.disposition,'relieved_by_listed_exception')
eq(relief.raw_indications.krakacha_tithi_match.raw_match,true)
eq(relief.traditional_phala[0].value,'favorable_indication_under_cited_moon_exception')
eq(relief.full_activity_suitability,'not_evaluated')
eq(N.evaluate(N.select(mala,jk),caRaw).results[jk].target_resolution,undefined)
eq(N.evaluate(N.select(mala,cr),caRaw).results[cr].status,'unavailable')
for(const [match,lunar,expected,status] of [[false,null,'target_absent','determined'],[true,false,'not_relieved_by_listed_exception','determined'],[true,null,null,'unavailable']]){
 const rr=N.evaluate(N.select(mala,cr,reliefContext),{provider:mala,results:{krakacha_tithi_match:{status:'determined',raw_match:match},[mk]:{status:lunar===null?'unavailable':'determined',raw_match:lunar}}}).results[cr]
 eq(rr.status,status);eq(rr.target_resolution.disposition,expected);eq(rr.traditional_phala,[])
}
eq(N.planActivity(mala,{id:'marriage'}).named.ids.includes(cr),false)
eq(N.planActivity(mala,{id:'marriage'},reliefContext).named.ids.includes(cr),true)
fail(()=>N.select(mala,cr,{cintamani_cited_relief_view:'automatic'}))
const completeOptions={janmaRashi:natal(mSign),cintamaniGocara:{...policy,citation:'mala_244_cintamani_141'},cintamaniMoonModifiers:{...auto,day}}
const t30=plain.layers.planets.phase.tithi_30
const chain=L.muhurta({...req,modules:[{id:'mala',judgments:cr,judgmentInputs:reliefContext,inputs:completeOptions}],ruleContext:{ruleIdentities:true,sunrise:{start:'7',end:'8',weekday:12-t30,source:'synthetic'}}})
eq(chain.layers,out.layers)
eq(chain.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(chain.rulesByProvider[id],undefined)
eq(chain.rulesByProvider[mala].results.krakacha_tithi_match.raw_match,true)
const chained=chain.nirnayaByProvider[mala].results[cr]
eq(chained.target_resolution.target_field,'krakacha_tithi_match')
eq(chained.full_activity_suitability,'not_evaluated')
console.log('PASS '+checks+' Cintamani computed V7 geometry assertions '+JSON.stringify(counts))
