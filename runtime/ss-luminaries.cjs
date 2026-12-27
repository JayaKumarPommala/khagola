'use strict'
// Research reference arithmetic, outside the checked 64-bit SVM.
// Port of native-ss optimized/ss_accuracy/{exact,epoch_rules,planet_rules}.py
// SS I.29–58, II.17–45. No modern ephemeris or fitted constants.
const D=1577917828n,R=3438n
const TABLES=Object.freeze({
 GRETIL_NUMBER_WORDS:Object.freeze([0,225,449,671,890,1105,1315,1520,1719,1910,2093,2267,2431,2585,2728,2859,2978,3084,3179,3256,3321,3372,3401,3431,3438]),
 RANGANATHA_RECURRENCE:Object.freeze([0,225,449,671,890,1105,1315,1520,1719,1910,2093,2267,2431,2585,2728,2859,2978,3084,3177,3256,3321,3372,3409,3431,3438])
})
function Q(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('zero denominator');if(d<0n){n=-n;d=-d}let a=n<0n?-n:n,b=d;while(b)[a,b]=[b,a%b];return [n/a,d/a]}
function parse(x){if(Array.isArray(x))return Q(...x);if(typeof x==='number'&&!Number.isSafeInteger(x))throw Error('use exact rational string');const m=String(x).match(/^(-?\d+)(?:\/(\d+))?$/);if(!m)throw Error('expected exact integer or fraction');return Q(m[1],m[2]??1)}
const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>Q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0])
const cmp=(a,b)=>{const z=a[0]*b[1]-b[0]*a[1];return z<0n?-1:z>0n?1:0}
function floor(a){const [n,d]=a;return n/d-(n%d<0n?1n:0n)}
const mod=(a,b)=>sub(a,mul(Q(floor(div(a,b))),b)),abs=a=>Q(a[0]<0n?-a[0]:a[0],a[1]),str=a=>a[1]===1n?String(a[0]):a.join('/')
const F={Q,parse,add,sub,mul,div,cmp,floor,mod,abs,str}
const STEP=Q(15,4),TURN=Q(360),HALF=Q(180)
function jya(a,table){const u=mod(a,TURN),v=mod(u,HALF),f=cmp(v,Q(90))>0?sub(HALF,v):v;const i=Math.min(23,Number(floor(div(f,STEP))));const y=add(Q(table[i]),mul(div(sub(f,mul(Q(i),STEP)),STEP),Q(table[i+1]-table[i])));return cmp(u,HALF)>0?Q(-y[0],y[1]):y}
function inverse(y,table){const a=abs(y);if(cmp(a,Q(R))>0)throw Error('jyā outside radius');const i=table.findIndex((v,k)=>k>0&&cmp(a,Q(v))<=0)-1;const z=mul(STEP,add(Q(i),div(sub(a,Q(table[i])),Q(table[i+1]-table[i]))));return y[0]<0n?Q(-z[0],z[1]):z}
const bodies={sun:{rev:4320000n,aps:387n,den:1000n*D,origin:Q(7713,100),p:14},moon:{rev:57753336n,aps:488203n,den:D,origin:Q(90),p:32}}
function lum(t,b,table){
 const mean=mul(t,Q(360n*b.rev,D)),aps=add(b.origin,mul(t,Q(360n*b.aps,b.den)))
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
 return {id:'surya-siddhanta-tabular-luminaries',witness,frame:'native_nirayana',axis:'KALI_CIVIL_AHARGANA',positions,
  streams:{
   ingress:{spacing:Q(30),angle:t=>lum(t,bodies.sun,table).trueUnwrapped,speed:S},
   conjunction:{spacing:TURN,angle:t=>{const p=positions(t);return sub(p.moon.trueUnwrapped,p.sun.trueUnwrapped)},speed:E}
  }}
}
module.exports={F,createSS,TABLES}
