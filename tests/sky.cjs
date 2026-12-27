'use strict'
const assert=require('node:assert/strict')
const L=require('../runtime/lagadha.cjs')
const {chart}=require('../runtime/sky.cjs')
const {parse}=require('../compiler/frontend.cjs')
const {lower,run}=require('../runtime/svm.cjs')
const {model}=require('../compiler/svm.cjs')
const {handler}=require('../runtime/lagadha-server.cjs')
let assertions=0
function eq(a,b){assert.deepEqual(a,b);assertions++}
const sky=model('sky')
// Reuse the original V16 source with a test-only entry point.
const ir=parse(false,['varga.kha'])
ir.procs.get('entry').code=[
 {op:'const',n:0,m:1,arg:'0'},{op:'input',n:1,m:1},
 {op:'call',n:1,m:1,arg:'vxpoint'},{op:'call',n:1,m:1,arg:'vxdecodepoint'},
 {op:'const',n:0,m:1,arg:'0'},{op:'emit',n:2,m:0}]
const legacy=lower(ir),boundaries=new Set()
for(let s=0;s<12;s++)for(const d of [60,45,40,27,24,16,7])for(let j=0;j<d;j++)boundaries.add(s*15120+j*15120/d)
let cases=0
for(const k of boundaries)for(const tick of [k,(k+181439)%181440]){
 const a=run(sky,[0,tick,504]),b=run(legacy,[tick]);eq(a.status,0);eq(b.status,0)
 const packed=BigInt.asUintN(64,BigInt(b.output[0]))
 for(let i=0;i<16;i++)eq(a.output[7+i],String((packed>>BigInt(4*i))&15n))
 const i=cases%16,selected=run(sky,[3,tick,504,1<<i])
 eq(selected.status,0)
 for(let j=0;j<16;j++)eq(selected.output[7+j],j===i?a.output[7+j]:'0')
 eq(selected.output.slice(0,7),a.output.slice(0,7))
 cases++
}
eq(cases,3600)
const s=L.chart({day:'915/62',chartType:'all',earth:{longitude:'75.78',latitude:'23.18'}})
eq(s.layers.earth.reference_day,'915/62');eq(s.layers.earth.local_mean_time_offset_days,'421/2000')
eq(s.layers.planets.phase.elongation_deg,'180');eq(s.panchanga.tithi.tithi_30,16)
eq(s.panchanga.nakshatra.name,'Magha');eq(Object.keys(s.charts).length,16)
eq(s.layers.stars.sectors.length,27);eq(s.layers.planets.bodies.mars.status,'not_computed')
eq(chart('90').candidate_count,67);eq(chart({longitude:'90',body:'sun'}).candidate_count,5)
const one=chart({longitude:'90',body:'sun',cycle:0})
eq(one.layers.earth.reference_day,'183/2');eq(one.layers.planets.bodies.sun.epoch_longitude_deg,'90')
eq(chart({longitude:'90',body:'sun',longitudes:{moon:one.layers.planets.bodies.moon.epoch_longitude_deg}}).layers.earth.reference_day,'183/2')
eq(chart({longitude:'90',body:'sun',cycle:0,longitudes:{moon:'0'}}).status,'no_exact_match')
const pair=L.birth({frame:'sidereal',chartType:'D1',longitudes:{sun:'10',moon:'90',mars:40,lagna:30},stars:{example:90}})
eq(pair.panchanga.tithi.tithi_30,7);eq(pair.charts.D1.ascendant_sign,1)
eq(pair.charts.D1.unknown.includes('jupiter'),true);eq(pair.layers.stars.catalog.example.nakshatra.name,'Punarvasu')
eq(pair.layers.earth.reference_day,null);eq(pair.status,'partial')
eq(chart({frame:'sidereal',longitudes:{sun:0,moon:0}}).panchanga.tithi.tithi_30,1)
eq(chart({frame:'sidereal',longitudes:{sun:0,moon:12}}).panchanga.tithi.tithi_30,2)
eq(chart({frame:'sidereal',longitudes:{moon:'360'}}).panchanga.tithi,null)
eq(chart({frame:'sidereal',longitudes:{moon:'-1'}}).layers.planets.bodies.moon.longitude_deg,'359')
eq(chart({day:0,earth:{longitude:0}}).layers.earth.local_mean_time_offset_days,'0')
for(const r of [{day:0,longitude:10},{longitude:0,cycle:67},{earth:{longitude:10}},{day:0,earth:{latitude:91}},{day:0,longitudes:{sun:1}},{day:0,frame:'tropical'}]){assert.throws(()=>chart(r));assertions++}
function http(method,url,body){
 let events={},status,result
 const req={method,url,on:(k,v)=>{events[k]=v}}
 const res={writableEnded:false,writeHead(c){status=c},end(v){this.writableEnded=true;result=JSON.parse(v)}}
 handler(req,res)
 if(events.data)events.data(Buffer.from(body??''))
 if(events.end)events.end()
 return {status,result}
}
eq(http('GET','/health').status,200)
eq(http('POST','/chart',JSON.stringify({day:0})).result.panchanga.tithi.tithi_30,1)
eq(http('POST','/birth','{"longitude":"90","body":"sun"}').result.candidate_count,5)
eq(http('POST','/chart','bad').status,400)
eq(http('POST','/chart',' '.repeat(65537)).status,413)
eq(http('GET','/bad').status,404)
console.log('PASS '+assertions+' sky API assertions; '+cases+' V16 boundary cases')
