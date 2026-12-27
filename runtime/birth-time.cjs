'use strict'
// Exact civil-calendar bridge. Astronomical years: 0 = 1 BCE.
// No historical epoch is assumed. UI supplies an offset or a named zone.
const DAY=86400000n
function floor(a,b){let q=a/b;if(a%b<0n)q--;return q}
function mod(a,b){return a-floor(a,b)*b}
function reduce(n,d){if(d<=0n)throw Error('positive denominator required');let a=mod(n,d),b=d;while(a)[a,b]=[b%a,a];return [n/b,d/b]}
function text(n,d=1n){const a=reduce(n,d);return a[1]===1n?String(a[0]):a.join('/')}
function rational(v){if(typeof v==='number'&&Number.isInteger(v)&&!Number.isSafeInteger(v))throw Error('unsafe integer; use an exact string');if(typeof v!=='number'&&typeof v!=='string'&&typeof v!=='bigint')throw Error('coordinate required');const a=String(v).match(/^(-?)(\d+)(?:\.(\d+)|\/(\d+))?$/);if(!a)throw Error('invalid coordinate');const sign=a[1]?-1n:1n;return reduce(sign*BigInt(a[2]+(a[3]||'')),a[3]?10n**BigInt(a[3].length):BigInt(a[4]||'1'))}
function leap(y,c){return y%4n===0n&&(c==='julian'||y%100n!==0n||y%400n===0n)}
function jdn(y,m,d,calendar='gregorian'){
 if(!['gregorian','julian'].includes(calendar))throw Error('calendar must be gregorian or julian')
 if(y< -100000n||y>100000n||m<1n||m>12n)throw Error('date outside supported civil range')
 const lens=[31,leap(y,calendar)?29:28,31,30,31,30,31,31,30,31,30,31]
 if(d<1n||d>BigInt(lens[Number(m)-1]))throw Error('invalid calendar date')
 const a=floor(14n-m,12n),yy=y+4800n-a,mm=m+12n*a-3n
 let result=d+floor(153n*mm+2n,5n)+365n*yy+floor(yy,4n)
 return calendar==='julian'?result-32083n:result-floor(yy,100n)+floor(yy,400n)-32045n
}
function parts(value,calendar='gregorian'){
 if(typeof value!=='string')throw Error('dateTime must be a string')
 const a=value.match(/^([+-]?\d{4,6})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:\d{2})?$/)
 if(!a)throw Error('dateTime must use ISO date/time, optionally Z or +/-HH:MM; milliseconds at most')
 const [year,month,day,hour,minute,second]=a.slice(1,7).map(x=>BigInt(x||'0'))
 if(hour>23n||minute>59n||second>59n)throw Error('invalid clock time (leap seconds unsupported)')
 const milli=BigInt((a[7]||'').padEnd(3,'0')),jd=jdn(year,month,day,calendar)
 const ms=((hour*60n+minute)*60n+second)*1000n+milli
 return {year,month,day,hour,minute,second,milli,jd,ms,offset:a[8]??null}
}
function offsetMinutes(s){if(s==='Z')return 0n;const a=s.match(/^([+-])(\d{2}):(\d{2})$/);if(!a||Number(a[2])>23||Number(a[3])>59||s==='-00:00')throw Error('invalid UTC offset');return (a[1]==='-'?-1n:1n)*(BigInt(a[2])*60n+BigInt(a[3]))}
function zoneOffset(p,zone,calendar,explicit=null){
 // IANA timezone support for modern dates; ancient civil offsets must be explicit.
 if(calendar!=='gregorian'||p.year<1900n||p.year>2099n)throw Error('named zones supported for Gregorian 1900–2099; supply explicit offset or local_mean otherwise')
 const wall=Number((p.jd-2440588n)*DAY+p.ms)
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
 function local(t){
  const x=Object.fromEntries(formatter.formatToParts(new Date(t)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]))
  return Number((jdn(BigInt(x.year),BigInt(x.month),BigInt(x.day))-2440588n)*DAY)+(Number(x.hour)*3600+Number(x.minute)*60+Number(x.second))*1000+Number(p.milli)
 }
 // Collect nearby possible offsets, verify candidate wall times. DST folds/gaps fail closed.
 const offsets=new Set()
 for(let h=-48;h<=48;h+=6){const t=wall+h*3600000;offsets.add(local(t)-t)}
 const candidates=[...offsets].filter(o=>local(wall-o)===wall)
 if(explicit!==null){if(!candidates.includes(Number(explicit)))throw Error('UTC offset disagrees with named zone');return explicit}
 if(candidates.length!==1)throw Error(candidates.length?'ambiguous local time; supply explicit UTC offset':'nonexistent local time; supply valid civil time')
 return BigInt(candidates[0])
}
function instant(spec,earth={}){
 if(typeof spec==='string')spec={dateTime:spec}
 if(!spec||typeof spec!=='object')throw Error('time specification required')
 const calendar=spec.calendar??'gregorian',p=parts(spec.dateTime,calendar),clock=spec.clock??'civil'
 const wall=p.jd*DAY+p.ms
 let n,d,basis
 if(clock==='local_mean'){
  if(p.offset||spec.timeZone)throw Error('local_mean clock cannot have UTC offset or timeZone')
  const [ln,ld]=rational(earth.longitude)
  if(ln< -180n*ld||ln>180n*ld)throw Error('longitude outside range')
  const r=reduce(wall*360n*ld-ln*DAY,360n*ld);[n,d]=r;basis='local_mean_solar_time'
 }else if(clock==='civil'){
  if(p.offset){
   const off=offsetMinutes(p.offset)*60000n
   if(spec.timeZone)zoneOffset(p,spec.timeZone,calendar,off)
   n=wall-off;d=1n;basis='explicit_utc_offset'
  }else if(spec.timeZone){n=wall-zoneOffset(p,spec.timeZone,calendar);d=1n;basis='iana_zone'}
  else throw Error('birth civil time requires UTC offset or timeZone; geographic longitude alone does not identify civil time')
 }else throw Error('clock must be civil or local_mean')
 return {n,d,calendar,basis,weekday:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][Number(mod(p.jd,7n))],local_jdn:String(p.jd),dateTime:spec.dateTime,timeZone:spec.timeZone??null}
}
function resolveBirth(request,configuredEpoch,designation='configured ideal conjunction and reference sunrise; not historically certified'){
 const epoch=request.epoch??configuredEpoch
 if(!epoch)throw Error('Civil-date conversion requires a configured model epoch; no historical default is assumed')
 const earth=request.earth??{}
 if(earth.longitude==null||earth.latitude==null)throw Error('birth requires earth.latitude and earth.longitude')
 const [ln,ld]=rational(earth.longitude),[bn,bd]=rational(earth.latitude)
 if(ln< -180n*ld||ln>180n*ld||bn< -90n*bd||bn>90n*bd)throw Error('geographic coordinate out of range')
 const spec=typeof request.birth==='string'?{dateTime:request.birth}:request.birth
 if(!spec||typeof spec!=='object')throw Error('birth time required')
 const b=instant(spec,earth)
 const ep=typeof epoch==='string'?{dateTime:epoch}:epoch
 const e=instant(ep,ep.earth??{})
 const elapsed=text(b.n*e.d-e.n*b.d,b.d*e.d*DAY)
 // Absolute time uses JDN midnight coordinate; astronomical JD = this minus 1/2.
 const utcJD=text(2n*b.n-b.d*DAY,2n*b.d*DAY)
 const epochJD=text(2n*e.n-e.d*DAY,2n*e.d*DAY)
 const meanLocalJD=text(360n*ld*(2n*b.n-b.d*DAY)+2n*ln*b.d*DAY,720n*ld*b.d*DAY)
 return {day:elapsed,metadata:{birth:{dateTime:b.dateTime,calendar:b.calendar,timeZone:b.timeZone,clock_basis:b.basis,local_civil_weekday:b.weekday,local_civil_jdn:b.local_jdn},epoch:{dateTime:e.dateTime,calendar:e.calendar,timeZone:e.timeZone,clock_basis:e.basis,designation},utc_julian_date:utcJD,epoch_julian_date:epochJD,local_mean_julian_date:meanLocalJD,elapsed_civil_days:elapsed}}
}
module.exports={resolveBirth,instant,jdn}
