'use strict'
const A=require('node:assert/strict'),G=require('../runtime/muhurta-modules/mala-lunar-gochara.cjs'),R=require('../runtime/muhurta-relation-math.cjs'),P=require('../runtime/classical-muhurta.cjs'),MC=require('../runtime/cintamani-gochara.cjs'),D=require('../runtime/muhurta-modules/muhurta-mala.cjs'),F=require('../runtime/rational.cjs')
const id='muhurta-mala',key='mala_moon_gochara_522',d=D.profile.fields[key],frame='conventional_equal_sidereal'
let count=0,counts={},category=''
const eq=(x,y)=>{A.deepEqual(x,y);count++;counts[category]=(counts[category]??0)+1}
const bodies=['sun','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const pos=(lon,error='0')=>({longitude_deg:String(lon),angular_error_deg:error,source:'synthetic exact fixture',frame})
function put(c,b,lon,error='0'){if(b==='sun'){c.longitudes.sun=String(lon);c.angular_error_deg.sun=error}else c.planet_positions[b]=pos(lon,error)}
function ctx(m,bright=true,longitude=30*m+1){const c={frame,day:'1',day_axis:'model_day',longitudes:{moon:String(longitude)},phase:{elongation_deg:bright?'90':'270'},angular_error_deg:{moon:'0',sun:'0'},planet_positions:{}};for(const b of bodies)put(c,b,30*((m+3)%12)+1);return c}
const natal=index=>({index,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal'})
const options=(index=0,vedha='mala_narada_natal',aspect='full_sign')=>({janmaRashi:natal(index),malaMoonGocara:{policy:G.POLICY,vedha,aspect,source:'explicit synthetic selected convention'}})
const run=(c,o)=>G.evaluate(c,o,d)
const ordinary={1:5,3:9,6:12,7:2,10:4,11:8},inverse={2:7,4:10,5:1,8:11,9:3,12:6},brightRows={2:5,5:4,9:8}
category='vedha'
for(const mode of G.VEDHA)for(let n=0;n<12;n++)for(let h=1;h<=12;h++)for(const bright of [false,true]){
 const m=(n+h-1)%12,special=bright&&Object.hasOwn(brightRows,h),forward=special||Object.hasOwn(ordinary,h),partner=special?brightRows[h]:forward?ordinary[h]:inverse[h],origin=mode==='mala_narada_natal'?n:m
 const blocked=(origin+partner-1)%12,off=(blocked+1)%12,c=ctx(m,bright)
 for(const b of bodies)put(c,b,30*off+1)
 put(c,'mercury',30*blocked+1)
 for(const occupied of [false,true]){
  put(c,'mars',30*(occupied?blocked:off)+1)
  const t=run(c,options(n,mode)).branches[0],hit=occupied&&mode!=='mala_kashyapa_outside_no_vedha'
  eq(t.partner,partner);eq(t.forward,forward);eq(t.vedha.values,[hit]);eq(t.pre.values,[forward!==hit])
 }
}
const contrast=ctx(1,true);for(const b of bodies)put(contrast,b,1);put(contrast,'mars',121)
const m=run(contrast,options()),mc=MC.evaluate(contrast,{janmaRashi:natal(0),cintamaniGocara:{policy:MC.POLICY,convention:'narada_both_natal',scope:'nine_grahas_except_moon_mercury',source:'synthetic'}},'moon_gochara_vedha_valence')
eq(m.branches[0].partner,5);eq(m.branches[0].pre.values,[false]);eq(mc.branches[0].partner,6);eq(mc.raw_match,true)
category='friendship'
const matrix=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO'],labels={O:'own',F:'friend',N:'neutral',E:'enemy'}
for(let i=0;i<7;i++)for(let j=0;j<7;j++)eq(d.natural_table[i][j],labels[matrix[i][j]])
for(let i=0;i<12;i++)for(let j=0;j<12;j++)eq(R.temporary(i,j,new Set(d.temporary_friends)),[1,2,3,9,10,11].includes((j-i+12)%12)?'friend':'enemy')
for(const [nat,t,expected] of [['friend','friend','great_friend'],['friend','enemy','neutral'],['neutral','friend','friend'],['neutral','enemy','enemy'],['enemy','friend','neutral'],['enemy','enemy','great_enemy'],['own','friend','own']])eq(R.compound(nat,t,d.compound),expected)
for(let i=0;i<108;i++){
 const lon=F.str(F.add(F.mul(F.Q(i),F.Q(10,3)),F.Q(1,10))),c=ctx(Math.floor(i/9),true,lon),t=run(c,options(0,'mala_kashyapa_outside_no_vedha')).branches[0]
 eq(t.cell,i);eq(t.moon_sign,Math.floor(i/9));eq(t.d9,i%12);eq(t.lord,d.lords[i%12]);eq(t.natural_moon_to_lord,d.natural_table[1][d.grahas.indexOf(t.lord)])
}
category='modifiers'
const noV=(i=0,a='full_sign')=>options(i,'mala_kashyapa_outside_no_vedha',a)
let c=ctx(0,true,4);eq(run(c,noV()).raw_match,true)
put(c,'mars',4);eq(run(c,noV()).raw_match,false)
c=ctx(0,true,4);put(c,'mars',331);put(c,'saturn',31);eq(run(c,noV()).branches[0].malefic_enclosure.values,[true])
c=ctx(0,true,4);put(c,'mars',181);eq(run(c,noV()).branches[0].malefic_seventh.values,[true])
c=ctx(0,true,4);put(c,'jupiter',121);eq(run(c,noV(9)).raw_match,true)
put(c,'jupiter',91);eq(run(c,noV(9)).raw_match,false);eq(run(c,noV(9,'nonzero_sign')).raw_match,true)
c=ctx(0,true,11);eq(run(c,noV()).branches[0].saumya_navamsa.values,[true])
c.phase.elongation_deg='270';eq(run(c,noV()).branches[0].saumya_navamsa.values,[false])
c=ctx(0,true,7);put(c,'mercury',1);put(c,'rahu',1)
eq(run(c,noV()).branches[0].mercury_nature.values,[true]);eq(run(c,noV()).branches[0].malefic_conjunction.values,[true])
c=ctx(0,false,11);eq(run(c,noV()).branches[0].malefic_conjunction.values,[false])
c=ctx(0,true,4);delete c.planet_positions.rahu;eq(run(c,noV()).status,'unavailable')
put(c,'mars',4);eq(run(c,noV()).status,'determined');eq(run(c,noV()).raw_match,false)
c=ctx(0,true,4);put(c,'mars',30,'1/3600');eq(run(c,noV()).status,'underdetermined')
category='adapter'
const provider=P.create(id),o=noV(),f=ctx(0,true,4)
eq(provider.fields().includes(key),false)
eq(provider.evaluate(f,{fields:key}).results[key].status,'unavailable')
const result=provider.evaluate(f,{...o,fields:key}).results[key]
eq(result.raw_match,true);eq(result.source_witness_id,'mala_deccan_025268');eq(result.source_tier,'source_based_reconstruction');eq(result.identity_input.policy,G.POLICY)
eq(provider.manifest.options.includes('malaMoonGocara'),true)
eq(provider.manifest.outputs[key].semantic_id,d.semantic)
eq(run(f,{...o,malaMoonGocara:{...o.malaMoonGocara,aspect:'unknown'}}).status,'unavailable')
eq(run(f,{...o,janmaRashi:{...o.janmaRashi,frame:'wrong'}}).status,'unavailable')
category='end_to_end'
const L=require('../runtime/lagadha.cjs')
const day='7',plain=L.chart({day,chartType:'D9'}),lon=plain.layers.planets.bodies.moon.longitude_deg,mSign=Number(F.floor(F.div(require('../runtime/rule-geometry.cjs').q(lon),F.Q(30)))),off=(mSign+3)%12
const request={day,frame:'sidereal',chartType:'D9',diagnostics:true,longitudes:Object.fromEntries(bodies.filter(b=>b!=='sun').map(b=>[b,String(off*30+1)]))}
const opt=noV(mSign)
const out=L.muhurta({...request,modules:[{id:'mala',fields:[key],inputs:opt}],ruleContext:{ruleIdentities:true}})
const nr=out.rulesByProvider[id].results[key]
eq(nr.branches[0].d9,out.layers.planets.bodies.moon.vargas.D9)
eq(out.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
eq(out.rulesByProvider['muhurta-cintamani'],undefined)
eq(out.ruleIdentitiesByProvider[id][key].semantic_id,d.semantic)
eq(out.layers,L.chart(request).layers)
// A naturally-friendly Sun-owned D9 can restore via temporary friendship.
// 14 degrees -> Leo D9; Sun one sign ahead, Jupiter ninth from Moon.
// Dark phase is deliberately used to demonstrate this is not paksa alone.
c=ctx(0,false,14);put(c,'sun',31);put(c,'jupiter',121)
let a=run(c,noV(9));eq(a.branches[0].saumya_navamsa.values,[false]);eq(a.branches[0].adhimitra_navamsa.values,[true]);eq(a.raw_match,true)
put(c,'sun',1);a=run(c,noV(9));eq(a.branches[0].adhimitra_navamsa.values,[false]);eq(a.raw_match,false)
console.log('PASS '+count+' Mālā native lunar Gocara assertions '+JSON.stringify(counts))
