'use strict'
const assert=require('node:assert/strict')
const C=require('../runtime/rule-certainty.cjs'),M=require('../runtime/muhurta-cintamani.cjs'),Y=require('../runtime/siddhantic-yoga.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),A=require('../runtime/atharvana.cjs')
const {createDiagnostics}=require('../runtime/diagnostics.cjs')
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
function fail(f){assert.throws(f);checks++}
const {Q,mod,add,sub,str}=F,frame='lahiri_sidereal',eps=Q(1,1000000)
const sunrise=w=>({start:'0',end:'1',weekday:w,source:'synthetic fixture',axis:'model_day'})
const ctx=(w,t,n)=>({day:'1/2',day_axis:'model_day',frame,phase:{half_tithi_index:2*t,elongation_deg:String(t*12),tithi_30:t+1},nakshatra:{index:n},sunrise:sunrise(w),longitudes:{moon:str(Q(40*n,3)),sun:str(mod(sub(Q(40*n,3),Q(12*t)),Q(360)))}})
const tkeys=['siddha_tithi','visa','dagdha','hutasana'],nkeys=['yamaghanta','sarvarthasiddhi','utpata','mrtyu','kana','siddhi','utpata_group']
const v=[4,6,7,2,8,9,7],d=[12,11,5,3,6,8,9],h=[12,6,7,8,9,10,11],ym=[9,15,5,18,2,3,12],sv=[[0,7,11,12,18,20,25],[3,4,7,16,21],[0,2,8,25],[2,3,4,12,16],[0,6,7,16,26],[0,6,16,21,26],[3,14,21]],b=[15,19,22,26,3,7,11],group=['Utpāta','Mṛtyu','Kāṇa','Siddhi']
const tExpected=(w,t)=>[[5,3,2,6,4][t%5]===w,t+1===v[w],t+1===d[w],t+1===h[w]]
const nExpected=(w,n)=>[n===ym[w],sv[w].includes(n),...Array.from({length:4},(_,i)=>(n-b[w]+27)%27===i)]
function boolCheck(r,values){const unique=[...new Set(values)];eq(r.status,unique.length===1?'determined':'underdetermined');eq(r.raw_match,unique.length===1?unique[0]:null);eq(r.effective_match,null)}
for(let w=0;w<7;w++){
 for(let t=0;t<30;t++){
  const c=ctx(w,t,0),r=M.evaluate(c,{fields:tkeys}).results
  for(let i=0;i<4;i++)boolCheck(r[tkeys[i]],[tExpected(w,t%15)[i]])
  const uncertain={...c,phase:{...c.phase,elongation_error_deg:'1/1000000'}}
  const u=M.evaluate(uncertain,{fields:tkeys}).results
  for(let i=0;i<4;i++)boolCheck(u[tkeys[i]],[tExpected(w,(t+14)%15)[i],tExpected(w,t%15)[i]])
 }
 for(let n=0;n<27;n++){
  const c=ctx(w,0,n),r=M.evaluate(c,{fields:nkeys}).results
  for(let i=0;i<6;i++)boolCheck(r[nkeys[i]],[nExpected(w,n)[i]])
  const off=(n-b[w]+27)%27
  eq(r.utpata_group.offset,off);eq(r.utpata_group.value,group[off]??'none')
  const u=M.evaluate({...c,angular_error_deg:{moon:'1/1000000',sun:'0'}},{fields:nkeys}).results
  for(let i=0;i<6;i++)boolCheck(u[nkeys[i]],[nExpected(w,(n+26)%27)[i],nExpected(w,n)[i]])
  const possible=[...new Set([(n+26-b[w]+27)%27,off].map(i=>group[i]??'none'))]
  eq(u.utpata_group.status,possible.length===1?'determined':'underdetermined')
  eq(u.utpata_group.value,possible.length===1?possible[0]:null)
 }
}
for(let i=0;i<27;i++){
 const a=Q(40*i,3)
 for(const [x,k] of [[a,i],[mod(sub(a,eps),Q(360)),(i+26)%27],[mod(add(a,eps),Q(360)),i]]){
  const y=Y.evaluate({frame,longitudes:{sun:'0',moon:str(x)}}).results.nitya_yoga
  eq(y.index,k);eq(y.name,Y.NAMES[k]);eq(y.execution,'svm_checked_rational')
 }
 const u=Y.evaluate({frame,longitudes:{sun:'0',moon:str(a)},angular_error_deg:{moon:'1/1000000'}}).results.nitya_yoga
 eq(u.status,'underdetermined');eq(u.possible_indices,[(i+26)%27,i].sort((a,b)=>a-b))
}
eq(Y.evaluate({frame,longitudes:{sun:'359',moon:'1'}}).results.nitya_yoga.index,0)
const big=Y.evaluate({frame,longitudes:{sun:'0',moon:'400000000000000000001/30000000000000000000'}}).results.nitya_yoga
eq(big.index,1);eq(big.execution,'host_exact_rational')
eq(Y.evaluate({frame:'tropical',longitudes:{sun:'0',moon:'1'}}).results.nitya_yoga.status,'unavailable')
eq(Y.evaluate({frame,longitudes:{sun:'0'}}).results.nitya_yoga.status,'unavailable')
fail(()=>Y.evaluate({frame,longitudes:{sun:'0',moon:'1'},angular_error_deg:{sun:'-1'}}))
eq(C.sectors('0','10/3','1000000000000').indices.length,108)
eq(C.sectors('12','12','0').indices,[1])
eq(C.sectors('0','12','1/1000000').indices,[0,29])
fail(()=>C.sectors('0','7','0'))
const all=M.evaluate({...ctx(6,0,0),phase:{...ctx(6,0,0).phase,elongation_error_deg:'360'},angular_error_deg:{moon:'360'}},{fields:'all'}).results
eq(all.siddha_tithi.status,'underdetermined');eq(all.utpata_group.possible.sort(),[...group,'none'].sort())
eq(all.vinasa.status,'unavailable');eq(all.amritasiddhi.status,'unavailable')
const a=A.evaluate({...ctx(0,1,0),phase:{...ctx(0,1,0).phase,elongation_error_deg:'1/1000'}},{fields:'tithi',sunrise:sunrise(0)}).results.tithi
eq(a.status,'underdetermined');eq(a.siddhartha_match,false);eq(a.siddhartha_match_status,'determined')
const input={...ctx(6,18,8),phase:{half_tithi_index:37,elongation_deg:'225649945071/1000000000',tithi_30:19},longitudes:{sun:'251.308818773',moon:'116.958763844'}}
const sel=R.select({rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],ruleFields:{atharvana:['tithi','vara','yoga'],'muhurta-cintamani':'all'},ruleContext:{sunrise:sunrise(6)}})
const before=JSON.stringify(input),diag=createDiagnostics(true),result=R.evaluateContext(input,sel,diag),by=result.rulesByProvider
eq(JSON.stringify(input),before);eq(Object.keys(by),['atharvana','muhurta-cintamani','siddhantic-yoga']);eq(by.atharvana.results.vara.index,6);eq(by['muhurta-cintamani'].results.siddha_tithi.raw_match,true);eq(by['muhurta-cintamani'].results.utpata_group.offset,24);eq(by['siddhantic-yoga'].results.nitya_yoga.name,'Viṣkambha');eq(result.ruleComparisons.map(x=>x.status),['agreement','different_semantics'])
eq(diag.report().events.filter(x=>x.event==='rule_provider_complete').length,3)
eq(diag.report().vm_calls,3);eq(JSON.stringify(diag.report()).includes('116.958763844'),false)
const legacy=R.evaluateContext(input,R.select({rules:'atharvana',ruleFields:'tithi'}))
eq(Object.keys(legacy),['rules']);eq(legacy.rules.source_tier,undefined)
const noSun=R.evaluateContext({...input,sunrise:undefined},R.select({rules:['atharvana','muhurta-cintamani'],ruleFields:{atharvana:'vara','muhurta-cintamani':'visa'}}))
eq(noSun.rulesByProvider.atharvana.results.vara.status,'unavailable');eq(noSun.rulesByProvider['muhurta-cintamani'].results.visa.status,'unavailable')
for(const request of [{rules:[]},{rules:['atharvana','atharvana']},{rules:['missing']},{rules:['atharvana',1]},{rules:['atharvana'],ruleFields:['vara']},{rules:['atharvana'],ruleFields:{'siddhantic-yoga':'nitya_yoga'}},{rules:['atharvana'],ruleInputs:{atharvana:{unknown:true}}},{rules:['atharvana'],ruleInputs:{atharvana:null}},{rules:['siddhantic-yoga'],ruleFields:{'siddhantic-yoga':'pata'}}])fail(()=>R.select(request))
fail(()=>R.evaluateContext(input,R.select({rules:['atharvana','muhurta-cintamani'],ruleInputs:{atharvana:{sunrise:sunrise(6)},'muhurta-cintamani':{sunrise:sunrise(0)}}})))
const jd=R.evaluateContext({...input,epoch_julian_date:'1000'},R.select({rules:'atharvana',ruleFields:'vara',ruleContext:{sunrise:{...sunrise(6),axis:'julian_date_ut',start:'1000',end:'1001'}}}))
eq(jd.rules.results.vara.index,6)
const r0={semantic_id:'shared',context_key:'frame',input_key:'same',rule_id:'a',edition_id:'v1',status:'determined',value:true}
for(const [change,status] of [[{},'agreement'],[{value:false},'disagreement'],[{input_key:'other'},'input_difference'],[{context_key:'other'},'incompatible_context'],[{semantic_id:'other'},'different_semantics'],[{status:'underdetermined',value:null},'underdetermined'],[{status:'unavailable',value:null},'unavailable'],[{edition_id:'v2'},'edition_difference'],[{rule_id:'b',edition_id:'v2'},'agreement']])eq(R.compareRecords(r0,{...r0,...change}),status)
const direct={...ctx(0,1,0),angular_error_deg:{sun:'0',moon:'1/1000'}}
eq(M.evaluate(direct,{fields:'visa'}).results.visa.status,'determined')
eq(A.evaluate(direct,{fields:'tithi'}).results.tithi.siddhartha_match,false)
eq(A.evaluate(direct,{fields:'tithi'}).results.tithi.status,'underdetermined')
eq(A.evaluate({phase:{half_tithi_index:2,status:'underdetermined'}},{fields:'karana'}).results.karana.status,'underdetermined')
eq(M.evaluate({...input,day:null},{fields:'visa'}).results.visa.status,'unavailable')
fail(()=>R.evaluateContext(input,R.select({rules:'atharvana',ruleFields:'vara',ruleContext:{sunrise:sunrise(0)}})))
eq(R.evaluateContext({...input,day:null,epoch_julian_date:undefined},R.select({rules:'atharvana',ruleFields:'vara',ruleContext:{sunrise:{...sunrise(6),axis:'julian_date_ut'}}})).rules.results.vara.status,'unavailable')
eq(all.vinasa.source_tier,'unresolved')
console.log('PASS '+checks+' multi-rule and exact boundary assertions')
