'use strict'
// Witness-local tables. Arithmetic comes from common sidereal operators.
const O=require('../muhurta-operators.cjs'),E=require('../muhurta-engine.cjs'),R=require('../muhurta-relation-math.cjs'),C=require('../rule-certainty.cjs')
const NATURE='martanda_2_3_interior_ashtami_same_sign'
const NONZERO='martanda_4_34_nonzero_sign_aspect'
const FULL='martanda_4_34_full_sign_aspect'
const DIRECTIONS=['moon_to_aspector','aspector_to_moon']
const CLASSICAL=['sun','moon','mars','mercury','jupiter','venus','saturn']
const FIXED_PAPA=['sun','mars','saturn','rahu','ketu']
const FIXED_SAUMYA=['jupiter','venus']
const BODIES=[...CLASSICAL,'rahu','ketu']
// Printed 1897 marriage 4–5, pp.33–34. Directional, not compound friendship.
const matrix=['OFFNFEE','FONFNNN','FFOEFNN','FENONFN','FFFEOEN','EENFNOF','EEEFNFO']
const labels={O:'own',F:'friend',E:'enemy',N:'neutral'}
function friendship(from,to){
 const i=CLASSICAL.indexOf(from),j=CLASSICAL.indexOf(to)
 return i<0||j<0?null:labels[matrix[i][j]]
}
const fractions={3:'1/4',10:'1/4',5:'1/2',9:'1/2',4:'3/4',8:'3/4',7:'1'}
const special={mars:[4,8],jupiter:[5,9],saturn:[3,10]}
function aspectFraction(body,from,to){
 if(!CLASSICAL.includes(body))throw Error('classical aspecting body required')
 return R.aspect(from,to,fractions,special[body]??[])
}
const known=value=>({status:'determined',value})
const unknown=(reason,status='unavailable')=>({status,value:null,reason})
function combine(xs,and){
 if(xs.some(x=>x.value===!and))return known(!and)
 const u=xs.filter(x=>x.value===null)
 return u.length?unknown('required_condition_unresolved',u.some(x=>x.status==='unavailable')?'unavailable':'underdetermined'):known(and)
}
function union(xs){
 if(!xs.length)return unknown('admitted_positions_required')
 if(xs.every(x=>x.value===true))return known(true)
 if(xs.every(x=>x.value===false))return known(false)
 return unknown('admitted_alternatives_unresolved',xs.some(x=>x.status==='unavailable')?'unavailable':'underdetermined')
}
// Value is papa, not saumya. The p.7 gloss locates the diminished
// interval between the two eighth tithis around new moon. Leave
// ownership of both entire boundary cells unresolved.
function moonNature(c){
 if(!C.compatibleFrame(c))return unknown('compatible_sidereal_frame_required')
 const t=E.monthlyTithis(c)
 if(!t)return unknown('lunar_phase_required')
 const states=t.map(i=>[7,22].includes(i)?unknown('ashtami_boundary_ownership_unresolved'):known(i<7||i>22))
 const r=union(states)
 return {...r,tithi30:t,possible_papa:r.value===null?[false,true]:[r.value],...(t.some(i=>[7,22].includes(i))?{reason:'ashtami_boundary_ownership_unresolved'}:{})}
}
function membership(signs,target){
 return signs?union(signs.map(i=>known(i===target))):unknown('compatible_position_required')
}
function nature(c){
 if(!C.compatibleFrame(c))return null
 const positions=Object.fromEntries(BODIES.map(b=>[b,O.signOfPosition(c,b)]))
 const lunar=moonNature(c)
 const mercuryBranches=(positions.mercury??[]).map(m=>{
  const contacts=Object.fromEntries([...FIXED_PAPA,'moon'].map(b=>[b,combine([b==='moon'?lunar:known(true),membership(positions[b],m)],true)]))
  return {mercury_sign:m,contacts,papa:combine(Object.values(contacts),false)}
 })
 const papa={...Object.fromEntries(FIXED_PAPA.map(b=>[b,known(true)])),...Object.fromEntries(FIXED_SAUMYA.map(b=>[b,known(false)])),moon:lunar,mercury:union(mercuryBranches.map(x=>x.papa))}
 const saumya=Object.fromEntries(Object.entries(papa).map(([b,v])=>[b,{...v,value:v.value===null?null:!v.value}]))
 return {positions,papa,saumya,mercuryBranches,source_event:Object.fromEntries(BODIES.map(b=>[b,['sun','moon'].includes(b)?c.source_provenance?.[b]??null:c.planet_positions?.[b]?.source??null]))}
}
function aspectMatch(from,to,body,policy){
 if(![NONZERO,FULL].includes(policy))throw Error('unsupported Martanda aspect policy')
 if(!CLASSICAL.includes(body))throw Error('classical aspecting body required')
 if(!from||!to)return unknown('compatible_aspect_positions_required')
 const fs=[...new Set(from.flatMap(x=>to.map(y=>aspectFraction(body,x,y))))].sort()
 return {...union(fs.map(v=>known(policy===FULL?v==='1':v!=='0'))),fractions:fs}
}
function friendlyBeneficAspect(n,policy,direction){
 if(!DIRECTIONS.includes(direction))throw Error('explicit friendship direction required')
 const agents=CLASSICAL.filter(b=>b!=='moon').map(body=>{
  const relation=direction==='moon_to_aspector'?friendship('moon',body):friendship(body,'moon')
  const friendly=known(relation==='friend'),nature=n.saumya[body]
  const aspect=aspectMatch(n.positions[body],n.positions.moon,body,policy)
  return {body,relation,nature,aspect,criterion:combine([friendly,nature,aspect],true)}
 })
 return {...combine(agents.map(x=>x.criterion),false),agents}
}
module.exports={NATURE,NONZERO,FULL,DIRECTIONS,CLASSICAL,friendship,aspectFraction,aspectMatch,moonNature,nature,friendlyBeneficAspect}
