'use strict'
const assert=require('node:assert/strict'),{model,run,compile}=require('../compiler/svm.cjs')
const rotors=[["Sun",4320000,0],["Moon",57753336,0],["Mars",2296832,0],["Mercury mean",4320000,0],["Mercury sighrocca",17937060,0],["Jupiter",364220,0],["Venus mean",4320000,0],["Venus sighrocca",7022376,0],["Saturn",146568,0],["Lunar apsis",488203,9000],["Rahu",-232238,18000],["Solar apsis",387,7713],["Mars apsis",204,12996],["Mercury apsis",368,22032],["Jupiter apsis",900,17100],["Venus apsis",535,7965],["Saturn apsis",39,23661],["Mars node",-214,4014],["Mercury node",-488,2088],["Jupiter node",-174,7974],["Venus node",-903,6003],["Saturn node",-662,10062]]
function checks(model,run,compile,rotors,eq){
 function ratio(out,i,n,d){const a=BigInt(out[i]),b=BigInt(out[i+1]);eq(a*d,((n%d+d)%d)*b);eq(a>=0n&&a<b,true);}
 const l=model("lagadha"),s=model("surya-siddhanta");
 for(const [n,d] of [[0n,1n],[1830n,1n],[-1n,2n],[915n,62n],[7320n,1n],[181194542453n,100000n]]){
  const x=run(l,[n,d]);eq(x.status,0);
  for(const [i,r] of [[0,5n],[2,67n],[4,62n]])ratio(x.output,i,n*r,1830n*d);
  const y=run(s,[n,d]);eq(y.status,0);
  rotors.forEach(([,r,o],i)=>{const p=i<11?1577917828n:1577917828000n;ratio(y.output,i*2,n*BigInt(r)*36000n+BigInt(o)*p*d,p*d*36000n);});
 }
 for(let n=-1830n;n<=1830n;n++){const x=run(l,[n,1n]);eq(x.status,0);ratio(x.output,4,n*62n,1830n);}
 eq(run(l,[1,0]).status,1);eq(run(s,["1","9223372036854775807"]).status,2);eq(run(l,[1,1],{limit:1}).status,3);
 const legacy=compile(["kalachakra.kha"]);eq(legacy.version,"svm-ir-0.1");
 const k=run(legacy,["30","1","0","1","0","0","0","0","0","1"]);eq(k.status,0);eq(k.output[0],"10");
}
let count=0;checks(model,run,compile,rotors,(a,b)=>{assert.equal(a,b);count++});console.log('PASS '+count+' assertions')
