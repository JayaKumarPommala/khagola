'use strict'
// Gocara 4.7 and Piyushadhara gloss, with explicitly selected
// sign-projection reconstruction. No conjunction orb or full Bala.
const O=require('./muhurta-operators.cjs'),C=require('./rule-certainty.cjs')
const POLICY='cintamani_v7_equal_sidereal_sign_d9'
const NATURE='cintamani_132_fixed_core_conditional_luminary_mercury'
const bodies=['sun','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const fixed={sun:true,mars:true,saturn:true,rahu:true,ketu:true,jupiter:false,venus:false}
const lords=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const computed=['malefic_enclosure','malefic_conjunction','malefic_seventh','saumya_navamsa']
const unique=xs=>[...new Set(xs)].sort((a,b)=>Number(a)-Number(b))
const known=value=>({values:[value],missing:false})
const unknown=()=>({values:[false,true],missing:true})
function attestedNature(a,body){
 const x=a.nature?.[body]
 return x?.body===body&&x.status==='determined'&&['papa','saumya'].includes(x.value)&&typeof x.source==='string'&&x.source.trim()?{...known(x.value==='papa'),source:x.source}:unknown()
}
function nature(a,b){return Object.hasOwn(fixed,b)?known(fixed[b]):attestedNature(a,b)}
function combine(xs,and){
 if(xs.some(x=>x.values.length===1&&x.values[0]===!and))return known(!and)
 if(xs.every(x=>x.values.length===1&&x.values[0]===and))return known(and)
 return {values:[false,true],missing:xs.some(x=>x.missing)}
}
function union(xs){const values=unique(xs.flatMap(x=>x.values));return {values,missing:values.length>1&&xs.some(x=>x.missing)}}
function geometry(c,a){
 if(a.geometry_policy!==POLICY||a.nature_policy!==NATURE||typeof a.geometry_source!=='string'||!a.geometry_source.trim())return null
 if(computed.some(k=>Object.hasOwn(a,k)))throw Error('choose computed or attested Moon geometry, not both')
 if(a.nature!=null&&(!a.nature||typeof a.nature!=='object'||Array.isArray(a.nature)||Object.keys(a.nature).some(k=>!['mercury','moon'].includes(k))))throw Error('conditional nature must identify Moon or Mercury only')
 const moons=O.signOfPosition(c,'moon')
 if(!moons)return null
 const positions=Object.fromEntries(bodies.map(b=>[b,O.signOfPosition(c,b)]))
 const natureStates=Object.fromEntries([...bodies,'moon'].map(b=>[b,nature(a,b)]))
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
 const navamsa=union(divisions.map(i=>{const n=natureStates[lords[i]];return {values:n.values.map(x=>!x),missing:n.missing}}))
 const facts=Object.fromEntries(computed.slice(0,3).map(k=>[k,union(traces.map(x=>x[k]))]));facts.saumya_navamsa=navamsa
 const source={geometry:a.geometry_source,nature_authority:'Piyushadhara 1.32, fixed core of quoted Vasishtha and Varaha; conditional cases not merged',positions:Object.fromEntries(bodies.map(b=>[b,c.planet_positions?.[b]?.source??c.source_provenance?.[b]??null])),conditional_nature:Object.fromEntries(['mercury','moon'].map(b=>[b,natureStates[b].source??null]))}
 const semantic={geometry_policy:POLICY,nature_policy:NATURE,moon_signs:moons,positions,nature:Object.fromEntries(Object.entries(natureStates).map(([k,v])=>[k,{values:v.values,missing:v.missing}])),navamsa_cells:cells}
 return {facts,source,semantic,trace:{moon_signs:moons,navamsa_cells:cells,navamsa_signs:divisions,navamsa_lords:[...new Set(divisions.map(i=>lords[i]))],contacts:traces,possible:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v.values])),qualification:'Conservative marginal enclosure over admitted positions. No angular conjunction orb or claim that all admitted combinations are jointly realizable.'}}
}
module.exports={geometry,POLICY,NATURE,computed}
