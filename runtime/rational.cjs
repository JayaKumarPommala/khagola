'use strict'
// Research/event-boundary exact arithmetic; not SVM words.
function Q(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('zero denominator');if(d<0n){n=-n;d=-d}let a=n<0n?-n:n,b=d;while(b)[a,b]=[b,a%b];return [n/a,d/a]}
function parse(x){if(Array.isArray(x))return Q(...x);if(typeof x==='number'&&!Number.isSafeInteger(x))throw Error('use exact rational string');const m=String(x).match(/^(-?\d+)(?:\/(\d+))?$/);if(!m)throw Error('expected exact integer or fraction');return Q(m[1],m[2]??1)}
const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>Q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0])
const cmp=(a,b)=>{const z=a[0]*b[1]-b[0]*a[1];return z<0n?-1:z>0n?1:0}
function floor(a){const [n,d]=a;return n/d-(n%d<0n?1n:0n)}
const mod=(a,b)=>sub(a,mul(Q(floor(div(a,b))),b)),abs=a=>Q(a[0]<0n?-a[0]:a[0],a[1]),str=a=>a[1]===1n?String(a[0]):a.join('/')
const F={Q,parse,add,sub,mul,div,cmp,floor,mod,abs,str}
module.exports=F
