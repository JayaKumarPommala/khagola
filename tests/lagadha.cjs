'use strict'
const assert=require('node:assert/strict')
const a=require('../runtime/lagadha.cjs')
const NAK='Dhanishtha Shatabhishaj Purva_Bhadrapada Uttara_Bhadrapada Revati Ashvini Bharani Krittika Rohini Mrigashirsha Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Svati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana'.split(' ')
const MONTH='Magha Phalguna Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashvina Karttika Margashirsha Pausha'.split(' ')
const RTU='Shishira Vasanta Grishma Varsha Sharad Hemanta'.split(' ')
let checks=0
function eq(x,y){assert.deepEqual(x,y);checks++}
const mod=(x,y)=>(x%y+y)%y,fl=(x,y)=>(x-mod(x,y))/y
function f(x,y=1n){x=BigInt(x);y=BigInt(y);let u=mod(x,y),v=y;while(u){[u,v]=[v%u,u]}return y/v===1n?String(x/v):x/v+'/'+y/v}
function state(n,d){const x=BigInt(n),y=BigInt(d),ti=fl(62n*x,61n*y),nt=fl(62n*(x+y),61n*y),lm=fl(62n*x,1830n*y),mk=mod(lm,62n),mn=603n*x,sn=9n*x,md=610n*y,sd=122n*y;let z=mod(x,366n*y);if(z>366n*y-z)z=366n*y-z
return {day:f(x,y),yuga:Number(fl(x,1830n*y)),year:Number(fl(x,366n*y)),day_in_yuga:f(mod(x,1830n*y),y),ayana:mod(fl(x,183n*y),2n)?'Dakshina':'Uttara',rtu:RTU[Number(mod(fl(x,61n*y),6n))],lunar_month_index:Number(lm),amanta:(mk===30n||mk===61n?'Adhika ':'')+MONTH[Number(mod(mk-(mk>30n?1n:0n),12n))],paksha:mod(ti,30n)<15n?'Shukla':'Krishna',tithi:Number(mod(ti,15n)+1n),tithi_30:Number(mod(ti,30n)+1n),tithi_fraction:f(mod(62n*x,61n*y),61n*y),half_tithi_index:Number(fl(124n*x,61n*y)),moon_nak:NAK[Number(mod(fl(mn,md),27n))],moon_nak_fraction:f(mod(mn,md),md),sun_nak:NAK[Number(mod(fl(sn,sd),27n))],sun_nak_fraction:f(mod(sn,sd),sd),elongation_deg:f(360n*mod(62n*x,1830n*y),1830n*y),moon_deg_from_epoch:f(360n*mod(67n*x,1830n*y),1830n*y),sun_deg_from_epoch:f(360n*mod(5n*x,1830n*y),1830n*y),daylight_muhurta:f(732n*y+2n*z,61n*y),night_muhurta:f(1098n*y-2n*z,61n*y),skipped_tithi:nt-ti>1n?[Number(mod(ti+1n,30n)+1n)]:[],repeated_tithi:nt===ti,repeated_nak:fl(mn,md)===fl(603n*(x+y),md)}}
let skips=0,repeats=0
for(let i=0;i<=7320;i++){const x=a.state(i);eq(x,state(i,1));if(i<1830){skips+=x.skipped_tithi.length;repeats+=Number(x.repeated_nak);eq(x.repeated_tithi,false)}}
eq(skips,30);eq(repeats,21)
for(const [n,d] of [[-1,2],[-1831,1],[915,62],[61,124],[183,2],[1830,1],[7321,3]])eq(a.state(n+'/'+d),state(n,d))
for(let P=0;P<124;P++){const p=BigInt(P),b=mod(73n*p,124n),bp=mod(94n*p,124n),s=mod(11n*p,124n),h=mod(fl(p,9n)+7n*mod(p,9n)+62n*mod(fl(p,9n),2n)+62n*mod(p,2n),124n);eq(a.bhamsa(P),[Number(s),Number(b)]);eq(a.parvanEnd(P),{day:Number(fl(915n*p,62n)),bhaga:Number(bp),instant:f(915n*p,62n)});eq(a.navaka(P).rising_parts,Number(mod(h-94n*p,124n)))
for(let t=0;t<15;t++){const ti=BigInt(t),e=15n*p+ti,moon=603n*e,sun=9n*e,ms=610n*fl(moon,620n),x=a.positions(P,t);eq(x.instant,f(61n*e,62n));eq(x.sun_sector,f(sun,124n));eq(x.moon_sector,f(moon,620n));eq(x.sun_amsa,f(mod(sun,124n)));eq(x.moon_amsa,f(mod(moon,620n),5n));eq(x.moon_nak,NAK[Number(mod(fl(moon,620n),27n))]);eq(x.mnemonic,NAK[Number(mod(5n+5n*mod(b+11n*ti-1n,27n),27n))]);eq(x.exact_start,f(ms,603n));eq(x.exact_kala,Number(mod(ms,603n)));eq(x.shortcut_kala,Number(mod(19n*fl(b,8n)-73n*mod(b,8n)+7n*ti,603n)));eq(x.tithi_end_parts,Number(mod(94n*p-2n*ti,124n)));eq(x.solar_nak_start,f(122n*fl(sun,124n),9n))}}
eq(a.auditData().length,1860)
for(const [length,total,four] of [[4758,2167,761],[4764,2149,755]]){const r=a.scan(length);eq(r.length,total);eq(r.filter(x=>x.internal_boundaries===3).length,four)}
eq(a.extras(-1,7320).length,8);eq(a.completeExtraMonths(0,1830).length,2)
eq(a.interval('27450/31','27450/31').starts,0)
eq(a.interval('27450/31','28365/31').complete,1)
eq(a.event('half_tithi',3720),'1830');eq(a.event('tithi',1860),'1830')
eq(a.metrology(12,'half_tithi','civil_day'),'183/31')
eq(a.metrology(12,'pada_of_day','civil_day'),'3')
eq(a.correctedClock(1830,true),null);eq(a.correctedClock(1831,true),'1830');eq(a.correctedClock(1830,false),'1830')
eq(a.observation(29,null).eligible,null);eq(a.observation(28,null).eligible,false);eq(a.observation(29,'just_after').eligible,true)
eq(a.daylightExample(54).exact_daylight_muhurta,a.daylight(a.event('parvan',54)))
eq(a.siderealRounding(366).floor_error,'0');eq(a.parvanEntryAudit(1).exact_threshold_parts,'603/5')
eq(a.mnemonicRegister().length,27);eq(a.specialDays().rtu.length,30)
eq(a.yugaConstants().tithis,1860)
console.log('PASS '+checks+' Lagadha reference assertions')
