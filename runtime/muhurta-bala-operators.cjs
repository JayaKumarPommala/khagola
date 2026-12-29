'use strict'
// Common exact geometry only; no textual strength thresholds or scores.
const F=require('./rational.cjs'),{q}=require('./rule-geometry.cjs'),O=require('./muhurta-operators.cjs')
const {Q,add,sub,mul,div,mod,cmp,str}=F,TURN=Q(360),HALF=Q(180)
function angle(v){const a=q(v);if(cmp(a,Q(0))<0||cmp(a,TURN)>=0)throw Error('longitude outside full turn');return a}
function bodyPosition(c,body){
 const signs=O.signOfPosition(c,body)
 if(!signs)return null
 const p=['sun','moon'].includes(body)?{longitude_deg:c.longitudes[body],angular_error_deg:c.angular_error_deg?.[body]??'0',source:c.source_provenance?.[body]??'prepared_snapshot'}:c.planet_positions[body]
 const error=q(p.angular_error_deg??'0')
 if(cmp(error,Q(0))<0)throw Error('negative angular uncertainty')
 return {longitude:angle(p.longitude_deg),error,source:p.source,signs}
}
// Zodiac order: 10 -> 1 -> 4 -> 7 -> 10. Cardinal oppositions
// and trisection of the two unequal arcs; no astronomical MC solver.
function cardinalTrisection(lagna,midheaven){
 const L=angle(lagna),M=angle(midheaven),d=mod(sub(L,M),TURN)
 if(cmp(d,Q(0))<=0||cmp(d,HALF)>=0)throw Error('invalid cardinal ordering')
 const a=div(sub(HALF,d),Q(3)),b=div(d,Q(3))
 const centers=[Q(0)]
 for(const step of [a,a,a,b,b,b,a,a,a,b,b])centers.push(add(centers[centers.length-1],step))
 const sandhis=centers.map((x,i)=>div(add(x,centers[i+1]??TURN),Q(2)))
 return {origin:L,centers,sandhis}
}
// Half-open ownership at midpoints. Piecewise linear interpolation
// from zero at either junction to one at the corresponding center.
function centerFraction(geometry,longitude){
 const {origin,centers,sandhis}=geometry,x=mod(sub(angle(longitude),origin),TURN)
 let i=sandhis.findIndex(y=>cmp(x,y)<0),t=x,center,left,right
 if(i<0){i=0;center=TURN;left=sandhis[11];right=add(TURN,sandhis[0])}
 else {center=centers[i];left=i===0?sub(sandhis[11],TURN):sandhis[i-1];right=sandhis[i]}
 const fraction=cmp(t,center)<=0?div(sub(t,left),sub(center,left)):div(sub(right,t),sub(right,center))
 if(cmp(fraction,Q(0))<0||cmp(fraction,Q(1))>0)throw Error('fraction outside unit interval')
 const absolute=y=>str(mod(add(origin,y),TURN))
 return {house:i+1,fraction:str(fraction),position:cmp(fraction,Q(0))===0?'sandhi':cmp(fraction,Q(1))===0?'center':'interior',center_deg:absolute(center),left_sandhi_deg:absolute(left),right_sandhi_deg:absolute(right)}
}
module.exports={angle,bodyPosition,cardinalTrisection,centerFraction}
