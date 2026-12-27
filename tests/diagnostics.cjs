'use strict'
const assert=require('node:assert/strict')
const K=require('../runtime/sky.cjs')
const L=require('../runtime/lagadha.cjs')
const {classifyLunation,checkPhase}=require('../runtime/provider-audit.cjs')
const {createDiagnostics}=require('../runtime/diagnostics.cjs')
const {model,run}=require('../compiler/svm.cjs')
const {handler}=require('../runtime/lagadha-server.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function failure(f){try{f()}catch(e){checks++;return e}throw Error('expected failure')}
const request={birth:{dateTime:'2026-12-26T14:30:00+05:30'},earth:{latitude:23.18,longitude:75.78},chartType:'D9'}
const epoch='2000-01-01T06:00:00Z'
const plain=K.chart(request,{epoch}),logs=[]
const result=K.chart({...request,diagnostics:true},{epoch,logger:e=>logs.push(e)})
const report=result.diagnostics;delete result.diagnostics
eq(result,plain);eq(report.vm_calls,3);eq(report.vm_steps,1621)
eq(report.events,logs);eq(report.events[0].stage,'request_validation')
eq(report.events.at(-1).event,'complete')
eq(report.events.every((e,i)=>e.seq===i+1),true)
eq(report.events.filter(e=>e.event==='invariant').every(e=>e.ok),true)
eq(JSON.stringify(logs).includes(request.birth.dateTime),false)
eq(JSON.stringify(logs).includes('75.78'),false)
eq(JSON.stringify(logs).includes('23.18'),false)
eq(K.chart({day:0}).diagnostics,undefined)
eq(K.chart({day:0,diagnostics:true},{logger(){throw Error('sink failed')}}).diagnostics.logger_errors>0,true)
const boom=failure(()=>K.chart({day:'9223372036854775807',diagnostics:true}))
eq(boom.status,2);eq(boom.diagnostics.events.find(e=>e.event==='error').code,'VM_ARITHMETIC')
eq(typeof boom.diagnostics.events.find(e=>e.event==='vm').trap.procedure,'string')
eq(boom.diagnostics.events.at(-1).status,'error')
eq(failure(()=>K.chart({day:9007199254740992,diagnostics:true})).diagnostics.vm_calls,0)
eq(failure(()=>K.chart({...request,longitudes:null,diagnostics:true},{epoch})).diagnostics.vm_calls,0)
eq(failure(()=>K.chart({day:0,chartType:[,9],diagnostics:true})).diagnostics.vm_calls,0)
const d=createDiagnostics(true)
for(let i=0;i<600;i++)d.event('test')
eq(d.report().events.length,512);eq(d.report().dropped_events,88)
d.error(Error('private raw input'));d.finish('error')
eq(d.report().events.length,512);eq(d.report().dropped_events,90)
eq(d.report().events.at(-2).event,'error');eq(d.report().events.at(-1).event,'complete')
eq(JSON.stringify(d.report()).includes('private raw input'),false)
failure(()=>checkPhase({elongation_deg:'12',half_tithi_index:1,tithi_30:2,tithi_fraction:'0'},'0','12',createDiagnostics(true)))
// Independent ingress ownership: start belongs to current lunation, end to next.
const c=(ingresses,eventsComplete=true)=>classifyLunation({start:'0',end:'30',ingresses,eventsComplete})
eq(c([]).kind,'adhika');eq(c(['0']).kind,'ordinary');eq(c(['30']).kind,'adhika')
eq(c(['0','29','30']).kind,'two_ingress');eq(c(['-1','0','29','30','31']).count,2)
eq(c([],false).status,'unavailable')
failure(()=>c(['1','1']));failure(()=>c(['2','1']))
failure(()=>classifyLunation({start:'1',end:'1',ingresses:[],eventsComplete:true}))
// Every half-tithi of one lunation and a complete signed yuga boundary set.
for(let h=0;h<60;h++){
 const day=L.event('half_tithi',h),x=K.chart({day,diagnostics:true})
 eq(x.panchanga.tithi.half_tithi_index,h)
 eq(x.panchanga.tithi.tithi_30,Math.floor(h/2)+1)
}
for(let m=-62;m<=62;m++){
 const day=L.event('month',m),x=K.chart({day,diagnostics:true}),ic=x.layers.earth.calendar.intercalation
 eq(ic.solar_ingresses,Math.ceil(30*(m+1)/31)-Math.ceil(30*m/31))
 eq(x.diagnostics.events.find(e=>e.event==='calendar').classification,ic.adhika?'adhika':'ordinary')
}
// Same SS constants and slots in full and selective modes.
const ss=model('surya-siddhanta')
for(const [n,d] of [[0,1],[1,2],[-1,2],[1872709,1],[1872710,1]]){
 const full=run(ss,[n,d]),selected=run(ss,[n,d,1])
 eq(full.status,0);eq(selected.status,0)
 for(const i of [0,2,4,6,10,12,16,20])eq(selected.output.slice(i,i+2),full.output.slice(i,i+2))
 eq(selected.steps<full.steps,true)
}
const rawTrap=run(ss,[161,86400000],{diagnostics:true})
eq(rawTrap.status,2);eq(rawTrap.trap.procedure,'rotor');eq(rawTrap.trap.op,'*')
for(const day of ['161/86400000','-161/86400000','1872709769305556/1000000000']){
 const x=K.chart({model:'surya-siddhanta-mean',day,chartType:'D9',diagnostics:true})
 eq(x.status,'partial');eq(x.diagnostics.vm_calls,11)
 eq(x.diagnostics.events.filter(e=>e.event==='invariant').every(e=>e.ok),true)
}
function http(body){
 let events={},status,result
 const req={method:'POST',url:'/chart',on:(k,v)=>{events[k]=v}}
 const res={writableEnded:false,writeHead(c){status=c},end(v){this.writableEnded=true;result=JSON.parse(v)}}
 const logs=[];handler(req,res,{logger:e=>logs.push(e)})
 events.data(Buffer.from(JSON.stringify(body)));events.end()
 return {status,result,logs}
}
const ok=http({day:0,diagnostics:true}),bad=http({day:'9223372036854775807',diagnostics:true})
eq(ok.status,200);eq(ok.result.diagnostics.vm_calls,3);eq(ok.logs.at(-1).event,'http_complete')
eq(bad.status,400);eq(bad.result.trap,2);eq(bad.result.diagnostics.events.at(-1).status,'error')
console.log('PASS '+checks+' diagnostic and calendar-boundary assertions')
