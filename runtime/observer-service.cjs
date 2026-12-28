'use strict'
// Shared observer dispatch; no implicit epoch or frame inference.
const CONTINUOUS=require('./continuous-observer.cjs')
const PROFILES=['surya-siddhanta-mean','ss-true-gretil','ss-true-ranganatha','ss-full-gretil','ss-full-ranganatha']
function validate(g){
 if(!g||typeof g!=='object'||Array.isArray(g))throw Error('observerGeometry must be an object')
 if(g.model==='ss-continuous'){CONTINUOUS.validate(g);return}
 if(Object.keys(g).some(k=>!['model','witness','ayanaSign','sine_error_bound','noon_error_days'].includes(k)))throw Error('unknown observer geometry option')
 if(g.model!=='ss-tabular'||!['GRETIL_NUMBER_WORDS','RANGANATHA_RECURRENCE'].includes(g.witness)||![1,-1].includes(g.ayanaSign))throw Error('explicit SS geometry model, witness and ayana sign required')
}
function witnessCheck(id,g){
 if(['ss-true-gretil','ss-full-gretil'].includes(id)&&g.witness!=='GRETIL_NUMBER_WORDS'||['ss-true-ranganatha','ss-full-ranganatha'].includes(id)&&g.witness!=='RANGANATHA_RECURRENCE')throw Error('observer geometry witness differs from astronomical provider')
}
function compute(input,g,diag){
 validate(g);witnessCheck(input.astronomical_provider,g)
 if(input.day_axis!=='model_day'||input.day==null||input.epoch_julian_date==null||input.latitude==null||input.longitude==null||!PROFILES.includes(input.astronomical_provider))return {status:'unavailable',reason:'configured_native_ss_day_and_observer_required'}
 if(diag)diag.stage('observer_geometry')
 const observer=g.model==='ss-continuous'?CONTINUOUS.nativeSS({...input,config:g}):require('./observer-geometry.cjs').nativeSS({...input,witness:g.witness,ayanaSign:g.ayanaSign,sine_error_bound:g.sine_error_bound,noon_error_days:g.noon_error_days})
 observer.status='computed'
 if(diag)diag.event('observer_geometry',{provider:g.model,sunrise_status:observer.sunrise.status,daylight_status:observer.daylight.status,shadow_status:observer.shadow.status,...(observer.lagna?{lagna_status:observer.lagna.status,evaluations:observer.evaluations}: {})})
 return observer
}
module.exports={validate,witnessCheck,compute}
