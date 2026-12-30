'use strict'
// Gocara 4.7 and Piyushadhara gloss, with explicitly selected
// sign-projection reconstruction. No conjunction orb or full Bala.
const O=require('./muhurta-operators.cjs'),C=require('./rule-certainty.cjs'),E=require('./muhurta-engine.cjs')
const POLICY='cintamani_v7_equal_sidereal_sign_d9'
const NATURE='cintamani_132_fixed_core_conditional_luminary_mercury'
const MOON_NATURE='vasishtha_519_between_ashtamis_interior'
const MERCURY_NATURE='varaha_132_four_papa_same_sign'
const FRIENDSHIP='cintamani_627_28_natural_directional'
const COMPOUND='cintamani_natural_jataka_parijata_241_46_d1_moon_to_lord'
const ASPECT='cintamani_673_jupiter_nonzero_sign'
const FULL_ASPECT='cintamani_673_jupiter_full_sign'
const MIDPOINT='kalakalamrta_6_ujjvala_ashtami_midpoint'
// External authorities, explicitly selected; not additional Cintamani verses.
const TEMP_SOURCE='https://karmasakha.com/texts/jataka-parijata/2'
const MOON_SOURCE='https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/kala_kalamrta-venkatayajvan/sarva-prastutiH/01/'
const ASPECT_SOURCE='https://jainqq.org/booktext/Muhurt_Chintamani/002342'
const FRIEND_HOUSES=new Set([2,3,4,10,11,12])
const COMBINATION=Object.freeze({friend:['neutral','great_friend'],neutral:['enemy','friend'],enemy:['great_enemy','neutral']})
const relative=(from,to)=>{if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<12))throw Error('invalid equal sidereal sign index');return (to-from+12)%12+1}
function temporaryFriendship(from,to){return FRIEND_HOUSES.has(relative(from,to))?'friend':'enemy'}
function compoundFriendship(natural,temporary){
 if(natural==='own')return 'own'
 if(!Object.hasOwn(COMBINATION,natural)||!['friend','enemy'].includes(temporary))return null
 return COMBINATION[natural][temporary==='friend'?1:0]
}
// Cintamani 6.73: base quarters, Jupiter's trines full.
function jupiterAspectQuarters(from,to){
 const h=relative(from,to)
 return [5,7,9].includes(h)?4:[4,8].includes(h)?3:[3,10].includes(h)?1:0
}
const friendship=Object.freeze({
 sun:{friends:['mars','jupiter','moon'],enemies:['venus','saturn']},
 moon:{friends:['mercury','sun'],enemies:[]},
 mars:{friends:['moon','jupiter','sun'],enemies:['mercury']},
 mercury:{friends:['venus','sun'],enemies:['moon']},
 jupiter:{friends:['sun','mars','moon'],enemies:['mercury','venus']},
 venus:{friends:['mercury','saturn'],enemies:['moon','sun']},
 saturn:{friends:['venus','mercury'],enemies:['sun','moon','mars']}
})
function naturalFriendship(subject,other){
 if(!Object.hasOwn(friendship,subject)||!Object.hasOwn(friendship,other))return null
 if(subject===other)return 'own'
 const row=friendship[subject]
 return row.friends.includes(other)?'friend':row.enemies.includes(other)?'enemy':'neutral'
}
const bodies=['sun','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const fixed={sun:true,mars:true,saturn:true,rahu:true,ketu:true,jupiter:false,venus:false}
const lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const computed=['malefic_enclosure','malefic_conjunction','malefic_seventh','saumya_navamsa']
const unique=xs=>[...new Set(xs)].sort((a,b)=>Number(a)-Number(b))
const known=value=>({values:[value],missing:false})
// Cause annotations are diagnostics; they do not change admitted truth sets.
const unknown=(reason='missing_required_evidence')=>({values:[false,true],missing:true,causes:[reason]})
const causesOf=x=>x.values.length===1?[]:x.causes??[x.missing?'missing_required_evidence':'angular_uncertainty']
const causeUnion=xs=>[...new Set(xs.flatMap(causesOf))].sort()
function attestedNature(a,body){
 const x=a.nature?.[body]
 return x?.body===body&&x.status==='determined'&&['papa','saumya'].includes(x.value)&&typeof x.source==='string'&&x.source.trim()?{...known(x.value==='papa'),source:x.source}:unknown()
}
function nature(a,b){return Object.hasOwn(fixed,b)?known(fixed[b]):attestedNature(a,b)}
// Vasistha quotation in 5.19–20: full between the two eighths
// surrounding full moon, diminished between the eighths around new moon.
// No choice of beginning/end of either Ashtami is authorized here.
// Entire two eighth tithis remain unresolved even at exact longitude.
function lunarNature(c,policy=MOON_NATURE){
 if(policy===MIDPOINT){
  const h=E.halfTithis(c)
  if(h==null)return {...unknown(),half_tithi:null,tithi30:null,reason:'lunar_phase_required'}
  const values=unique(h.map(i=>i<15||i>=45))
  return {values,missing:false,half_tithi:h,tithi30:unique(h.map(i=>Math.floor(i/2))),reason:null,...(values.length>1?{causes:['angular_uncertainty']}: {})}
 }
 if(policy!==MOON_NATURE)throw Error('unknown lunar nature policy')
 const t=E.monthlyTithis(c)
 if(t==null)return {...unknown(),tithi30:null,reason:'lunar_phase_required'}
 const boundary=t.some(i=>i===7||i===22)
 const values=unique(t.flatMap(i=>i===7||i===22?[false,true]:[i<7||i>22]))
 return {values,missing:boundary,tithi30:t,reason:boundary?'ashtami_boundary_ownership_unresolved':null,...(boundary?{causes:['textual_boundary_unresolved']}:values.length>1?{causes:['angular_uncertainty']}: {})}
}
// Varaha's explicit list in 1.32: diminished Moon, Sun, Mars, Saturn.
// Do NOT extend Mercury's association rule to nodes simply because
// another quoted authority calls the nodes papa. This is a selected
// same-sign reconstruction, not a physical conjunction threshold.
function mercuryNature(positions,moons,moonNature){
 const signs=positions.mercury
 if(!signs)return {...unknown(),reason:'mercury_position_required'}
 const possible=[]
 for(const m of signs){
  const at=b=>{const p=positions[b];return p?{values:unique(p.map(i=>i===m)),missing:false}:unknown()}
  const contacts=['sun','mars','saturn'].map(at)
  contacts.push(combine([moonNature,moons?{values:unique(moons.map(i=>i===m)),missing:false}:unknown()],true))
  possible.push(combine(contacts,false))
 }
 return union(possible)
}
function combine(xs,and){
 if(xs.some(x=>x.values.length===1&&x.values[0]===!and))return known(!and)
 if(xs.every(x=>x.values.length===1&&x.values[0]===and))return known(and)
 return {values:[false,true],missing:xs.some(x=>x.missing),causes:causeUnion(xs)}
}
function union(xs){
 const values=unique(xs.flatMap(x=>x.values))
 if(values.length===1)return known(values[0])
 const causes=causeUnion(xs)
 if(xs.some(x=>x.values.length===1&&x.values[0])&&xs.some(x=>x.values.length===1&&!x.values[0]))causes.push('angular_uncertainty')
 return {values,missing:xs.some(x=>x.missing),causes:[...new Set(causes.length?causes:['angular_uncertainty'])].sort()}
}
function geometry(c,a){
 if(a.geometry_policy!==POLICY||a.nature_policy!==NATURE||typeof a.geometry_source!=='string'||!a.geometry_source.trim())return null
 if(computed.some(k=>Object.hasOwn(a,k)))throw Error('choose computed or attested Moon geometry, not both')
 if(a.nature!=null&&(!a.nature||typeof a.nature!=='object'||Array.isArray(a.nature)||Object.keys(a.nature).some(k=>!['mercury','moon'].includes(k))))throw Error('conditional nature must identify Moon or Mercury only')
 const moons=O.signOfPosition(c,'moon')
 if(!moons)return null
 const positions=Object.fromEntries(bodies.map(b=>[b,O.signOfPosition(c,b)]))
 const np=a.conditional_nature_policies
 if(np!=null&&(!np||typeof np!=='object'||Array.isArray(np)||Object.keys(np).some(k=>!['moon','mercury'].includes(k))))throw Error('invalid conditional nature policy')
 if(np?.moon!==undefined&&![MOON_NATURE,MIDPOINT].includes(np.moon)||np?.mercury!==undefined&&np.mercury!==MERCURY_NATURE)return null
 for(const b of ['moon','mercury'])if(np?.[b]!==undefined&&Object.hasOwn(a.nature??{},b))throw Error('choose computed or attested conditional nature, not both')
 if(a.friendship_reference!==undefined&&a.friendship_reference!==FRIENDSHIP)return null
 if(a.compound_friendship_policy!==undefined&&a.compound_friendship_policy!==COMPOUND||a.jupiter_aspect_policy!==undefined&&![ASPECT,FULL_ASPECT].includes(a.jupiter_aspect_policy))return null
 if(a.compound_friendship_policy&&Object.hasOwn(a,'adhimitra_navamsa')||a.jupiter_aspect_policy&&Object.hasOwn(a,'jupiter_aspect'))throw Error('choose computed or attested modifier, not both')
 const natureStates=Object.fromEntries([...bodies,'moon'].map(b=>[b,nature(a,b)]))
 if(np?.moon!==undefined)natureStates.moon=lunarNature(c,np.moon)
 if(np?.mercury===MERCURY_NATURE)natureStates.mercury=mercuryNature(positions,moons,natureStates.moon)
 const conditionalTrace=Object.fromEntries(['moon','mercury'].map(b=>[b,{policy:np?.[b]??'caller_attested',possible_papa:natureStates[b].values,status:natureStates[b].values.length===1?'determined':natureStates[b].missing?'unavailable':'underdetermined',...(b==='moon'&&np?.moon?{tithi30:natureStates[b].tithi30,...(np.moon===MIDPOINT?{half_tithi:natureStates[b].half_tithi}:{}),reason:natureStates[b].reason}:{} )}]))
 const traces=[]
 function contact(m,b,offset){
  const signs=positions[b],where=signs?{values:unique(signs.map(i=>(i-m+12)%12===offset)),missing:false}:unknown()
  return combine([natureStates[b],where],true)
 }
 for(const m of moons){
  const occupants=offset=>combine(bodies.map(b=>contact(m,b,offset)),false)
  // Distinct bodies must occupy the adjacent signs; never use one
  // uncertain graha as a simultaneous two-sided enclosure.
  const pairs=[]
  for(const b of bodies)for(const d of bodies)if(b!==d)pairs.push(combine([contact(m,b,11),contact(m,d,1)],true))
  traces.push({moon_sign:m,malefic_enclosure:combine(pairs,false),malefic_conjunction:occupants(0),malefic_seventh:occupants(6)})
 }
 // Canonical D9: global 10/3-degree cell mod 12, matching the existing
 // sidereal D9 chart. Retain admitted cells rather than nominal chart value.
 const cells=C.sectors(c.longitudes.moon,'10/3',c.angular_error_deg?.moon??'0').indices
 const divisions=unique(cells.map(i=>i%12))
 const navamsa=union(divisions.map(i=>{const n=natureStates[lords[i]];return {values:n.values.map(x=>!x),missing:n.missing,...(n.causes?{causes:n.causes}:{})}}))
 const facts=Object.fromEntries(computed.slice(0,3).map(k=>[k,union(traces.map(x=>x[k]))]));facts.saumya_navamsa=navamsa
 const friendshipTrace=[],aspectTrace=[]
 if(a.compound_friendship_policy){
  // Each D9 cell determines the same Moon's D1 sign; do not form
  // an independent Cartesian product of lunar D1 and D9 marginals.
  const states=[]
  for(const cell of cells){
   const m=Math.floor(cell/9),d=cell%12,lord=lords[d],nat=naturalFriendship('moon',lord),p=positions[lord]
   if(nat==='own'){friendshipTrace.push({cell,moon_sign:m,lord,natural:nat,temporary:null,compound:'own'});states.push(known(false));continue}
   if(!p){friendshipTrace.push({cell,moon_sign:m,lord,natural:nat,temporary:null,compound:null,reason:'lord_position_required'});states.push(nat==='friend'?unknown():known(false));continue}
   const hits=[]
   for(const sign of p){const temp=temporaryFriendship(m,sign),compound=compoundFriendship(nat,temp);friendshipTrace.push({cell,moon_sign:m,lord,lord_sign:sign,natural:nat,temporary:temp,compound});hits.push(known(compound==='great_friend'))}
   states.push(union(hits))
  }
  facts.adhimitra_navamsa=union(states)
 }
 if(a.jupiter_aspect_policy){
  const j=positions.jupiter
  if(!j)facts.jupiter_aspect=unknown()
  else {const hits=[];for(const m of moons)for(const s of j){const q=jupiterAspectQuarters(s,m);aspectTrace.push({jupiter_sign:s,moon_sign:m,relative_house:relative(s,m),quarters:q});hits.push(known(a.jupiter_aspect_policy===FULL_ASPECT?q===4:q>0))}facts.jupiter_aspect=union(hits)}
 }
 const source={geometry:a.geometry_source,nature_authority:'Piyushadhara 1.32, fixed core of quoted Vasishtha and Varaha; conditional cases not merged',positions:Object.fromEntries(bodies.map(b=>[b,c.planet_positions?.[b]?.source??c.source_provenance?.[b]??null])),conditional_nature:Object.fromEntries(['mercury','moon'].map(b=>[b,natureStates[b].source??(np?.[b]===MIDPOINT?MOON_SOURCE+' (verse 6, Ujjvala commentary)':np?.[b]===MOON_NATURE?'Cintamani 5.19–20 p.181, Vasistha quotation':np?.[b]===MERCURY_NATURE?'Cintamani 1.32 p.24, Varaha quotation':null)])),...(np?.moon?{phase_sources:{sun:c.source_provenance?.sun??null,moon:c.source_provenance?.moon??null}}:{}),...(a.friendship_reference?{friendship_reference:'Cintamani 6.27–28, printed p.248'}:{}),...(a.compound_friendship_policy?{compound_friendship:{natural:ASPECT_SOURCE+' (6.27–28)',temporary:TEMP_SOURCE+' (2.41)',compound:TEMP_SOURCE+' (2.45–46)',interpretation_tier:'source_based_reconstruction'}}:{}),...(a.jupiter_aspect_policy?{jupiter_aspect:{source:ASPECT_SOURCE,verse:'6.73, p.290',interpretation_tier:'source_based_reconstruction'}}:{})}
 const semantic={geometry_policy:POLICY,nature_policy:NATURE,moon_signs:moons,positions,nature:Object.fromEntries(Object.entries(natureStates).map(([k,v])=>[k,{values:v.values,missing:v.missing}])),navamsa_cells:cells,...(np?{conditional_nature_policies:np,conditional_nature:conditionalTrace}:{}),...(a.friendship_reference?{friendship_reference:a.friendship_reference}:{}),...(a.compound_friendship_policy?{compound_friendship_policy:a.compound_friendship_policy}:{}),...(a.jupiter_aspect_policy?{jupiter_aspect_policy:a.jupiter_aspect_policy}:{})}
 return {facts,source,semantic,trace:{moon_signs:moons,navamsa_cells:cells,navamsa_signs:divisions,navamsa_lords:[...new Set(divisions.map(i=>lords[i]))],contacts:traces,...(np?{conditional_nature:conditionalTrace}:{}),...(a.friendship_reference?{natural_friendship:divisions.map(i=>({navamsa_sign:i,lord:lords[i],moon_to_lord:naturalFriendship('moon',lords[i]),lord_to_moon:naturalFriendship(lords[i],'moon')})),adhimitra_inferred:!!a.compound_friendship_policy}:{}),...(a.compound_friendship_policy?{compound_friendship:friendshipTrace,adhimitra_inferred:true}:{}),...(a.jupiter_aspect_policy?{jupiter_aspect:aspectTrace,jupiter_aspect_policy:a.jupiter_aspect_policy}:{}),possible:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v.values])),qualification:'Conservative marginal enclosure over admitted positions. No angular conjunction orb or claim that all admitted combinations are jointly realizable.'}}
}
module.exports={geometry,POLICY,NATURE,MOON_NATURE,MERCURY_NATURE,FRIENDSHIP,COMPOUND,ASPECT,FULL_ASPECT,MIDPOINT,naturalFriendship,temporaryFriendship,compoundFriendship,jupiterAspectQuarters,lunarNature,mercuryNature,computed}
