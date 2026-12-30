'use strict'
const {Q,add,sub,mul,mod,cmp,str}=require('./rational.cjs'),{q}=require('./rule-geometry.cjs')
const DIVISIONS=Object.freeze([1,2,3,9,12,30]),TURN=Q(360)
const uniqueSorted=xs=>[...new Map(xs.map(x=>[str(x),x])).values()].sort(cmp)
const boundaries=uniqueSorted(Array.from({length:12},(_,s)=>{
 const base=Q(s*30),offsets=[Q(0),...([2,3,9,12].flatMap(d=>Array.from({length:d-1},(_,i)=>Q(30*(i+1),d)))),...(s%2?[5,12,20,25]:[5,10,18,25]).map(x=>Q(x))]
 return offsets.map(x=>add(base,x))
}).flat())
// One representative of every half-open joint cell intersecting the
// closed error interval. Include the exact right endpoint if it is
// a boundary; include only the right cell at an exact left boundary.
// At >=180 degrees error the complete circle is admitted.
function representatives(longitude,error='0'){
 const a=q(longitude),e=q(error)
 if(cmp(a,Q(0))<0||cmp(a,TURN)>=0||cmp(e,Q(0))<0)throw Error('invalid longitude or angular uncertainty')
 if(cmp(e,Q(180))>=0)return boundaries.map(str)
 const start=mod(sub(a,e),TURN),width=mul(e,Q(2))
 const inside=boundaries.filter(x=>cmp(mod(sub(x,start),TURN),width)<=0)
 return uniqueSorted([start,...inside]).map(str)
}
module.exports={DIVISIONS,representatives}
