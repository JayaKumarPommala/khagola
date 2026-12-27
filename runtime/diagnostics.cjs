'use strict'
// Per-request diagnostics. Never record birth date, location, longitude inputs,
// stacks, arbitrary user strings or exception messages. No global request state.
function createDiagnostics(enabled,sink){
 if(sink!==undefined&&typeof sink!=='function')throw Error('logger must be a function')
 if(!enabled&&!sink)return null
 const events=[];let sequence=0,vmCalls=0,steps=0,loops=0,dropped=0,sinkErrors=0,current='request'
 function emit(event,data={}){
  const record=Object.freeze({seq:++sequence,event,...data})
  if(enabled){
   if(events.length<512)events.push(record)
   else {
    dropped++
    // Keep the terminal error and completion even after a long inverse search.
    if(event==='error'||event==='complete'){
     const i=events.findLastIndex(e=>e.event!=='error'&&e.event!=='complete')
     if(i>=0){events.splice(i,1);events.push(record)}
    }
   }
  }
  if(sink)try{sink(record)}catch{sinkErrors++}
 }
 return {
  stage(name){current=name;emit('stage',{stage:name})},
  vm(program,r){vmCalls++;steps+=r.steps;loops+=r.loops;emit('vm',{program,status:r.status,steps:r.steps,loops:r.loops,...(r.trap?{trap:Object.freeze({...r.trap})}:{})})},
  invariant(name,ok){emit('invariant',{name,ok});if(!ok)throw Object.assign(Error('provider invariant failed: '+name),{code:'PROVIDER_INVARIANT'})},
  event:emit,
  finish(status){emit('complete',{status,vmCalls,steps,loops})},
  error(e){emit('error',{stage:current,code:e.code==='PROVIDER_INVARIANT'?'PROVIDER_INVARIANT':e.status===2?'VM_ARITHMETIC':e.status===3?'VM_BUDGET':e.status===1?'VM_ASSERTION':'REQUEST_OR_ENGINE_ERROR',trap:Number.isInteger(e.status)?e.status:null})},
  report(){return {schema:'khagola.diagnostics/1',vm_calls:vmCalls,vm_steps:steps,vm_loops:loops,dropped_events:dropped,logger_errors:sinkErrors,events:events.slice()}}
 }
}
module.exports={createDiagnostics}
