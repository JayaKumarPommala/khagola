'use strict'
const A=require('node:assert/strict'),G=require('../runtime/cintamani-gochara.cjs'),MC=require('../runtime/muhurta-cintamani.cjs'),M=require('../runtime/classical-muhurta.cjs'),N=require('../runtime/muhurta-nirnaya.cjs'),L=require('../runtime/lagadha.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs')
const frame='conventional_equal_sidereal',provider='muhurta-cintamani',mala='muhurta-mala',pkey='moon_gochara_position',vkey='moon_gochara_vedha_valence',fkey='moon_gochara_v7_valence',mkey='cintamani_141_cited_moon_condition',jkey='krakaca_cintamani_reference_view'
let count=0,cat='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
function fail(f){A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const base={1:5,3:9,6:12,7:2,10:4,11:8},reverse={2:7,4:10,5:1,8:11,9:3,12:6},brightRows={2:6,5:4,9:8}
const bodies=['sun','mars','jupiter','venus','saturn','rahu','ketu'],pos=(s,error='0',source='synthetic exact')=>({longitude_deg:String(30*s+1),angular_error_deg:error,source,frame})
const natal=i=>({index:i,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const policy=(convention='narada_both_natal')=>({policy:G.POLICY,convention,scope:'nine_grahas_except_moon_mercury',source:'synthetic declared reading'})
const fact=value=>({value,status:'determined',source:'synthetic scoped condition'})
const mods=(patch={})=>({policy:'piyushadhara_v7_conjunctive',body:'moon',day:'1',axis:'model_day',frame,malefic_enclosure:fact(false),malefic_conjunction:fact(false),malefic_seventh:fact(false),saumya_navamsa:fact(false),adhimitra_navamsa:fact(false),jupiter_aspect:fact(false),...patch})
const place=(c,b,s,e='0')=>{if(b==='sun'){c.longitudes.sun=String(30*s+1);(c.angular_error_deg??={}).sun=e}else c.planet_positions[b]=pos(s,e)}
const ctx=(moon,bright=true)=>({frame,day:'1',day_axis:'model_day',phase:{elongation_deg:bright?'90':'270'},longitudes:{moon:String(30*moon+1)},planet_positions:{}})
const run=(key,c,o)=>MC.evaluate(c,{fields:key,...o}).results[key]
cat='position_and_vedha'
for(const convention of G.MODES)for(let n=0;n<12;n++)for(let h=1;h<=12;h++)for(const bright of [false,true]){
 const moon=(n+h-1)%12,special=bright&&Object.hasOwn(brightRows,h),forward=Object.hasOwn(base,h)||special,partner=special?brightRows[h]:forward?base[h]:reverse[h],origin=convention==='narada_both_natal'||convention==='piyushadhara_mixed'&&forward?n:moon
 const blocked=(origin+partner-1)%12,other=(blocked+1)%12,o={janmaRashi:natal(n),cintamaniGocara:policy(convention)}
 const c=ctx(moon,bright)
 for(const b of bodies)place(c,b,other)
 // Mercury is not allowed to block the Moon.
 c.planet_positions.mercury=pos(blocked)
 eq(run(pkey,c,o).raw_match,forward)
 for(const occupied of [false,true]){
  place(c,'mars',occupied?blocked:other)
  const hit=occupied&&convention!=='kashyapa_no_vedha_outside',r=run(vkey,c,o)
  eq(r.raw_match,forward!==hit);eq(r.status,'determined');eq(r.branches[0].partner,partner);eq(r.branches[0].direction,forward?'forward':'reverse')
  eq(r.branches[0].blocker_origin,convention==='kashyapa_no_vedha_outside'?null:origin)
  eq(r.branches[0].vedha,hit)
 }
}
cat='uncertainty_and_scope'
const c=ctx(2,false),o={janmaRashi:natal(0),cintamaniGocara:policy()}
for(const b of bodies)place(c,b,0)
eq(run(vkey,c,o).raw_match,true)
delete c.planet_positions.rahu
eq(run(vkey,c,o).status,'unavailable')
place(c,'mars',8)
eq(run(vkey,c,o).raw_match,false) // known hit despite missing node
eq(run(vkey,c,o).missing_bodies,['rahu'])
place(c,'rahu',0);place(c,'mars',8)
c.planet_positions.mars={...pos(8,'1/3600'),longitude_deg:'240'}
eq(run(vkey,c,o).status,'underdetermined')
eq(run(vkey,c,{...o,cintamaniGocara:policy('kashyapa_no_vedha_outside')}).raw_match,true)
eq(run(vkey,c,{janmaRashi:natal(0)}).status,'unavailable')
eq(run(vkey,c,{...o,cintamaniGocara:{...policy(),scope:'seven_classical_bodies'}}).status,'unavailable')
eq(run(vkey,c,{...o,cintamaniGocara:{...policy(),source:' '}}).status,'unavailable')
eq(run(pkey,ctx(1),{}).status,'unavailable')
eq(run(pkey,{...ctx(1),phase:undefined},o).status,'unavailable')
eq(run(pkey,{...ctx(2),phase:undefined},o).raw_match,true)
eq(run(pkey,{...ctx(1),phase:{elongation_deg:'180',elongation_error_deg:'1/3600'}},o).status,'underdetermined')
// Correlated Moon sign and blocker origin must be evaluated jointly.
// In bright half, 1 and 2 are both favorable; blockers can differ by row.
const boundary=ctx(0,true);boundary.longitudes.moon='30';boundary.angular_error_deg={moon:'1/3600'}
for(const b of bodies)place(boundary,b,11)
place(boundary,'mars',4);place(boundary,'jupiter',5)
eq(run(vkey,boundary,o).raw_match,false)
eq(run(vkey,boundary,o).branches.length,2)
cat='modifiers'
const values=[true,false,null],asFact=x=>x===null?undefined:fact(x)
const AND=xs=>xs.includes(false)?false:xs.includes(null)?null:true,OR=xs=>xs.includes(true)?true:xs.includes(null)?null:false
const not=x=>x===null?null:!x
for(const before of [true,false])for(const enclosure of values)for(const conjunction of values)for(const seventh of values)for(const saumya of values)for(const friend of values)for(const aspect of values){
 const c=ctx(before?0:3,false),o={janmaRashi:natal(0),cintamaniGocara:policy('kashyapa_no_vedha_outside'),cintamaniMoonModifiers:mods({malefic_enclosure:asFact(enclosure),malefic_conjunction:asFact(conjunction),malefic_seventh:asFact(seventh),saumya_navamsa:asFact(saumya),adhimitra_navamsa:asFact(friend),jupiter_aspect:asFact(aspect)})}
 const r=run(fkey,c,o),expect=before?not(OR([enclosure,conjunction,seventh])):AND([OR([saumya,friend]),aspect])
 eq(r.raw_match,expect);eq(r.status,expect===null?'unavailable':'determined');eq(r.full_lunar_strength,'not_evaluated');eq(r.performer_full_gochara,'not_evaluated')
}
const fav=ctx(0),noVedha={janmaRashi:natal(0),cintamaniGocara:policy('kashyapa_no_vedha_outside')}
eq(run(fkey,fav,noVedha).status,'unavailable')
eq(run(fkey,fav,{...noVedha,cintamaniMoonModifiers:{...mods(),day:'2'}}).status,'unavailable')
eq(run(fkey,fav,{...noVedha,cintamaniMoonModifiers:mods({malefic_conjunction:fact(true)})}).raw_match,false)
cat='citation_and_facade'
const m=M.create(mala),cited={...noVedha,cintamaniGocara:{...noVedha.cintamaniGocara,citation:'mala_244_cintamani_141'},cintamaniMoonModifiers:mods()}
eq(m.evaluate(fav,{fields:mkey,...noVedha,cintamaniMoonModifiers:mods()}).results[mkey].status,'unavailable')
const rr=m.evaluate(fav,{fields:mkey,...cited}).results[mkey]
eq(rr.raw_match,true);eq(rr.cited_reference.source_witness_id,G.WITNESS);eq(rr.cited_reference.full_lunar_strength,'not_evaluated')
const raw={provider:mala,results:{krakacha_tithi_match:{status:'determined',raw_match:true},[mkey]:rr}}
const j=N.evaluate(N.select(mala,jkey),raw).results[jkey]
eq(j.value,'cited_moon_condition_established');eq(j.traditional_phala,[]);eq(j.target_resolution,undefined)
eq(N.evaluate(N.select(mala,jkey),{provider:mala,results:{...raw.results,[mkey]:{status:'unavailable'}}}).results[jkey].status,'unavailable')
eq(N.planActivity(mala,{id:'marriage'}).fields.includes(mkey),false)
eq(N.planActivity(mala,{id:'marriage'},{cintamani_reference_view:'selected'}).named.ids.includes(jkey),true)
fail(()=>N.select(mala,jkey,{cintamani_reference_view:'automatic'}))
eq(MC.fields().some(k=>G.fields.includes(k)),false);eq(m.fields().includes(mkey),false)
let day='7',plain=L.chart({day,diagnostics:true})
let t=plain.layers.planets.phase.tithi_30
eq(t>=6&&t<=12,true)
const moonSign=Math.floor(Number(F.floor(F.div(require('../runtime/rule-geometry.cjs').q(plain.layers.planets.bodies.moon.longitude_deg),F.Q(30)))))
const opts={janmaRashi:natal(moonSign),cintamaniGocara:policy('kashyapa_no_vedha_outside'),cintamaniMoonModifiers:{...mods(),day}}
const chart=L.chart({day,diagnostics:true,rules:[provider,mala],ruleFields:{[provider]:G.fields,[mala]:['krakacha_tithi_match',mkey]},ruleInputs:{[provider]:opts,[mala]:{...opts,cintamaniGocara:{...opts.cintamaniGocara,citation:'mala_244_cintamani_141'}}},ruleContext:{ruleIdentities:true,sunrise:{start:'7',end:'8',weekday:12-t,source:'synthetic'}}})
eq(chart.layers,plain.layers)
eq(chart.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(chart.rulesByProvider[provider].results[fkey].raw_match,true)
eq(chart.rulesByProvider[mala].results[mkey].raw_match,true)
eq(chart.ruleIdentitiesByProvider[provider][fkey].value,true)
eq(chart.ruleIdentitiesByProvider[mala][mkey].value,true)
const joined=L.muhurta({day,diagnostics:true,modules:[{id:'mala',judgments:jkey,inputs:{...opts,cintamaniGocara:{...opts.cintamaniGocara,citation:'mala_244_cintamani_141'}}}],ruleContext:{ruleIdentities:true,sunrise:{start:'7',end:'8',weekday:12-t,source:'synthetic'}}})
eq(joined.nirnayaByProvider[mala].results[jkey].value,'cited_moon_condition_established')
eq(joined.diagnostics.events.filter(x=>x.event==='vm'&&x.program==='lagadha').length,1)
eq(joined.rulesByProvider[provider],undefined)
eq(joined.nirnayaByProvider[mala].results[jkey].full_activity_suitability,'not_evaluated')
const sel=R.select({rules:[provider],ruleFields:{[provider]:[vkey]},ruleInputs:{[provider]:opts},ruleContext:{ruleIdentities:true}})
const z=R.evaluateContext({...fav,day},sel).ruleIdentitiesByProvider[provider][vkey]
const sel2=R.select({rules:[provider],ruleFields:{[provider]:[vkey]},ruleInputs:{[provider]:{...opts,cintamaniGocara:{...opts.cintamaniGocara,source:'different source'}}},ruleContext:{ruleIdentities:true}})
const z2=R.evaluateContext({...fav,day},sel2).ruleIdentitiesByProvider[provider][vkey]
eq(z.input_key,z2.input_key);eq(z.snapshot_input_key===z2.snapshot_input_key,false)
console.log('PASS '+count+' Cintamani Gocara and Mālā citation assertions '+JSON.stringify(counts))
