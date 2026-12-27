'use strict'
// Research reference arithmetic, outside the checked 64-bit SVM.
// Port of native-ss optimized/ss_accuracy/{exact,epoch_rules,planet_rules}.py
// SS I.29–58, II.17–45. No modern ephemeris or fitted constants.
const D=1577917828n,R=3438n
const TABLES=Object.freeze({
 GRETIL_NUMBER_WORDS:Object.freeze([0,225,449,671,890,1105,1315,1520,1719,1910,2093,2267,2431,2585,2728,2859,2978,3084,3179,3256,3321,3372,3401,3431,3438]),
 RANGANATHA_RECURRENCE:Object.freeze([0,225,449,671,890,1105,1315,1520,1719,1910,2093,2267,2431,2585,2728,2859,2978,3084,3177,3256,3321,3372,3409,3431,3438])
})
const F=require('./rational.cjs')
const {Q,parse,add,sub,mul,div,cmp,floor,mod,abs,str}=F
const STEP=Q(15,4),TURN=Q(360),HALF=Q(180)
function jya(a,table){const u=mod(a,TURN),v=mod(u,HALF),f=cmp(v,Q(90))>0?sub(HALF,v):v;const i=Math.min(23,Number(floor(div(f,STEP))));const y=add(Q(table[i]),mul(div(sub(f,mul(Q(i),STEP)),STEP),Q(table[i+1]-table[i])));return cmp(u,HALF)>0?Q(-y[0],y[1]):y}
function inverse(y,table){const a=abs(y);if(cmp(a,Q(R))>0)throw Error('jyā outside radius');const i=table.findIndex((v,k)=>k>0&&cmp(a,Q(v))<=0)-1;const z=mul(STEP,add(Q(i),div(sub(a,Q(table[i])),Q(table[i+1]-table[i]))));return y[0]<0n?Q(-z[0],z[1]):z}
const bodies={sun:{rev:4320000n,aps:387n,den:1000n*D,origin:Q(7713,100),p:14},moon:{rev:57753336n,aps:488203n,den:D,origin:Q(90),p:32}}
function phasePair(t,b){return {mean:mul(t,Q(360n*b.rev,D)),aps:add(b.origin,mul(t,Q(360n*b.aps,b.den)))}}
function lum(t,b,table){
 const {mean,aps}=phasePair(t,b)
 const j=jya(sub(aps,mean),table),circ=sub(Q(b.p),div(abs(j),Q(3n*R)))
 const correction=inverse(div(mul(j,circ),TURN),table)
 return {mean,aps,correction,trueUnwrapped:add(mean,correction)}
}
function createSS(witness){
 if(!Object.hasOwn(TABLES,witness))throw Error('explicit supported textual witness required')
 const table=TABLES[witness]
 // Global Lipschitz certificate: |d(jya)/d(angle)| <= 60. Inverse
 // only uses the first two segments (max bhuj < 306 < 449), each >=224.
 // |d(correction)/d(anomaly)| <= p*60/360 * (15/4)/224 < 1/10.
 // Thus true speed >= meanRate - |apsRate-meanRate|/10.
 // Relative elongation lower bound = moon lower - sun upper > 0.
 if(table.some((v,i)=>i&&(v<=table[i-1]||v-table[i-1]>225))||table[1]<224||table[2]-table[1]<224||table[2]<306)throw Error('table fails slope certificate')
 const speed=b=>{const v=Q(360n*b.rev,D),a=Q(360n*b.aps,b.den),e=div(abs(sub(a,v)),Q(10));if(cmp(Q(b.p*60*15,360*4*224),Q(1,10))>=0)throw Error('correction slope bound failed');return [sub(v,e),add(v,e)]}
 const S=speed(bodies.sun),M=speed(bodies.moon),E=[sub(M[0],S[1]),sub(M[1],S[0])]
 if(cmp(S[0],Q(0))<=0||cmp(E[0],Q(0))<=0)throw Error('monotone certificate failed')
 function positions(t){t=parse(t);const s=lum(t,bodies.sun,table),m=lum(t,bodies.moon,table);return {sun:s,moon:m}}
 function geometry(t,ayanaSign){
  if(ayanaSign!==1&&ayanaSign!==-1)throw Error('explicit ayana sign required')
  t=parse(t);const p=positions(t),phase=mod(mul(t,Q(360n*600n,D)),TURN)
  const bhuja=sub(Q(90),abs(sub(mod(add(phase,Q(90)),TURN),Q(180))))
  const ayana=mul(bhuja,Q(3*ayanaSign,10)),node=mod(add(Q(180),mul(t,Q(-360n*232238n,D))),TURN)
  const sun=mod(add(p.sun.trueUnwrapped,ayana),TURN),moon=mod(add(p.moon.trueUnwrapped,ayana),TURN)
  const beta=mul(jya(sub(p.moon.trueUnwrapped,node),table),Q(270,3438*60))
  const decl=a=>inverse(mul(jya(a,table),Q(1397,3438)),table)
  return {sun,moon,moonLatitude:beta,sunDeclination:decl(sun),moonDeclination:add(decl(moon),beta),ayana,node,meanSun:mod(add(p.sun.mean,ayana),TURN),obliquity:inverse(Q(1397),table)}
 }
 return {id:'surya-siddhanta-tabular-luminaries',witness,geometry,phases:t=>{t=parse(t);return {sun:phasePair(t,bodies.sun),moon:phasePair(t,bodies.moon)}},frame:'native_nirayana',axis:'KALI_CIVIL_AHARGANA',positions,
  streams:{
   ingress:{spacing:Q(30),angle:t=>lum(t,bodies.sun,table).trueUnwrapped,speed:S},
   conjunction:{spacing:TURN,angle:t=>{const p=positions(t);return sub(p.moon.trueUnwrapped,p.sun.trueUnwrapped)},speed:E}
  }}
}
module.exports={F,createSS,TABLES,jya,inverse}
