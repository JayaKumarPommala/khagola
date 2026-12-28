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
const frame='conventional_equal_sidereal'
for(let n=0;n<27;n++){
 const c={frame,nakshatra:{index:n},activity:{id:'house_building'}}
 eq(m.evaluate(c,{fields:'house_building_nakshatra_match'}).results.house_building_nakshatra_match.raw_match,[3,4,7,11,12,13,14,16,20,22,23,25,26].includes(n))
 eq(m.evaluate({...c,activity:{id:'sacred_fire'}},{fields:'sacred_fire_nakshatra_match'}).results.sacred_fire_nakshatra_match.raw_match,[2,3,4,7,11,15,17,20,25,26].includes(n))
 for(let i=0;i<27;i++){
  const z={...c,activity:{id:'house_entry'},longitudes:{sun:`${40*i+1}/3`,moon:`${40*n+1}/3`}}
  const r=m.evaluate(z,{fields:['house_entry_solar_relative_exclusion','house_entry_additional_solar_relative_exclusion']}).results
  const off=(n-i+27)%27
  eq(r.house_entry_solar_relative_exclusion.raw_match,[3,4,5,6,14,15,16,17,22,23,24,25,26].includes(off))
  eq(r.house_entry_additional_solar_relative_exclusion.raw_match,off<=4||off>=13&&off<=20)
 }
}
for(let t=0;t<30;t++)for(let w=0;w<7;w++){
 const z={day:'1/2',phase:{half_tithi_index:t*2,tithi_30:t+1},sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'},activity:{id:'pillar_raising'}}
 const r=m.evaluate(z,{fields:['house_pillar_rikta_exclusion','house_pillar_weekday_exclusion']}).results
 eq(r.house_pillar_rikta_exclusion.raw_match,t%5===3);eq(r.house_pillar_weekday_exclusion.raw_match,w===0||w===2)
}
const kal=M.create('muhurta-kalpadruma').evaluate({},{}).results
eq(kal.samvatsara_opening_names.value.length,10);eq(kal.regional_year_remainder.reason,'edition_collation_pending')
const R=require('../runtime/rules.cjs')
const sel=R.select({rules:'muhurta-martanda',ruleFields:'house_entry_solar_relative_exclusion',ruleContext:{activity:{id:'house_entry'},ruleIdentities:true}})
const id=R.evaluateContext({frame,longitudes:{sun:'0',moon:'40'},nakshatra:{index:3}},sel).ruleIdentitiesByProvider['muhurta-martanda'].house_entry_solar_relative_exclusion
eq(id.dependencies,['sun_nakshatra','nakshatra','activity_id']);eq(id.value,true)

console.log('PASS '+checks+' Martanda house arithmetic checks')
