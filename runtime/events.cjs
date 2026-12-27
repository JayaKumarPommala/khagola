'use strict'
// Generic ordered monotone event streams. No model-specific naming rules.
const F=require('./rational.cjs')
const {Q,parse,add,sub,mul,div,cmp,floor,str}=F
const ceil=a=>-floor(Q(-a[0],a[1]))
function stream(provider,kind,start,end,{tolerance='1/86400'}={}){
 const spec=provider.streams[kind];if(!spec)throw Error('unsupported event stream')
 const a=parse(start),b=parse(end),tol=parse(tolerance),spacing=spec.spacing
 if(cmp(a,b)>=0||cmp(tol,Q(0))<=0||cmp(tol,Q(1))>0)throw Error('invalid search interval/tolerance')
 if(cmp(spacing,Q(0))<=0||cmp(spec.speed[0],Q(0))<=0||cmp(spec.speed[0],spec.speed[1])>0)throw Error('positive spacing and ordered monotonicity bounds required')
 let evaluations=0
 const angle=t=>{evaluations++;return spec.angle(t)}
 const first=angle(a),last=angle(b),k0=ceil(div(first,spacing)),k1=floor(div(last,spacing))
 if(k1-k0>100000n)throw Error('event budget exceeded')
 const events=[]
 // Monotone angle enumerates every integer level. Bound its root using
 // the certified maximum/minimum speed and the previous known endpoint.
 let anchor=a,value=first
 for(let k=k0;k<=k1;k++){
  const target=mul(Q(k),spacing),delta=sub(target,value)
  let lo=add(anchor,div(delta,spec.speed[1])),hi=add(anchor,div(delta,spec.speed[0]))
  if(cmp(lo,a)<0)lo=a;if(cmp(hi,b)>0)hi=b
  let fl=sub(angle(lo),target),fh=sub(angle(hi),target)
  if(cmp(fl,Q(0))>0||cmp(fh,Q(0))<0)throw Error('root bracket certificate failure')
  // Midpoints of a dyadic grid relative to native day zero avoid
  // denominator growth from repeated reuse of rational slope bounds.
  const grid=Q(ceil(div(Q(1),tol))*2n)
  if(fl[0]===0n)hi=lo,fh=fl
  else if(fh[0]===0n)lo=hi,fl=fh
  while(cmp(sub(hi,lo),tol)>0){
   let m=div(Q(floor(mul(div(add(lo,hi),Q(2)),grid))),grid)
   if(cmp(m,lo)<=0||cmp(m,hi)>=0)m=div(add(lo,hi),Q(2))
   const f=sub(angle(m),target)
   if(f[0]===0n){lo=hi=m;fl=fh=f;break}
   if(f[0]<0n){lo=m;fl=f}else{hi=m;fh=f}
  }
  if(events.length&&cmp(parse(events.at(-1).upper),lo)>=0)throw Error('event brackets overlap; refine tolerance')
  events.push({ordinal:String(k),target_deg:str(F.mod(target,Q(360))),lower:str(lo),upper:str(hi),midpoint:str(div(add(lo,hi),Q(2))),residual_lower_deg:str(fl),residual_upper_deg:str(fh),direction:'increasing'})
  anchor=lo;value=add(target,fl)
 }
 return {kind,provider:provider.id,witness:provider.witness,frame:provider.frame,axis:provider.axis,start:str(a),end:str(b),tolerance_days:str(tol),eventsComplete:true,level_bounds:[String(k0),String(k1)],coverage:'all_integer_levels_in_closed_interval_given_monotonicity_certificate',speed_bounds_deg_day:spec.speed.map(str),evaluations,events}
}
function classifyBrackets(start,end,ingresses){
 const a=[parse(start.lower),parse(start.upper)],b=[parse(end.lower),parse(end.upper)]
 if(cmp(a[0],a[1])>0||cmp(b[0],b[1])>0||cmp(a[1],b[0])>=0)throw Error('unordered conjunction brackets')
 let min=0,max=0
 const included=[],ambiguous=[]
 for(const e of ingresses){
  const l=parse(e.lower),h=parse(e.upper)
  if(cmp(l,h)>0)throw Error('invalid ingress bracket')
  if(cmp(h,a[0])<0||cmp(l,b[1])>=0)continue
  max++
  if(cmp(l,a[1])>=0&&cmp(h,b[0])<0){min++;included.push(e)}
  else ambiguous.push(e)
 }
 const status=min===max?'determined':'underdetermined'
 return {status,count:status==='determined'?min:null,count_bounds:[min,max],kind:status!=='determined'?null:min===0?'adhika':min===1?'ordinary':min===2?'two_ingress':'multiple_ingress',included,ambiguous,policy:'start_inclusive_end_exclusive'}
}
function lunations(conjunctions,ingresses){
 if(conjunctions.kind!=='conjunction'||ingresses.kind!=='ingress')throw Error('incorrect stream kinds')
 for(const k of ['provider','witness','frame','axis','start','end'])if(conjunctions[k]!==ingresses[k])throw Error('incompatible streams: '+k)
 if(conjunctions.eventsComplete!==true||ingresses.eventsComplete!==true)return {status:'unavailable',reason:'complete_event_streams_required'}
 const validate=s=>{if(!Array.isArray(s.level_bounds)||s.level_bounds.length!==2)throw Error('missing event level coverage');const [first,lastLevel]=s.level_bounds.map(BigInt);const expected=lastLevel<first?0n:lastLevel-first+1n;if(BigInt(s.events.length)!==expected||expected>0n&&(BigInt(s.events[0].ordinal)!==first||BigInt(s.events.at(-1).ordinal)!==lastLevel))throw Error('incomplete event level coverage');let last=null,ordinal=null;for(const e of s.events){const lo=parse(e.lower),hi=parse(e.upper);if(cmp(lo,hi)>0||cmp(lo,parse(s.start))<0||cmp(hi,parse(s.end))>0||last&&cmp(last,lo)>=0)throw Error('unordered or out-of-coverage events');const k=BigInt(e.ordinal);if(ordinal!==null&&k!==ordinal+1n)throw Error('missing event level');ordinal=k;last=hi}}
 validate(conjunctions);validate(ingresses)
 const rows=[];let cursor=0
 for(let i=0;i+1<conjunctions.events.length;i++){
  const a=conjunctions.events[i],b=conjunctions.events[i+1]
  if(BigInt(b.ordinal)!==BigInt(a.ordinal)+1n)throw Error('missing conjunction level')
  while(cursor<ingresses.events.length&&cmp(parse(ingresses.events[cursor].upper),parse(a.lower))<0)cursor++
  let j=cursor
  while(j<ingresses.events.length&&cmp(parse(ingresses.events[j].lower),parse(b.upper))<0)j++
  rows.push({ordinal:a.ordinal,start:a,end:b,...classifyBrackets(a,b,ingresses.events.slice(cursor,j))})
 }
 return {status:'computed',rows}
}
module.exports={stream,classifyBrackets,lunations}
