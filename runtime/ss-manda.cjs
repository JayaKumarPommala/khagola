'use strict'
// Hybrid exact host phase reduction + checked integer SVM manda.
// Bound relative to declared rational tabular model, NOT physical accuracy.
const {createSS,TABLES}=require('./ss-luminaries.cjs')
const {model,run}=require('../compiler/svm.cjs')
const F=require('./rational.cjs')
const {Q,mul,mod,floor,sub,add,abs,cmp,str}=F
const scale=Q(1000000),turn=Q(360),bound=Q(1,100000)
let program
const encode=x=>floor(mul(mod(x,turn),scale))
const circular=x=>abs(sub(mod(add(x,Q(180)),turn),Q(180)))
function create(witness){
 const ref=createSS(witness),table=TABLES[witness]
 function snapshot(day,observer,diag){
  const p=ref.phases(day),r=run(program??=model('ss-manda'),[encode(p.sun.mean),encode(p.sun.aps),encode(p.moon.mean),encode(p.moon.aps),...table],diag?{diagnostics:true}:undefined)
  if(diag)diag.vm('ss-manda',r)
  if(r.status)throw Object.assign(Error(r.error),{status:r.status})
  const values=r.output.slice(0,2).map(x=>Q(x,1000000)),positions=Object.fromEntries(['sun','moon'].map((k,i)=>[k,{longitude:str(values[i]),source:'ss_tabular_manda_fixedpoint'}]))
  if(diag){
   const exact=ref.positions(day)
   for(const [i,k] of ['sun','moon'].entries())diag.invariant('ss_manda_within_numeric_bound',cmp(circular(sub(values[i],exact[k].trueUnwrapped)),bound)<=0)
   diag.event('ss_true_motion',{witness,execution:'host_exact_phase_svm_manda',numeric_bound_arcsec:0.036})
  }
  return {day,positions,calendar:null,phase:null,solarIngressDays:[],angular_error_deg:{sun:str(bound),moon:str(bound)},execution:'host_exact_phase_svm_manda'}
 }
 return {snapshot}
}
module.exports={create}
