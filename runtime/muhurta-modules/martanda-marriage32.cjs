'use strict'
const B=require('../muhurta-bala-operators.cjs'),F=require('../rational.cjs'),C=require('../rule-certainty.cjs'),G=require('./martanda-graha.cjs'),E=require('../muhurta-engine.cjs')
const {Q,add,sub,mod,str}=F
const POLICY='martanda_4_32_sign_lord_relations',HORA='martanda_4_32_lagna_minus_sun_geometric'
const LORDS=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter']
const ORDER=['sun','venus','mercury','moon','saturn','jupiter','mars'],WEEK=['sun','moon','mars','mercury','jupiter','venus','saturn']
const missing=reason=>({status:'unavailable',raw_match:null,value:null,reason})
const nonblank=x=>typeof x==='string'&&!!x.trim()
function shuddhi(c,o,d,L,a){
 if(a.policy!==POLICY||![G.NONZERO,G.FULL].includes(a.aspect_policy)||!nonblank(a.source))return missing('explicit_shuddhi_aspect_policy_required')
 const positions={},sources={},cells=C.sectors(str(L.longitude),'10/3',str(L.error)).indices,branches=[],offset=d.reference==='seventh'?6:0
 const get=b=>{if(!Object.hasOwn(positions,b)){const p=B.bodyPosition(c,b);positions[b]=p?.signs??null;sources[b]=p?.source??null}return positions[b]}
 const sees=(body,from,to)=>{const f=G.aspectFraction(body,from,to);return a.aspect_policy===G.FULL?f==='1':f!=='0'}
 for(const cell of cells){
  const s=(Math.floor(cell/9)+offset)%12,n=(cell%12+offset)%12,A=LORDS[s],D=LORDS[n],pa=get(A),pd=get(D)
  if(!pa||!pd){branches.push({cell,sign:s,navamsa_sign:n,sign_lord:A,navamsa_lord:D,match:null});continue}
  const pairs=A===D?pa.map(x=>[x,x]):pa.flatMap(x=>pd.map(y=>[x,y]))
  for(const [x,y] of pairs){
   const own=(x===s||sees(A,x,s))&&(y===n||sees(D,y,n)),exchange=x===n&&y===s,reciprocal=sees(A,x,n)&&sees(D,y,s)
   branches.push({cell,sign:s,navamsa_sign:n,sign_lord:A,navamsa_lord:D,sign_lord_position:x,navamsa_lord_position:y,own_lord_contact:own,reciprocal_occupancy:exchange,reciprocal_aspects:reciprocal,match:own||exchange||reciprocal})
  }
 }
 const possible=[...new Set(branches.flatMap(b=>b.match===null?[false,true]:[b.match]))].sort((a,b)=>Number(a)-Number(b)),status=possible.length===1?'determined':branches.some(b=>b.match===null)?'unavailable':'underdetermined'
 return {status,raw_match:status==='determined'?possible[0]:null,possible,branches,reason:status==='unavailable'?'required_lord_position_missing':status==='underdetermined'?'admitted_lagna_or_lord_alternatives':null,identity_input:status==='determined'?{policy:POLICY,aspect_policy:a.aspect_policy,reference:d.reference,cells,positions}:null,source_event:{policy:a.source,lagna:L.source,positions:sources},qualification:'Selected whole-sign projection; no inferred total strength or marriage outcome.'}
}
function hora(c,o,L,a){
 if(a.policy!==HORA||!nonblank(a.source))return missing('explicit_geometric_hora_policy_required')
 const S=B.bodyPosition(c,'sun'),sunrise=o.sunrise??c.sunrise
 if(!S||!sunrise||sunrise.axis!==(c.day_axis??'model_day')||!nonblank(sunrise.source))return missing('compatible_solar_position_and_weekday_required')
 const w=E.weekday(c,o)
 if(!w)return missing('enclosing_weekday_required')
 const difference=mod(sub(L.longitude,S.longitude),Q(360)),err=add(L.error,S.error),cells=C.sectors(str(difference),'15',str(err)).indices
 const lords=[...new Set(cells.map(i=>ORDER[(ORDER.indexOf(WEEK[w[0]])+i)%7]))]
 return {status:lords.length===1?'determined':'underdetermined',value:lords.length===1?lords[0]:null,possible:lords,hora_ordinals:cells.map(i=>i+1),difference_deg:str(difference),identity_input:lords.length===1?{policy:HORA,weekday:w[0],cells}:null,source_event:{policy:a.source,lagna:L.source,sun:S.source,weekday:sunrise.source},qualification:'Geometric Hora from Lagna minus Sun, not civil elapsed time or planetary strength.'}
}
function evaluate(c,o,d){
 const L=B.bodyPosition(c,'lagna'),a=d.component==='marriage32_hora'?o.martandaGeometricHora:o.martandaMarriage32
 if(!L||!a||typeof a!=='object'||Array.isArray(a))return missing('compatible_lagna_and_explicit_policy_required')
 return d.component==='marriage32_hora'?hora(c,o,L,a):shuddhi(c,o,d,L,a)
}
module.exports={POLICY,HORA,evaluate}
