'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs')
const m=M.create('muhurta-dipaka'),frame='conventional_equal_sidereal'
let checks=0
const eq=(a,b)=>{A.deepEqual(a,b);checks++}
const horse=['head','head','head','mouth','mouth','mouth',...Array(5).fill('heart'),...Array(8).fill('feet'),...Array(4).fill('tail'),...Array(4).fill('back')]
for(let i=0;i<27;i++)for(let j=0;j<27;j++){
 const c={frame,nakshatra:{index:j},longitudes:{sun:`${40*i+1}/3`,moon:`${40*j+1}/3`}},off=(j-i+27)%27
 const a=m.evaluate(c,{fields:['tara_ordinal','tara_raw_exclusion'],natalNakshatra:{index:i,frame}}).results
 eq(a.tara_ordinal.value,off%9+1);eq(a.tara_raw_exclusion.raw_match,[2,4,6].includes(off%9))
 eq(m.evaluate({...c,activity:{id:'travel'}},{fields:'travel_yoga_remainder'}).results.travel_yoga_remainder.value,(off+1)%7)
 eq(m.evaluate({...c,activity:{id:'horse_rite'}},{fields:'horse_cakra_sector'}).results.horse_cakra_sector.value,horse[off])
}
for(let j=0;j<27;j++){
 const c={frame,nakshatra:{index:j}}
 eq(m.evaluate({...c,activity:{id:'marriage'}},{fields:'marriage_nakshatra_match'}).results.marriage_nakshatra_match.raw_match,[3,4,9,11,12,14,16,18,20,25,26].includes(j))
 eq(m.evaluate({...c,activity:{id:'bridal_entry'}},{fields:'bridal_entry_nakshatra_match'}).results.bridal_entry_nakshatra_match.raw_match,[0,3,4,7,9,11,12,13,14,16,18,20,21,22,25,26].includes(j))
}
for(let h=0;h<60;h++){
 const c={phase:{half_tithi_index:h,tithi_30:Math.floor(h/2)+1},activity:{id:'marriage'}}
 const a=m.evaluate(c,{fields:['marriage_rikta_exclusion','marriage_vishti_exclusion']}).results
 eq(a.marriage_rikta_exclusion.raw_match,Math.floor(h/2)%5===3);eq(a.marriage_vishti_exclusion.raw_match,h>0&&h<57&&h%7===0)
}
const c={frame,nakshatra:{index:0}}
eq(m.evaluate(c,{fields:'tara_ordinal'}).results.tara_ordinal.status,'unavailable')
eq(m.evaluate(c,{fields:'tara_ordinal',natalNakshatra:{index:0,frame:'tropical'}}).results.tara_ordinal.status,'unavailable')
A.throws(()=>m.evaluate(c,{fields:'tara_ordinal',natalNakshatra:{index:27,frame}}));checks++
const s=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':'tara_ordinal'},ruleInputs:{'muhurta-dipaka':{natalNakshatra:{index:0,frame}}},ruleContext:{ruleIdentities:true}})
const r=R.evaluateContext(c,s);eq(r.rulesByProvider['muhurta-dipaka'].results.tara_ordinal.value,1);eq(r.ruleIdentitiesByProvider['muhurta-dipaka'].tara_ordinal.dependencies,['natal_nakshatra','nakshatra'])
console.log('PASS '+checks+' Dipaka cycle and raw membership checks')
