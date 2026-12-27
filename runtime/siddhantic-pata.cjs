'use strict'
// SS XI signed declination equality search. Exact rational residuals from
// the source-tabular geometry. No assumption of globally monotone residuals.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {createSS}=require('./ss-luminaries.cjs')
const {createDiagnostics}=require('./diagnostics.cjs')
const {Q,add,sub,mul,div,abs,cmp,str,mod}=F
const signed=x=>sub(mod(add(x,Q(180)),Q(360)),Q(180))
const sign=x=>cmp(x,Q(0))
function isolate(fn,start,end,{speed,tolerance='1/86400',budget=100000}={}){
 const a=q(start),b=q(end),L=q(speed),tol=q(tolerance)
 if(cmp(a,b)>=0||cmp(L,Q(0))<=0||cmp(tol,Q(0))<=0||!Number.isSafeInteger(budget)||budget<1||budget>1000000)throw Error('invalid bounded root search')
 const pending=[[a,b]],cells=[],cache=new Map();let excluded=0,examined=0
 const at=t=>{const k=str(t);if(!cache.has(k))cache.set(k,q(fn(k)));return cache.get(k)}
 while(pending.length){
  if(examined>=budget)return {status:'underdetermined',reason:'root_budget_exhausted',eventsComplete:false,examined,excluded,candidate_intervals:[]}
  examined++
  const [l,r]=pending.pop(),mid=div(add(l,r),Q(2)),radius=div(sub(r,l),Q(2)),v=at(mid)
  if(cmp(abs(v),mul(L,radius))>0){excluded++;continue}
  if(cmp(sub(r,l),tol)<=0){cells.push([l,r]);continue}
  pending.push([mid,r],[l,mid])
 }
 const merged=[]
 for(const c of cells){const last=merged.at(-1);if(last&&cmp(last[1],c[0])===0)last[1]=c[1];else merged.push(c.slice())}
 const candidate_intervals=merged.map(([l,r])=>{
  const fl=at(l),fr=at(r),m=div(add(l,r),Q(2)),fm=at(m)
  return {lower:str(l),upper:str(r),midpoint:str(m),residual_lower_deg:str(fl),residual_upper_deg:str(fr),residual_mid_deg:str(fm),root_status:sign(fl)*sign(fr)<0?'sign_change_exists':sign(fl)===0||sign(fr)===0||sign(fm)===0?'exact_sample_equality':'possible_tangency_or_unresolved',unique_root_certified:false}
 })
 return {status:'computed',coverage:'all_possible_roots_enclosed_given_global_lipschitz_bound',eventsComplete:false,root_cover_complete:true,examined,excluded,candidate_intervals}
}
function config(g,rad){
 // Near-full circle and same ayana = Vaidhriti; near-half and opposite
 // ayana = Vyatipata. Native-ss XI.19 near-equator secondary branch kept.
 const eps=mul(Q(16),rad),sun=g.sun,moon=g.moon
 const edge=x=>cmp(abs(signed(sub(x,Q(90)))),eps)<=0||cmp(abs(signed(sub(x,Q(270)))),eps)<=0
 if(edge(sun)||edge(moon))return {status:'underdetermined',reason:'solstitial_branch_boundary'}
 const north=x=>cmp(x,Q(90))<0||cmp(x,Q(270))>0
 const opposite=north(sun)!==north(moon),target=opposite?180:0,total=mod(add(sun,moon),Q(360)),off=abs(signed(sub(total,Q(target))))
 if(cmp(abs(sub(off,Q(90))),mul(Q(32),rad))<=0)return {status:'underdetermined',reason:'sum_branch_boundary'}
 return cmp(off,Q(90))>0?{status:'not_applicable'}:{status:'determined',kind:opposite?'Vyatīpāta':'Vaidhṛti',expected_relation:opposite?1:-1}
}
function search(input,options={}){
 const diag=createDiagnostics(options.diagnostics===true,options.logger)
 try{
  if(diag)diag.stage('pata_search')
  const p=createSS(input.witness),a=q(input.start),b=q(input.end)
  if(cmp(sub(b,a),Q(366))>0||cmp(a,b)>=0||cmp(q(input.tolerance??'1/86400'),Q(1,4))>0)throw Error('pata search range must be positive and at most 366 days')
  if(![1,-1].includes(input.ayanaSign))throw Error('explicit ayana sign required')
  const cache=new Map(),at=t=>{const k=str(q(t));if(!cache.has(k))cache.set(k,p.geometry(k,input.ayanaSign));return cache.get(k)}
  const branches=[]
  // Table slope <=60; declination inverse slope <= 15/(4*205)
  // within 0..1397 (first seven table segments); |d decl/d lon|<0.45.
  // Luminary speed < 16 deg/day each; ayana rate <0.001; lunar
  // latitude slope <= 270*60/(3438*60) times relative node rate.
  // Sum of the resulting declination speed bounds is <20 deg/day.
  for(const relation of [1,-1]){
   const result=isolate(t=>{const g=at(t);return str(sub(g.sunDeclination,mul(Q(relation),g.moonDeclination)))},str(a),str(b),{speed:'20',tolerance:input.tolerance??'1/86400',budget:input.budget??100000})
   const candidates=result.candidate_intervals.map(e=>{
    const g=at(e.midpoint),rad=div(sub(q(e.upper),q(e.lower)),Q(2)),cfg=config(g,rad)
    let applicability=cfg.status,role=null
    if(cfg.status==='determined'){
     role=cfg.expected_relation===relation?'primary':'secondary'
     if(role==='secondary'){
      const m=cmp(abs(g.sunDeclination),abs(g.moonDeclination))>0?abs(g.sunDeclination):abs(g.moonDeclination)
      const margin=mul(Q(20),rad)
      if(cmp(sub(m,margin),Q(9,2))>0)applicability='not_applicable'
      else if(cmp(add(m,margin),Q(9,2))>0)applicability='underdetermined'
     }
    }
    return {...e,relation,configuration:cfg,applicability,branch_role:role,sun_declination_deg:str(g.sunDeclination),moon_declination_deg:str(g.moonDeclination)}
   })
   branches.push({...result,relation,candidate_intervals:candidates})
   if(diag)diag.event('pata_branch',{relation,examined:result.examined,candidates:candidates.length,root_cover_complete:result.root_cover_complete===true})
  }
  const out={provider:'siddhantic-pata',version:'1.0',witness:input.witness,axis:'KALI_CIVIL_AHARGANA',ayana_sign:input.ayanaSign,source:'SS XI.1–2,6–15,19; native-ss mahapata_ss.py',declination_basis:'source_tabular_additive_latitude',branch_window_deg:90,secondary_equator_window_deg:4.5,ownership:'closed search interval; deduplicate shared boundaries',status:branches.every(b=>b.root_cover_complete)?'computed':'underdetermined',eventsComplete:false,branches,evaluations:cache.size,qualification:'Candidate brackets, not exhaustive unique event catalog or source duration calculation. Numerical branch windows are declared interpretations; tangencies and multiple roots may remain unresolved.'}
  if(diag){diag.finish(out.status);if(options.diagnostics)out.diagnostics=diag.report()}return out
 }catch(e){if(diag){diag.error(e);diag.finish('error');if(options.diagnostics)e.diagnostics=diag.report()}throw e}
}
module.exports={isolate,search}
