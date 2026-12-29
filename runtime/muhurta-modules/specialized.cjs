'use strict'
// Dedicated textual adapters. Shared arithmetic lives in muhurta-engine.cjs.
// Each hook belongs to its named witness; unrelated modules cannot use it.
const wrap=fn=>({evaluate:fn})
const hooks={
 'muhurta-martanda':wrap(({c,o,key,d,meta,out})=>{
   if(d.kind==='martanda_house_math'){out.results[key]={...require('../martanda-house.cjs').evaluate(key,o),...meta};return true}
   if(d.kind==='martanda_visha_interval'){out.results[key]={...require('../martanda-intervals.cjs').visha(c,o,d),...meta};return true}
   if(d.kind==='martanda_lunation'){out.results[key]={...require('../martanda-intervals.cjs').lunation(c,o),...meta};return true}
 return false
 }),
 'muhurta-kalpadruma':wrap(({c,o,key,d,meta,out})=>{
   if(d.kind==='kalpadruma_quoted_year'){out.results[key]={...require('../kalpadruma-year.cjs').evaluate(o,d),...meta};return true}
 return false
 }),
 'muhurta-mala':wrap(({c,o,key,d,meta,out,p})=>{
   if(d.kind==='mala_word_numeral'||d.kind==='mala_digit_sequence'){out.results[key]={...require('../mala-numerals.cjs').evaluate(key,o,p),...meta};return true}
 return false
 }),
 'muhurta-padavi-subrahmanya':wrap(({c,o,key,d,meta,out})=>{
   if(d.kind==='padavi_commentary_chronogram'){out.results[key]={...require('../padavi-chronogram.cjs').evaluate(o,d),...meta};return true}
 return false
 }),
 vidyamadhaviya:wrap(({c,o,key,d,meta,out,jobs,get,missing})=>{
   if(d.kind==='triple'){
    const w=get('vara'),t=get('tithi30'),n=get('nakshatra')
    if(!w||!t||!n){out.results[key]=missing(meta,'weekday_tithi_nakshatra_required');return true}
    const [target,star]=d.weekdays[w[0]],allowed=w[0]===2?[14]:[target,target+15]
    // Conservative Cartesian product of marginal sets, never narrower than true joint set.
    const vals=[...new Set(t.flatMap(x=>n.map(y=>allowed.includes(x)&&y===star)))]
    jobs.push({key,meta,admitted:vals.map(Number),target:[1]});return true
   }

 return false
 })
}
module.exports=hooks
