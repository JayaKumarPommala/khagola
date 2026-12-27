'use strict'
// Explicit research synchronization; never silently replace native astronomy.
// All angular comparisons are exact fractions in one declared reference frame.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {Q,add,sub,mul,div,mod,floor,cmp,abs,str}=F
const TURN=Q(360),wrap=x=>mod(x,TURN),signed=x=>sub(mod(add(x,Q(180)),TURN),Q(180))
function boundary(angle,width,error=Q(0)){
 const x=wrap(angle),cell=floor(div(x,width)),r=mod(x,width),next=sub(width,r)
 if(cmp(error,Q(0))<0)throw Error('negative angular error')
 return {index:Number(cell),previous_deg:str(r),next_deg:str(next),nearest_deg:str(cmp(r,next)<0?r:next),
  status:floor(div(sub(x,error),width))===floor(div(add(x,error),width))?'determined':'underdetermined'}
}
function positionPair(input){
 if(!input||typeof input!=='object')throw Error('Sun and Moon reference required')
 const pair=['sun','moon'].map(k=>q(input[k]))
 if(pair.some(x=>cmp(x,Q(0))<0||cmp(x,TURN)>=0))throw Error('longitude outside [0,360)')
 return pair
}
function reference(input){
 if(!input||typeof input.frame!=='string'||!input.frame.trim()||typeof input.source!=='string'||!input.source.trim())throw Error('reference frame and source required')
 return {day:q(input.day),frame:input.frame,source:input.source,positions:positionPair(input)}
}
function nativePair(provider,day){return positionPair(provider.positions(str(day)))}
function classify(pair,errors=[Q(0),Q(0)]){
 const [sun,moon]=pair,e=wrap(sub(moon,sun)),ee=add(errors[0],errors[1])
 const half=boundary(e,Q(6),ee),tithi=boundary(e,Q(12),ee),nak=boundary(moon,Q(40,3),errors[1]),pada=boundary(moon,Q(10,3),errors[1])
 return {sun:str(sun),moon:str(moon),elongation_deg:str(e),half_tithi:half,tithi:{...tithi,index:tithi.index+1},nakshatra:nak,pada:{...pada,global_index:pada.index,index:pada.index%4+1},elongation_error_deg:str(ee)}
}
function synchronize(provider,input){
 if(!provider||typeof provider.id!=='string'||typeof provider.positions!=='function')throw Error('invalid astronomical provider')
 const ref=reference(input),base=nativePair(provider,ref.day)
 const offsets=base.map((v,i)=>signed(sub(ref.positions[i],v)))
 return {provider:provider.id,frame:ref.frame,source:ref.source,anchor_day:str(ref.day),offsets_deg:Object.fromEntries(['sun','moon'].map((k,i)=>[k,str(offsets[i])])),basis:'independent_constant_longitude_offsets_not_native_epoch',
  at(day){const t=q(day),pair=nativePair(provider,t).map((v,i)=>wrap(add(v,offsets[i])))
   return {day:str(t),frame:ref.frame,sun:str(pair[0]),moon:str(pair[1]),source:ref.source,mode:'synchronized'}
  }}
}
function compare(prediction,modern,diag){
 const p=reference(prediction),m=reference(modern)
 if(p.frame!==m.frame||cmp(p.day,m.day)!==0)throw Error('reference time or frame mismatch')
 const pred=classify(p.positions),ref=classify(m.positions)
 const [sun,moon]=p.positions.map((x,i)=>signed(sub(x,m.positions[i])))
 const phase=signed(sub(q(pred.elongation_deg),q(ref.elongation_deg)))
 const residual={sun:str(sun),moon:str(moon),elongation:str(phase)}
 const checks={half_tithi:pred.half_tithi.index===ref.half_tithi.index,tithi:pred.tithi.index===ref.tithi.index,nakshatra:pred.nakshatra.index===ref.nakshatra.index,pada:pred.pada.global_index===ref.pada.global_index}
 // A mismatch is a model residual, not an invariant failure. No raw positions,
 // times or user identifiers go to the diagnostic sink.
 if(diag)diag.event('synchronization_comparison',{half_tithi_match:checks.half_tithi,tithi_match:checks.tithi,nakshatra_match:checks.nakshatra,pada_match:checks.pada})
 return {predicted:pred,reference:ref,residual_deg:residual,matches:checks}
}
module.exports={boundary,classify,synchronize,compare,reference,signed}
