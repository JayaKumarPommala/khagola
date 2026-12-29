'use strict'
// Dedicated textual adapters. Shared arithmetic lives in muhurta-engine.cjs.
const DV=require('../dipaka-vara.cjs')
function weekday(c,o){const v=DV.resolve(c,o);return v.status==='determined'?[v.index]:null}
function evaluate({c,o,key,d,meta,out,jobs,get,missing}){
   if(d.kind==='dipaka_boundary'){out.results[key]={...DV.resolve(c,o),...meta};return true}
   if(d.kind==='dipaka_physical_window'){out.results[key]={...DV.window(c,o,key,d),...meta};return true}
   if(d.kind==='dipaka_weekday_slot'){
    const w=get('dipaka_vara')
    if(!w){out.results[key]=missing(meta,'explicit_dipaka_vara_geometry_required');return true}
    out.results[key]={status:'determined',value:d.table[w[0]],slot_basis:'one_based_physical_partition_ordinal_only',...meta};return true
   }
   if(d.kind==='dipaka_weekday_pair'||d.kind==='dipaka_weekday_tithi'){
    const w=get('dipaka_vara'),t=get('tithi15')
    if(!w||!t){out.results[key]=missing(meta,'dipaka_weekday_and_tithi_required');return true}
    const vals=[...new Set(t.map(i=>Number(d.kind==='dipaka_weekday_pair'?d.by_class[i%5]===w[0]:d.by_weekday[w[0]]===i)))]
    jobs.push({key,meta,admitted:vals,target:[1]});return true
   }

 return false
}
module.exports={inputs:{dipaka_vara:weekday},evaluate}
