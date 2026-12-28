'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs')
const m=M.create('muhurta-martanda')
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const run=(key,x)=>m.evaluate({}, {fields:key,martandaHouse:{source:'synthetic fixture',...x}}).results[key]
for(let a=1;a<=8;a++)for(let b=1;b<=8;b++){
 const r=run('house_kakini',{group_a:a,group_b:b})
 eq(r.a_to_b,(2*a+b)%8);eq(r.b_to_a,(2*b+a)%8)
}
for(let a=1;a<=27;a++)for(let b=1;b<=8;b++){
 const r=run('house_area_residues',{length:a,breadth:b,unit:'hasta'}),z=8*a*b%27
 eq(r.aya_remainder,a*b%8);eq(r.star_remainder,z);eq(r.vyaya_candidates,z===0?[0,3]:[z%8])
}
const expected=[0,0,0,1,1,2,2,3,3,4,4,4,5,5,6,6,7,7,8,8,8,9,9,10,10,11,11]
for(let n=1;n<=27;n++)eq(run('house_star_sign',{house_star_ordinal:n}).value,expected[n-1])
for(let n=0;n<16;n++)eq(run('house_hall_code',{halls:Array.from({length:4},(_,i)=>Boolean(n&1<<i))}).value,n+1)
for(let a=1;a<=12;a++)for(let v=0;v<=8;v++)for(let n=1;n<=4;n++)eq(run('house_name_remainder',{area_count:a,vyaya_count:v,name_syllables:n}).value,(a+v+n)%3)
eq(run('house_hall_code',{}).status,'unavailable')
A.throws(()=>run('house_hall_code',{halls:[1,false,false,false]}));checks++
A.throws(()=>run('house_star_sign',{house_star_ordinal:0}));checks++
A.throws(()=>run('house_area_residues',{length:1.5,breadth:2,unit:'hasta'}));checks++
console.log('PASS '+checks+' Martanda house arithmetic checks')
