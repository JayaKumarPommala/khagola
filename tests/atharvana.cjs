'use strict'
const assert=require('node:assert/strict')
const A=require('../runtime/atharvana.cjs')
const G=require('../runtime/rule-geometry.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const names=['Bava','Bālava','Kaulava','Taitila','Garaja','Vaṇij','Viṣṭi','Kaustubha','Śakuni','Catuṣpada','Nāga']
let counts=Array(11).fill(0)
for(let h=0;h<60;h++){
 const expected=h===0?7:h>=57?h-57+8:(h-1)%7
 for(let w=0;w<7;w++){
  const r=A.evaluate({day:'1/2',phase:{half_tithi_index:h,elongation_deg:String(6*h),tithi_30:Math.floor(h/2)+1}},{fields:['karana','deity','tithi','vara'],sunrise:{start:'0',end:'1',weekday:w,source:'fixture'}}).results
  eq(r.karana.index,expected);eq(r.karana.name,names[expected]);eq(r.tithi.class_index,Math.floor(h/2)%5);eq(r.vara.index,w);eq(r.tithi.siddhartha_match,w===[5,3,2,6,4][Math.floor(h/2)%5])
  eq(r.deity.status,expected===4?'underdetermined':'determined')
 }
 counts[expected]++
}
eq(counts,[8,8,8,8,8,8,8,1,1,1,1])
for(let n=0;n<27;n++)for(let b=0;b<27;b++){
 const r=A.evaluate({nakshatra:{index:n},frame:A.FRAME},{fields:['tara'],natalNakshatra:{index:b,frame:A.FRAME}}).results.tara
 const d=(n-b+27)%27
 eq(r.offset,d);eq(r.triad_index,Math.floor(d/9));eq(r.class_index,d%9);eq(r.traditional_restriction_flag,[0,2,4,6].includes(d%9))
}
eq(A.evaluate({phase:{half_tithi_index:0}},{fields:'karana'}).results.karana.name,'Kaustubha')
eq(A.evaluate({},{fields:'karana'}).results.karana.status,'unavailable')
eq(A.evaluate({},{fields:'yoga'}).results.yoga.reason,'no_formula_established_in_source')
eq(A.evaluate({nakshatra:{index:0},frame:A.FRAME},{fields:'tara',natalNakshatra:{index:0,frame:'other'}}).results.tara.reason,'nakshatra_frame_mismatch')
fail(()=>A.evaluate({phase:{half_tithi_index:60}},{fields:'karana'}))
fail(()=>A.evaluate({phase:{half_tithi_index:0,elongation_deg:'6'}},{fields:'karana'}))
fail(()=>A.evaluate({},{fields:['tara','tara']}))
fail(()=>A.evaluate({},{fields:'unknown'}))
eq(A.metrology('1/603').value,'3000/67')
eq(A.metrology('1','day','nimesha').value,'9720000')
eq(A.metrology('-1/2','day','kala').value,'-13500')
eq(A.metrology('30','truti','muhurta').value,'1')
fail(()=>A.metrology('1','lagadha_kala','kala'))
const sun={start:'-1/4',end:'3/4',weekday:0,source:'fixture'}
eq(G.enclosingVara('0',sun).index,0)
eq(G.enclosingVara('3/4',sun).status,'unavailable')
eq(G.enclosingVara('0',{...sun,end:'3'}).reason,'sunrise_span_exceeds_profile_limit')
eq(G.enclosingVara('0',null).status,'unavailable')
const names15=Array.from({length:15},(_,i)=>String(i))
for(let i=0;i<15;i++)eq(G.proportional(String(i),{start:'0',end:'15'},names15).index,i)
eq(G.proportional('15',{start:'0',end:'15'},names15).status,'unavailable')
const shadow={start:'0',end:'15',crossings:Array.from({length:14},(_,i)=>String(i+1)),source:'fixture',eventsComplete:true}
for(let i=0;i<15;i++)eq(G.shadowBrackets(String(i),shadow,names15).index,i)
eq(G.shadowBrackets('7',{...shadow,crossings:shadow.crossings.map((x,i)=>i===7?'7':x)},names15).abhijit_zero_duration,true)
eq(G.shadowBrackets('7',{...shadow,eventsComplete:false},names15).status,'unavailable')
fail(()=>G.shadowBrackets('1',{...shadow,crossings:shadow.crossings.slice().reverse()},names15))
const geo={latitude:'32.81',declination:'18',declination_mode:'frozen_daily',frame:'fixture',source:'fixture',sine_error_bound:'1/1000000'}
eq(G.gnomon(geo,[3],12).thresholds[0].altitude_relation,'always_below')
eq(G.gnomon({...geo,declination:'20',crossing_angles:true},[3],12).thresholds[0].altitude_relation,'intersects')
eq(G.gnomon({...geo,declination:'18.773756532',sine_error_bound:'1/1000000'},[3],12).status,'underdetermined')
eq(G.gnomon({...geo,latitude:'90',declination:'20'},[96],12).thresholds[0].altitude_relation,'always_above')
eq(G.gnomon({...geo,declination_mode:'continuous'},[3],12).status,'unavailable')
eq(G.gnomon({...geo,sine_error_bound:null},[3],12).status,'unavailable')
eq(A.evaluate({phase:{half_tithi_index:2,elongation_deg:'12',elongation_error_deg:'0'}},{fields:'karana'}).results.karana.status,'determined')
eq(A.evaluate({phase:{half_tithi_index:2,elongation_deg:'12',elongation_error_deg:'1/1000'}},{fields:'karana'}).results.karana.status,'underdetermined')
eq(A.evaluate({phase:{half_tithi_index:0,elongation_deg:'0',elongation_error_deg:'1/1000'}},{fields:'karana'}).results.karana.status,'underdetermined')
eq(A.evaluate({phase:{half_tithi_index:2,elongation_deg:'13',elongation_error_deg:'1/1000'}},{fields:'karana'}).results.karana.status,'determined')
fail(()=>A.evaluate({phase:{half_tithi_index:2,elongation_deg:'13',elongation_error_deg:'-1'}},{fields:'karana'}))
console.log('PASS '+checks+' Atharvana rule and geometry assertions')
