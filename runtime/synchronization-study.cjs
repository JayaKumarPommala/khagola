'use strict'
// Research comparison adapter. No default modern ephemeris or hidden reset.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {Q,sub,mod,str}=F
const S=require('./synchronization.cjs')
const A=require('./atharvana.cjs')
const {getProfile}=require('./models.cjs')
const {createSS}=require('./ss-luminaries.cjs')
const {createDiagnostics}=require('./diagnostics.cjs')
const turn=Q(360)
function makeProvider(id,epoch,diag){
 const origin=q(epoch)
 if(id==='ss-true-gretil'||id==='ss-true-ranganatha'){
  const p=createSS(id==='ss-true-gretil'?'GRETIL_NUMBER_WORDS':'RANGANATHA_RECURRENCE')
  return {id,positions(day){const z=p.positions(str(sub(q(day),origin)));return {sun:str(mod(z.sun.trueUnwrapped,turn)),moon:str(mod(z.moon.trueUnwrapped,turn))}}}
 }
 const p=getProfile(id)
 return {id,positions(day){const s=p.snapshot(str(sub(q(day),origin)),undefined,diag);return {sun:s.positions.sun.longitude,moon:s.positions.moon.longitude}}}
}
function rulesFor(c,frame,id,diag,natal){
 const phase={half_tithi_index:c.half_tithi.index,elongation_deg:c.elongation_deg,tithi_30:c.tithi.index,elongation_error_deg:c.elongation_error_deg}
 return A.evaluate({astronomical_provider:id,frame,phase,nakshatra:c.nakshatra.status==='determined'?{index:c.nakshatra.index}:null},{fields:['karana','deity','tithi','tara'],natalNakshatra:natal},diag).results
}
function study(input,options={}){
 const diag=createDiagnostics(options.diagnostics===true,options.logger)
 try{
  if(diag)diag.stage('synchronization_reference')
  const anchor=S.reference(input.anchor),target=S.reference(input.target)
  if(anchor.frame!==target.frame)throw Error('calibration and target frame mismatch')
  if(!Array.isArray(input.providers)||!input.providers.length)throw Error('explicit provider epochs required')
  if(new Set(input.providers.map(p=>p.id)).size!==input.providers.length)throw Error('duplicate provider')
  const reference=S.classify(target.positions,target.errors)
  const refRules=rulesFor(reference,target.frame,'modern_reference',diag,input.natalNakshatra)
  const rows=[]
  for(const p of input.providers){
   if(diag)diag.stage('synchronization_model')
   const provider=makeProvider(p.id,p.epoch,diag),calibration=S.synchronize(provider,input.anchor,p.angular_error_deg)
   const initial=calibration.at(input.anchor.day)
   const initialCheck=S.compare(initial,input.anchor)
   if(Object.values(initialCheck.residual_deg).some(v=>v!=='0'))throw Error('anchor synchronization invariant')
   if(diag)diag.invariant('synchronization_anchor_exact',true)
   const comparison=S.compare(calibration.at(input.target.day),input.target,diag)
   const rules=rulesFor(comparison.predicted,target.frame,p.id,diag,input.natalNakshatra)
   rows.push({provider:p.id,offsets_deg:calibration.offsets_deg,...comparison,rules,
    authoritative_rules:refRules,authoritative_classification:reference,
    interpretation:'independent prediction; authoritative fields use supplied modern reference, not native prediction'})
  }
  if(diag)diag.finish('complete')
  return {schema:'khagola.synchronization/1',frame:target.frame,reference,reference_rules:refRules,rows,...(options.diagnostics?{diagnostics:diag.report()}: {})}
 }catch(e){if(diag){diag.error(e);diag.finish('error');if(options.diagnostics)e.diagnostics=diag.report()}throw e}
}
module.exports={study,makeProvider}
