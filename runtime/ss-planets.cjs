'use strict'
// Hybrid native phases + checked SVM four-stage corrections. No fitted terms.
const {create:luminaries}=require('./ss-manda.cjs')
const {create:reference,PLANETS,rotor}=require('./ss-planet-reference.cjs')
const {TABLES,jya}=require('./ss-luminaries.cjs')
const {model,run}=require('../compiler/svm.cjs')
const F=require('./rational.cjs')
const {Q,parse,add,sub,mul,div,mod,floor,abs,cmp,str}=F
const TURN=Q(360),S=1000000n,bound=Q(1,500),nodeBound=Q(1,1000000)
const encode=x=>floor(mul(mod(x,TURN),Q(S)))
const circular=(a,b)=>abs(sub(mod(add(sub(a,b),Q(180)),TURN),Q(180)))
let program
function create(witness){
 const lum=luminaries(witness),ref=reference(witness),table=TABLES[witness]
 function snapshot(day,observer,diag){
  const s=lum.snapshot(day,observer,diag),positions={...s.positions},errors={...s.angular_error_deg}
  const details={}
  for(const [body,p] of Object.entries(PLANETS)){
   const ph=ref.phases(day,body)
   const r=run(program??=model('ss-planet'),[encode(ph.mean),encode(ph.aps),encode(ph.sighrocca),...p.manda,...p.sighra,...table],diag?{diagnostics:true}:undefined)
   if(diag)diag.vm('ss-planet',r)
   if(r.status)throw Object.assign(Error(r.error),{status:r.status})
   const x=Q(r.output[0],S),stages=r.output.slice(1,5).map(v=>Q(v,S)),h=Q(r.output[5],100000n)
   positions[body]={longitude:str(x),source:'ss_tabular_four_stage_fixedpoint'}
   errors[body]=str(bound)
   // Latitude is an optional source approximation; no bounded physical latitude claimed.
   const inner=p.sighrocca!=null,node=mod(inner?sub(ph.node,stages[2]):add(ph.node,stages[3]),TURN)
   const beta=div(mul(jya(sub(inner?ph.sighrocca:x,node),table),Q(p.beta,60)),h)
   details[body]={stages_deg:stages.map(str),hypotenuse_jya:str(h),corrected_node_deg:str(node),latitude_deg:str(beta),latitude_basis:'nominal_source_approximation'}
   if(diag){
    const exact=ref.trace(day,body)
    diag.invariant('ss_planet_longitude_within_numeric_bound',cmp(circular(x,exact.longitude),bound)<=0)
    for(let i=0;i<4;i++)diag.invariant('ss_planet_stage_within_numeric_bound',cmp(abs(sub(stages[i],exact.stages[i])),bound)<=0)
   }
  }
  const rahu=Q(encode(rotor(parse(day),-232238)),S)
  positions.rahu={longitude:str(rahu),source:'ss_mean_node_fixedpoint'}
  positions.ketu={longitude:str(mod(add(rahu,Q(180)),TURN)),source:'ss_mean_opposite_node_fixedpoint'}
  errors.rahu=errors.ketu=str(nodeBound)
  if(diag)diag.event('ss_full_planets',{witness,planet_count:5,numeric_bound_arcsec:7.2,execution:'host_exact_phase_svm_four_stage'})
  return {...s,positions,angular_error_deg:errors,execution:'host_exact_phase_svm_four_stage',planet_details:details}
 }
 return {snapshot}
}
module.exports={create}
