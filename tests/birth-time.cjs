'use strict'
const assert=require('node:assert/strict')
const L=require('../runtime/lagadha.cjs')
const {instant,jdn}=require('../runtime/birth-time.cjs')
let count=0
function eq(a,b){assert.deepEqual(a,b);count++}
function throws(f){assert.throws(f);count++}
const E='2000-01-01T06:00:00Z',earth={latitude:23.18,longitude:75.78}
const api=L.create({epoch:E})
function birth(dateTime,opts={}){return api.birth({birth:{dateTime,...opts},earth})}
eq(jdn(2000n,1n,1n).toString(),'2451545')
eq(jdn(1582n,10n,4n,'julian')+1n,jdn(1582n,10n,15n,'gregorian'))
eq(jdn(0n,2n,29n).toString(),'1721119')
eq(birth('2000-01-01T11:30:00+05:30').layers.earth.reference_day,'0')
eq(birth('2000-01-01T11:30:00',{timeZone:'Asia/Kolkata'}).layers.earth.reference_day,'0')
eq(birth('2000-01-01T00:00:00Z').layers.earth.reference_day,'-1/4')
eq(birth('2000-01-01T06:00:00.125Z').layers.earth.reference_day,'1/691200')
eq(birth('1999-12-19T06:00:00Z',{calendar:'julian'}).layers.earth.reference_day,'0')
eq(api.birth({date:'2000-01-01',time:'11:30:00+05:30',earth}).panchanga.vara,'Saturday')
eq(api.birth({dateTime:'2000-01-01T11:03:07.2',clock:'local_mean',earth}).layers.earth.reference_day,'0')
eq(birth('2000-01-01T06:00:00Z').layers.earth.time.utc_julian_date,'9806179/4')
eq(birth('2000-01-01T06:00:00Z').layers.earth.calendar.intercalation.lunation_start_julian_date,'9806179/4')
eq(birth('2000-01-01T06:00:00Z').layers.earth.calendar.intercalation.solar_ingress_julian_dates,['9806179/4'])
const a=birth('2024-11-03T01:30:00-04:00',{timeZone:'America/New_York'})
const b=birth('2024-11-03T01:30:00-05:00',{timeZone:'America/New_York'})
eq(a.layers.earth.time.birth.clock_basis,'explicit_utc_offset')
eq(b.layers.earth.reference_day!==a.layers.earth.reference_day,true)
throws(()=>birth('2024-11-03T01:30:00',{timeZone:'America/New_York'}))
throws(()=>birth('2024-03-10T02:30:00',{timeZone:'America/New_York'}))
throws(()=>birth('2024-01-01T00:00:00-04:00',{timeZone:'America/New_York'}))
throws(()=>birth('2024-02-30T06:00:00Z'))
throws(()=>birth('2024-01-01T00:00:00'))
throws(()=>L.create({}).birth({birth:'2000-01-01T06:00:00Z',earth,epoch:null}))
throws(()=>api.birth({birth:'2000-01-01T06:00:00Z',earth:{latitude:91,longitude:0}}))
// Explicit signed astronomical year and proleptic date support.
eq(instant({dateTime:'-000001-01-01T00:00:00Z'}).weekday.length>0,true)
const ceil=(a,b)=>Math.ceil(a/b)
let adhika=0
for(let i=-248;i<248;i++){
 const d=L.event('month',i),ic=L.intercalation(d)
 const expected=ceil(30*(i+1),31)-ceil(30*i,31)
 eq(ic.solar_ingresses,expected)
 eq(ic.adhika,expected===0)
 eq(ic.lunation_start_day,d)
 eq(ic.lunation_end_day,L.event('month',i+1))
 if(ic.adhika)adhika++
}
eq(adhika,16)
eq(L.intercalation('27450/31').amanta,'Adhika Shravana')
eq(L.intercalation('915').amanta,'Shravana')
eq(L.intercalation('55815/31').amanta,'Adhika Magha')
eq(L.intercalation(1830).whole_surplus_lunations,2)
eq(L.intercalation(1830).solar_months_elapsed,'60')
eq(L.intercalation(1830).lunar_months_elapsed,'62')
console.log('PASS '+count+' birth-time/intercalation assertions')
