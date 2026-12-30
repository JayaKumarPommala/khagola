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
console.log('PASS '+checks+' Cintamani computed V7 geometry assertions '+JSON.stringify(counts))
