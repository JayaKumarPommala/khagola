'use strict'
// Generic mathematical operators, no textual tables.
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs')
const {Q,add,sub,div,mul,cmp,floor,mod,str}=F
function index(i,n){if(!Number.isInteger(i)||i<0||i>=n)throw Error('index outside declared domain');return i}
function indexedMatches(origins,values,table,domain){
 if(!Array.isArray(table)||!table.length||table.some(i=>!Number.isInteger(i)||i<0||i>=domain))throw Error('invalid indexed table')
 if(!origins?.length||!values?.length)throw Error('nonempty admissible index sets required')
 return [...new Set(origins.flatMap(i=>values.map(v=>Number(table[index(i,table.length)]===index(v,domain)))))]
}
function graph(pairs,n,complete=false){
 if(!Number.isInteger(n)||n<2||n>60||!Array.isArray(pairs))throw Error('invalid graph domain')
 const partners=Array(n).fill(null)
 for(const pair of pairs){
  if(!Array.isArray(pair)||pair.length!==2)throw Error('invalid graph pair')
  const a=index(pair[0],n),b=index(pair[1],n)
  if(a===b||partners[a]!==null||partners[b]!==null)throw Error('graph is not a disjoint pairing')
  partners[a]=b;partners[b]=a
 }
 if(complete&&partners.includes(null))throw Error('incomplete pairing')
 return Object.freeze(partners)
}
function graphMatch(partners,star,transits,complete,graphComplete){
 const n=partners.length,partner=partners[index(star,n)]
 if(!Array.isArray(transits)||typeof complete!=='boolean')throw Error('explicit transit set and completeness required')
 const ts=[...new Set(transits.map(i=>index(i,n)))].sort((a,b)=>a-b)
 const match=partner!==null&&ts.includes(partner)
 const base={attested_match:match,graph_complete:graphComplete,transits_complete:complete,partner,transit_stars28:ts}
 if(match||complete&&ts.length===0||complete&&graphComplete)return {...base,status:'determined',raw_match:match}
 if(!complete)return {...base,status:'underdetermined',raw_match:null,reason:'incomplete_transit_set'}
 return {...base,status:'unavailable',raw_match:null,reason:'unattested_edge_coverage'}
}
// Exact closed error interval vs half-open named angular interval.
// The interval may wrap at zero; endpoints are normalized, width is explicit.
function angularMembership(angle,error,start,width){
 const turn=Q(360),a=q(angle),e=q(error),s=q(start),w=q(width)
 if(cmp(a,Q(0))<0||cmp(a,turn)>=0||cmp(s,Q(0))<0||cmp(s,turn)>=0||cmp(e,Q(0))<0||cmp(w,Q(0))<=0||cmp(w,turn)>=0)throw Error('invalid angular interval')
 const x=mod(sub(a,s),turn),lo=sub(x,e),hi=add(x,e)
 if(cmp(mul(e,Q(2)),turn)>=0)return [0,1]
 const k=floor(div(lo,turn)),left=mul(Q(k),turn),right=add(left,w),next=add(left,turn)
 const hit=cmp(lo,right)<0&&cmp(hi,left)>=0||cmp(hi,next)>=0
 const all=cmp(lo,left)>=0&&cmp(hi,right)<0
 return all?[1]:hit?[0,1]:[0]
}
// Relative houses for explicit whole-sign convention. Cartesian enclosure
// over admissible sign sets is conservative when errors are correlated.
function relativeHouses(ascendantSigns,bodySigns){
 if(ascendantSigns==null||bodySigns==null)return null
 if(!Array.isArray(ascendantSigns)||!Array.isArray(bodySigns)||!ascendantSigns.length||!bodySigns.length)throw Error('nonempty admissible sign sets required')
 return [...new Set(ascendantSigns.flatMap(a=>bodySigns.map(b=>(index(b,12)-index(a,12)+12)%12+1)))].sort((a,b)=>a-b)
}
const C=require('./rule-certainty.cjs')
const HOUSE='whole_sign_relative_from_declared_ascendant'
function signOfPosition(c,id){
 if(!C.compatibleFrame(c))return null
 if(id==='sun')return C.solarRashis(c)
 if(id==='moon')return C.lunarRashis(c)
 const p=c.planet_positions?.[id]
 if(!p||p.longitude_deg==null||typeof p.source!=='string'||!p.source.trim()||/mean|rotor/i.test(p.source)||p.frame!=null&&p.frame!==c.frame||p.status!=null&&!['known','determined'].includes(p.status))return null
 const x=q(p.longitude_deg)
 if(cmp(x,Q(0))<0||cmp(x,Q(360))>=0)throw Error('body longitude outside full turn')
 return C.sectors(p.longitude_deg,'30',p.angular_error_deg??'0').indices
}
function relativeHouse(c,o,body){
 if(o.housePolicy!==HOUSE)return null
 return relativeHouses(signOfPosition(c,'lagna'),signOfPosition(c,body))
}

// Natal sign and current ascendant are distinct reference points.
function janmaRashi(c,o){
 const x=o.janmaRashi
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x)||!Number.isInteger(x.index)||x.index<0||x.index>11)throw Error('janmaRashi requires index 0..11')
 if(x.status!=null&&x.status!=='determined'||x.convention!=='equal_sidereal_12_v1'||!C.compatibleFrame(c)||x.frame!==c.frame||typeof x.source!=='string'||!x.source.trim())return null
 return [x.index]
}
function natalHouse(c,o,body){
 return relativeHouses(janmaRashi(c,o),signOfPosition(c,body))
}
// Explicit discrete 28-star ordering. No projection of a canonical 27-star index.
function explicitStar28(c,o){
 const x=o.explicitStar28
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit 28-star input must be an object')
 if(x.convention!=='ashvini_first_28_abhijit_after_uttarashadha'||x.status!=null&&x.status!=='determined'||typeof x.source!=='string'||!x.source.trim())return null
 return [index(x.index,28)]
}
// Cartesian enclosure of independently admitted memberships, not an additive score.
// A known false factor proves false; otherwise a missing factor blocks evaluation.
function conjunction(factors){
 if(!Array.isArray(factors)||factors.length===0)throw Error('nonempty conjunction required')
 const states=factors.map(({admitted,target})=>{
  if(!Array.isArray(target)||!target.length||target.some(v=>!Number.isInteger(v)||v<0||v>59))throw Error('invalid conjunction target')
  if(admitted==null)return null
  if(!Array.isArray(admitted)||!admitted.length||admitted.some(v=>!Number.isInteger(v)||v<0||v>59))throw Error('invalid admitted classification')
  return [...new Set(admitted.map(v=>Number(target.includes(v))))]
 })
 if(states.some(v=>v?.length===1&&v[0]===0))return [0]
 if(states.includes(null))return null
 return states.every(v=>v.length===1&&v[0]===1)?[1]:[0,1]
}
const MONTH_NAMES=['chaitra','vaishakha','jyeshtha','ashadha','shravana','bhadrapada','ashvina','kartika','margashirsha','pausha','magha','phalguna']
function lunarMonth(c,o){
 const x=o.lunarMonth
 if(x==null)return null
 if(typeof x!=='object'||Array.isArray(x))throw Error('explicit lunar month object required')
 if(x.status!=null&&x.status!=='determined'||!['amanta','purnimanta'].includes(x.basis)||typeof x.source!=='string'||!x.source.trim())return null
 const i=MONTH_NAMES.indexOf(x.name)
 if(i<0)throw Error('unknown lunar month name')
 return [i]
}

module.exports={lunarMonth,MONTH_NAMES,indexedMatches,graph,graphMatch,angularMembership,relativeHouses,relativeHouse,HOUSE,janmaRashi,natalHouse,explicitStar28,conjunction,signOfPosition}
