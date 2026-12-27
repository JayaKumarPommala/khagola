'use strict'
// Source-scoped reference for five star-planets, SS I.29–58, II.29–45.
// Port of native-ss optimized/ss_accuracy/planet_rules.py and epoch_rules.py.
// Exact phase and table arithmetic; square roots floored at 30 decimal places.
const F=require('./rational.cjs')
const {createSS,TABLES,jya,inverse}=require('./ss-luminaries.cjs')
const {Q,parse,add,sub,mul,div,mod,abs,cmp,str,floor}=F
const D=1577917828n,MY=4320000n,TURN=Q(360),R=Q(3438)
// The same creation formula used by the native-ss epoch_rules source.
const creationYears=6n*71n*MY+7n*1728000n+27n*MY+1728000n-47400n*360n+1296000n+864000n
const KALI_DAYS=Q(creationYears*D,MY)
const PLANETS=Object.freeze({
 mars:Object.freeze({rev:2296832,aps:204,node:-214,manda:[75,72],sighra:[235,232],beta:90}),
 mercury:Object.freeze({rev:4320000,aps:368,node:-488,sighrocca:17937060,manda:[30,28],sighra:[133,132],beta:120}),
 jupiter:Object.freeze({rev:364220,aps:900,node:-174,manda:[33,32],sighra:[70,72],beta:60}),
 venus:Object.freeze({rev:4320000,aps:535,node:-903,sighrocca:7022376,manda:[12,11],sighra:[262,260],beta:120}),
 saturn:Object.freeze({rev:146568,aps:39,node:-662,manda:[49,48],sighra:[39,40],beta:120})
})
function wrap(x){return mod(x,TURN)}
function rotor(t,rev,kalpa=false){return wrap(mul(add(t,KALI_DAYS),Q(360n*BigInt(rev),D*(kalpa?1000n:1n))))}
function phases(day,body){
 const p=PLANETS[body];if(!p)throw Error('unknown star-planet')
 const t=parse(day)
 return {mean:rotor(t,p.rev),aps:rotor(t,p.aps,true),node:rotor(t,p.node,true),sighrocca:rotor(t,p.sighrocca??4320000)}
}
function isqrt(n){
 if(n<0n)throw Error('negative square root')
 if(n<2n)return n
 let x=1n<<BigInt(Math.ceil(n.toString(2).length/2))
 for(;;){const y=(x+n/x)/2n;if(y>=x)return x;x=y}
}
function sqrt(x){const s=10n**30n;return Q(isqrt(floor(mul(x,Q(s*s)))),s)}
function correction(pos,reference,ends,kind,table){
 const arg=wrap(sub(reference,pos)),j=jya(arg,table),k=jya(add(arg,Q(90)),table)
 const circle=add(Q(ends[0]),mul(Q(ends[1]-ends[0]),div(abs(j),R)))
 const b=div(mul(j,circle),TURN),c=div(mul(k,circle),TURN)
 if(kind==='manda')return {equation:inverse(b,table),arg,circle}
 const side=add(R,c);if(cmp(side,Q(0))<=0)throw Error('invalid sighra triangle')
 const h=sqrt(add(mul(side,side),mul(b,b)))
 return {equation:inverse(div(mul(b,R),h),table),arg,circle,h}
}
function create(witness){
 const lum=createSS(witness),table=TABLES[witness]
 function trace(day,body){
  const p=PLANETS[body];if(!p)throw Error('unknown star-planet')
  const phase=phases(day,body),{mean:L,aps:A,node:N,sighrocca:C}=phase
  const s1=correction(L,C,p.sighra,'sighra',table),l1=add(L,div(s1.equation,Q(2)))
  const m1=correction(l1,A,p.manda,'manda',table),l2=add(l1,div(m1.equation,Q(2)))
  const m2=correction(l2,A,p.manda,'manda',table),l3=add(L,m2.equation)
  const s2=correction(l3,C,p.sighra,'sighra',table),longitude=wrap(add(l3,s2.equation))
  const inner=p.sighrocca!=null,correctedNode=wrap(inner?sub(N,m2.equation):add(N,s2.equation))
  const latitude=div(mul(jya(sub(inner?C:longitude,correctedNode),table),Q(p.beta,60)),s2.h)
  return {phase,longitude,latitude,correctedNode,stages:[s1.equation,m1.equation,m2.equation,s2.equation],hypotenuse:s2.h}
 }
 return {trace,luminaries:lum,phases}
}
module.exports={create,PLANETS,phases,rotor,KALI_DAYS,isqrt}
