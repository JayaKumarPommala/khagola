'use strict'
// Closed angular uncertainty intervals over half-open sectors.
// Enumerate at most one full turn, regardless of the magnitude of the bound.
const F=require('./rational.cjs')
const {q}=require('./rule-geometry.cjs')
const {Q,add,sub,div,mod,floor,cmp,str}=F
const TURN=Q(360)
function sectors(angle,width,error='0'){
 const a=q(angle),w=q(width),e=q(error)
 if(cmp(w,Q(0))<=0||mod(TURN,w)[0]!==0n||cmp(e,Q(0))<0)throw Error('invalid sector width or angular uncertainty')
 const count=floor(div(TURN,w));if(count>360n)throw Error('sector count exceeds rule budget')
 const x=mod(a,TURN),first=floor(div(sub(x,e),w)),last=floor(div(add(x,e),w))
 const n=last-first+1n>=count?count:last-first+1n
 const indices=Array.from({length:Number(n)},(_,i)=>Number(((first+BigInt(i))%count+count)%count)).sort((a,b)=>a-b)
 return {nominal:Number(floor(div(x,w))),indices,status:indices.length===1?'determined':'underdetermined'}
}
function mask(indices,max=27){
 let m=0;for(const i of indices){if(!Number.isInteger(i)||i<0||i>=max||max>30)throw Error('invalid rule index');m|=1<<i}return m
}
function phaseError(c){
 const explicit=q(c.phase?.elongation_error_deg??'0'),sun=q(c.angular_error_deg?.sun??'0'),moon=q(c.angular_error_deg?.moon??'0')
 if([explicit,sun,moon].some(x=>cmp(x,Q(0))<0))throw Error('negative angular uncertainty')
 const total=add(sun,moon);return str(cmp(explicit,total)>0?explicit:total)
}
function tithis(c){
 const p=c.phase;if(!p||p.status==='unavailable')return null
 const error=phaseError(c)
 if(p.status==='underdetermined'&&error==='0')return null
 if(p.elongation_deg!=null){
  const a=q(p.elongation_deg);if(cmp(a,Q(0))<0||cmp(a,TURN)>=0)throw Error('phase outside full turn')
  const h=Number(floor(div(a,Q(6)))),t=Math.floor(h/2)+1
  if(p.half_tithi_index!=null&&p.half_tithi_index!==h||p.tithi_30!=null&&p.tithi_30!==t)throw Error('phase index mismatch')
  return [...new Set(sectors(str(a),'12',error).indices.map(i=>i%15))].sort((a,b)=>a-b)
 }
 if(error!=='0'||p.status==='underdetermined')return null
 if(!Number.isInteger(p.half_tithi_index)||p.half_tithi_index<0||p.half_tithi_index>59)return null
 const t=Math.floor(p.half_tithi_index/2);if(p.tithi_30!=null&&p.tithi_30!==t+1)throw Error('phase index mismatch')
 return [t%15]
}
const FRAMES=Object.freeze(['conventional_equal_sidereal','lahiri_sidereal','native_nirayana','modern_lahiri_calibrated'])
function compatibleFrame(c){return FRAMES.includes(c.frame)}
function nakshatras(c){
 if(!compatibleFrame(c))return null
 const n=c.nakshatra,moon=c.longitudes?.moon
 // Explicitly incompatible star conventions cannot enter the canonical 27-star classifier.
 if(n?.convention!=null&&n.convention!=='equal_sidereal_27_no_abhijit_v1'||n?.frame!=null&&n.frame!==c.frame)return null
 if(moon!=null){
  const a=q(moon);if(cmp(a,Q(0))<0||cmp(a,TURN)>=0)throw Error('lunar longitude outside full turn')
  const r=sectors(str(a),'40/3',c.angular_error_deg?.moon??'0')
  if(n?.index!=null&&n.index!==r.nominal)throw Error('nakshatra index mismatch')
  if(n?.status==='underdetermined'&&(c.angular_error_deg?.moon==null||r.indices.length===1))return null
  return r.indices
 }
 if(c.angular_error_deg?.moon!=null&&cmp(q(c.angular_error_deg.moon),Q(0))!==0)return null
 if(n?.status!=null&&n.status!=='determined'||!Number.isInteger(n?.index)||n.index<0||n.index>26)return null
 return [n.index]
}
// Solar rashi uses the declared common sidereal frame, not a calendar month.
function rashis(c,body){
 if(!compatibleFrame(c)||c.longitudes?.[body]==null)return null
 const a=q(c.longitudes[body])
 if(cmp(a,Q(0))<0||cmp(a,TURN)>=0)throw Error((body==='sun'?'solar':'lunar')+' longitude outside full turn')
 return sectors(str(a),'30',c.angular_error_deg?.[body]??'0').indices
}
const solarRashis=c=>rashis(c,'sun'),lunarRashis=c=>rashis(c,'moon')
function collapse(values){const unique=[...new Set(values)];if(!unique.length)throw Error('empty admissible rule set');return unique.length===1?{status:'determined',value:unique[0]}:{status:'underdetermined',value:null,possible:unique}}
module.exports={sectors,mask,tithis,nakshatras,compatibleFrame,collapse,phaseError,solarRashis,lunarRashis}
