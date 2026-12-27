'use strict'
// Small model contract: one snapshot(day, observer) -> native positions, calendar,
// phase (optional), solarIngressDays (optional). Shared chart projection is outside models.
const L=require('./lagadha.cjs')
const {model,run}=require('../compiler/svm.cjs')
const lagadha={
 id:'lagadha',origin:'880/3',epochDesignation:'configured ideal conjunction and reference sunrise; not historically certified',daylightBasis:'Lagadha schematic reference sunrise, not location-specific',
 missing:'not provided by Lagadha',basis:'lagadha_mean_plus_supplied',
 limits:['Lagadha computes Sun and Moon only; other grahas, individual stars and ascendant require supplied positions or a different model.'],
 snapshot(day,observer,diag){
  const {state:s,intercalation,phase,solarIngressDays}=L.snapshot(day,diag)
  const calendar={yuga:s.yuga,year:s.year,ayana:s.ayana,rtu:s.rtu,amanta:s.amanta,lunar_month_index:s.lunar_month_index,intercalation,daylight_muhurta:s.daylight_muhurta,night_muhurta:s.night_muhurta,skipped_tithi:s.skipped_tithi,repeated_tithi:s.repeated_tithi,repeated_nak:s.repeated_nak}
  return {day:s.day,positions:{sun:{longitude:s.sun_deg_from_epoch,source:'lagadha_mean'},moon:{longitude:s.moon_deg_from_epoch,source:'lagadha_mean'}},calendar,phase,solarIngressDays,moonNak:s.moon_nak}
 },
 inverse:{period:1830,rates:{sun:5,moon:67}}
}
let ssProgram
function fraction(n,d){let a=n<0n?-n:n,b=d;while(b)[a,b]=[b,a%b];return d/a===1n?String(n/a):n/a+'/'+d/a}
function ssSnapshot(day,observer,diag){
 const [n,d='1']=day.split('/'),r=run(ssProgram??=model('surya-siddhanta'),[n,d,1],diag?{diagnostics:true}:undefined)
 if(diag)diag.vm('surya-siddhanta-mean',r)
 if(r.status)throw Object.assign(Error(r.error),{status:r.status})
 const slots={sun:0,moon:2,mars:4,mercury:6,jupiter:10,venus:12,saturn:16,rahu:20}
 const positions={}
 for(const [id,i] of Object.entries(slots))positions[id]={longitude:fraction(360n*BigInt(r.output[i]),BigInt(r.output[i+1])),source:id==='mercury'||id==='venus'?'ss_mean_rotor_not_true_planet':'ss_mean'}
 const rn=BigInt(r.output[20]),rd=BigInt(r.output[21]);positions.ketu={longitude:fraction(180n*((2n*rn+rd)%(2n*rd)),rd),source:'ss_mean_opposite_node'}
 return {day,positions,calendar:null,phase:null,solarIngressDays:[]}
}
const ss={id:'surya-siddhanta-mean',origin:'0',epochDesignation:'configured civil mapping of native Kali origin; not historically certified',daylightBasis:null,missing:'not computed by this SS mean-motion profile',basis:'ss_mean_plus_supplied',snapshot:ssSnapshot,
 limits:['Mean-motion prototype only: true planetary corrections, local ascendant, calendar and star coordinates are not implemented. Mercury/Venus mean rotors are not true planetary positions.']}
function trueLuminary(id,witness){
 let provider
 return Object.freeze({id,origin:'0',epochDesignation:ss.epochDesignation,daylightBasis:null,missing:'not implemented in the true-luminary profile',basis:'ss_tabular_manda_fixedpoint',witness,
  limits:['Two luminaries only; other true grahas, native calendar and physical Lagna not implemented. Fixed-point numerical bound applies relative to the native tabular reference, not the observed sky. Varga positions are nominal.'],
  snapshot(day,observer,diag){return (provider??=require('./ss-manda.cjs').create(witness)).snapshot(day,observer,diag)}
 })
}
function fullPlanet(id,witness){
 let provider
 return Object.freeze({id,origin:'0',epochDesignation:ss.epochDesignation,daylightBasis:null,missing:'not computed in the full-planet profile',basis:'ss_tabular_four_stage_fixedpoint',witness,
  limits:['Seven corrected grahas and two mean nodes; latitude is a nominal source approximation. Numerical bounds are relative to the declared native tabular model, not observations. Physical Lagna and native calendar naming are not implemented. Varga positions are nominal.'],
  snapshot(day,observer,diag){return (provider??=require('./ss-planets.cjs').create(witness)).snapshot(day,observer,diag)}
 })
}
const registry=Object.freeze({'ss-full-gretil':fullPlanet('ss-full-gretil','GRETIL_NUMBER_WORDS'),'ss-full-ranganatha':fullPlanet('ss-full-ranganatha','RANGANATHA_RECURRENCE'),lagadha:Object.freeze(lagadha),'surya-siddhanta-mean':Object.freeze(ss),'ss-true-gretil':trueLuminary('ss-true-gretil','GRETIL_NUMBER_WORDS'),'ss-true-ranganatha':trueLuminary('ss-true-ranganatha','RANGANATHA_RECURRENCE')})
function getProfile(id='lagadha'){
 if(typeof id!=='string'||!Object.hasOwn(registry,id))throw Error('unknown astronomical model: '+id)
 return registry[id]
}
module.exports={getProfile}
