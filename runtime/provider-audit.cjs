'use strict'
// Exact host boundary checks, not an additional astronomical model.
function ratio(x){
 const m=String(x).match(/^(-?\d+)(?:\/(\d+))?$/)
 if(!m||BigInt(m[2]??1)<=0n)throw Error('invalid canonical rational')
 return [BigInt(m[1]),BigInt(m[2]??1)]
}
function cmp(a,b){const [n,d]=ratio(a),[m,e]=ratio(b),v=n*e-m*d;return v<0n?-1:v>0n?1:0}
function mod(n,d){return (n%d+d)%d}
function checkPhase(phase,sun,moon,diag){
 if(!diag||!phase)return
 const [n,d]=ratio(phase.elongation_deg)
 diag.invariant('elongation_range',n>=0n&&n<360n*d)
 if(sun!==undefined&&moon!==undefined){
  const [a,b]=ratio(sun),[c,e]=ratio(moon)
  diag.invariant('elongation_matches_positions',n*b*e===mod(c*b-a*e,360n*b*e)*d)
 }
 diag.invariant('half_tithi_matches_elongation',BigInt(phase.half_tithi_index)===n/(6n*d))
 diag.invariant('tithi_matches_elongation',BigInt(phase.tithi_30)===n/(12n*d)+1n)
 const [u,v]=ratio(phase.tithi_fraction)
 diag.invariant('tithi_fraction_matches_elongation',u*12n*d===mod(n,12n*d)*v)
}
function checkPosition(p,diag){
 if(!diag||p.status!=='known')return
 const [n,d]=ratio(p.longitude_deg)
 diag.invariant('projected_longitude_range',n>=0n&&n<360n*d)
 const globalPada=3n*n/(10n*d)
 diag.invariant('nakshatra_matches_longitude',BigInt(p.nakshatra.index)===globalPada/4n)
 diag.invariant('pada_matches_longitude',BigInt(p.nakshatra.pada)===globalPada%4n+1n)
 const [u,v]=ratio(p.nakshatra.fraction)
 diag.invariant('nakshatra_fraction_matches_longitude',u*40n*d===mod(3n*n,40n*d)*v)
 if(p.vargas.D9!==undefined)diag.invariant('d9_matches_global_pada',BigInt(p.vargas.D9)===globalPada%12n)
}
function checkSnapshot(s,day,diag){
 if(!diag)return
 diag.invariant('snapshot_day',cmp(s.day,day)===0)
 for(const p of Object.values(s.positions)){
  diag.invariant('native_longitude_range',cmp(p.longitude,'0')>=0&&cmp(p.longitude,'360')<0)
 }
 if(s.phase)checkPhase(s.phase,s.positions.sun?.longitude,s.positions.moon?.longitude,diag)
 const ic=s.calendar?.intercalation
 if(ic){
  diag.invariant('lunation_contains_day',cmp(ic.lunation_start_day,day)<=0&&cmp(day,ic.lunation_end_day)<0)
  const result=classifyLunation({start:ic.lunation_start_day,end:ic.lunation_end_day,ingresses:s.solarIngressDays,eventsComplete:true})
  diag.invariant('ingress_count',result.count===ic.solar_ingresses)
  diag.invariant('intercalation_flag',ic.adhika===(result.kind==='adhika'))
  diag.invariant('solar_boundary_indices',ic.solar_boundary_after_last-ic.solar_boundary_first===ic.solar_ingresses)
  diag.event('calendar',{ingress_count:result.count,classification:result.kind,policy:'start_inclusive_end_exclusive'})
 }
}
// Caller explicitly attests that the event list covers the entire lunation.
// The event solver and calendar name assignment remain provider responsibilities.
function classifyLunation({start,end,ingresses,eventsComplete=false}){
 if(cmp(start,end)>=0)throw Error('lunation end must be after start')
 if(eventsComplete!==true)return {status:'unavailable',reason:'complete_ingress_events_required'}
 if(!Array.isArray(ingresses))throw Error('ingresses must be an array')
 let last=null,count=0
 for(const event of ingresses){
  ratio(event)
  if(last!==null&&cmp(event,last)<=0)throw Error('ingress events must be strictly ordered')
  last=event
  if(cmp(event,start)>=0&&cmp(event,end)<0)count++
 }
 return {status:'determined',count,kind:count===0?'adhika':count===1?'ordinary':count===2?'two_ingress':'multiple_ingress',policy:'start_inclusive_end_exclusive'}
}
module.exports={checkSnapshot,checkPhase,checkPosition,classifyLunation}
