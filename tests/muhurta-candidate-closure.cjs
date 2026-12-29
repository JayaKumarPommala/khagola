'use strict'
const A=require('node:assert/strict'),M=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),F=require('../runtime/rational.cjs'),E=require('../runtime/muhurta-modules/martanda-events.cjs')
const frame='conventional_equal_sidereal',m=M.create('muhurta-martanda'),k=M.create('muhurta-kalpadruma')
let count=0,cat='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[cat]=(counts[cat]??0)+1}
function fails(f){A.throws(f);count++;counts[cat]=(counts[cat]??0)+1}
const run=(p,key,c,o={})=>p.evaluate({frame,...c},{fields:key,...o}).results[key]
const natal=i=>({index:i,frame,convention:'equal_sidereal_12_v1',source:'synthetic natal sign'})
const pos=i=>({longitude_deg:String(30*i+1),source:'synthetic exact position',frame})
const place=(c,b,i)=>{if(b==='sun'||b==='moon')c.longitudes[b]=String(30*i+1);else c.planet_positions[b]=pos(i)}
cat='vedha'
const pairs={sun:[[6,12],[10,4],[5,11],[3,9]],moon:[[3,9],[1,5],[10,4],[8,11],[2,7],[6,12]]}
const bodies=['sun','moon','mars','mercury','jupiter','venus','saturn']
for(const body of ['sun','moon']){
 const key='gochara_'+body+'_vedha_raw',exempt=body==='sun'?'saturn':'mercury',partner=Object.fromEntries(pairs[body].flatMap(([a,b])=>[[a,b],[b,a]]))
 const evidence=M.profiles['muhurta-martanda'].fields[key].pair_evidence
 eq(evidence.map(x=>x.pair),pairs[body]);eq(evidence.every(x=>x.verse==='10.2'&&x.source_tier==='digital_transcription_provisional'),true)
 for(const reference of ['both_from_natal','blocker_from_target'])for(let j=0;j<12;j++)for(let h=1;h<=12;h++)for(let s=0;s<12;s++){
  const t=(j+h-1)%12,origin=reference==='both_from_natal'?j:t,p=partner[h],blocked=p===undefined?-1:(origin+p-1)%12,other=(blocked+1+12)%12
  const c={longitudes:{},planet_positions:{}}
  for(const b of bodies)place(c,b,other)
  place(c,body,t);place(c,'mars',s);place(c,exempt,blocked<0?0:blocked)
  const r=run(m,key,c,{janmaRashi:natal(j),martandaVedha:{reference,scope:'seven_classical_bodies',source:'synthetic declared policy'}})
  eq(r.raw_match,s===blocked);eq(r.effective_match,null)
 }
}
const opts={janmaRashi:natal(0),martandaVedha:{reference:'both_from_natal',scope:'seven_classical_bodies',source:'synthetic'}}
const c={longitudes:{sun:'61',moon:'1'},planet_positions:{mars:pos(8)}}
eq(run(m,'gochara_sun_vedha_raw',c,opts).raw_match,true)
eq(run(m,'gochara_sun_vedha_raw',{...c,planet_positions:{}},opts).status,'unavailable')
eq(run(m,'gochara_sun_vedha_raw',c,{janmaRashi:natal(0)}).status,'unavailable')
eq(run(m,'gochara_sun_vedha_raw',{longitudes:{sun:'1'}},opts).raw_match,false)
const uncertain={longitudes:{sun:'61',moon:'1'},planet_positions:{mars:{...pos(8),longitude_deg:'240',angular_error_deg:'1/3600'},mercury:pos(0),jupiter:pos(0),venus:pos(0)}}
eq(run(m,'gochara_sun_vedha_raw',uncertain,opts).status,'underdetermined')
cat='ingress'
const event=i=>({policy:E.INGRESS,frame,axis:'model_day',entered_sign:i,time:'1',eventsComplete:true,source:'synthetic event'})
const sides=['both','before','after','before','before','after','both','before','after','after','before','after']
for(let i=0;i<12;i++){
 const o={martandaIngress:event(i)}
 eq(run(m,'sankranti_window_side',{},o).value,sides[i])
 eq(run(m,'sankranti_preferred_part',{},o).value,[0,1,3,9,11].includes(i)?'night':'day')
 if(sides[i]==='both'){eq(run(m,'sankranti_single_side_window',{day:'1'},o).reason,'both_sides_duration_allocation_pending');continue}
 const len=F.Q(i===9?40:30,60),a=sides[i]==='before'?F.sub(F.Q(1),len):F.Q(1),b=sides[i]==='after'?F.add(F.Q(1),len):F.Q(1)
 for(const [t,expected] of [[F.sub(a,F.Q(1,86400)),false],[a,true],[F.sub(b,F.Q(1,86400)),true],[b,false]]){
  const r=run(m,'sankranti_single_side_window',{day:F.str(t)},o);eq(r.raw_match,expected);eq(r.start,F.str(a));eq(r.end,F.str(b));eq(r.duration_days,F.str(len))
 }
}
eq(run(m,'sankranti_single_side_window',{day:'1'}).status,'unavailable')
eq(run(m,'sankranti_single_side_window',{day:'1'},{martandaIngress:{...event(2),error_days:'1/86400'}}).status,'unavailable')
fails(()=>run(m,'sankranti_single_side_window',{day:'1'},{martandaIngress:{...event(2),error_days:'-1'}}))
eq(run(m,'sankranti_single_side_window',{day:'1'},{martandaIngress:{...event(2),eventsComplete:false}}).status,'unavailable')
cat='houses'
const hp={housePolicy:'whole_sign_relative_from_declared_ascendant',janmaRashi:natal(7)}
const houseRules=[['marriage_moon_house_core_exclusion','moon',[1,6,7,12]],['marriage_venus_house_core_exclusion','venus',[3,6,7]],['marriage_mercury_house_core_exclusion','mercury',[7,10]],['marriage_mars_house_core_exclusion','mars',[7,8]],...['mercury','venus','jupiter'].map(b=>['marriage_'+b+'_waiver_house_match',b,[1,4,5,7,9,10]])]
for(const [key,b,targets] of houseRules)for(let j=0;j<12;j++)for(let h=1;h<=12;h++){
 const c={activity:{id:'marriage'},longitudes:{},planet_positions:{lagna:pos(j)}}
 place(c,b,(j+h-1)%12)
 const r=run(m,key,c,hp);eq(r.raw_match,targets.includes(h));eq(r.effective_match,null)
}
eq(run(m,'marriage_moon_house_core_exclusion',{activity:{id:'marriage'},longitudes:{moon:'0'}},hp).status,'unavailable')
eq(run(m,'marriage_moon_house_core_exclusion',{activity:{id:'marriage'},longitudes:{moon:'30'},angular_error_deg:{moon:'1/3600'},planet_positions:{lagna:pos(0)}},hp).status,'underdetermined')
cat='star_pairs'
for(let w=0;w<7;w++)for(let n=0;n<27;n++)eq(run(m,'marriage_mrityuda_weekday_star',{day:'1/2',sunrise:{start:'0',end:'1',weekday:w,source:'synthetic'},activity:{id:'marriage'},nakshatra:{index:n}}).raw_match,[16,20,23,0,4,8,12][w]===n)
eq(M.profiles['muhurta-martanda'].fields.marriage_mrityuda_weekday_star.pair_evidence.map(x=>x.index),[16,20,23,0,4,8,12])
cat='door_cycle'
const seq=[...Array(4).fill('head'),...Array(8).fill('corners'),...Array(8).fill('door_frame'),...Array(3).fill('threshold'),...Array(4).fill('center')]
const star=i=>F.str(F.Q(40*i+1,3))
for(let s=0;s<27;s++)for(let n=0;n<27;n++){
 const r=run(k,'quoted_door_cakra_sector',{activity:{id:'door_installation'},longitudes:{sun:star(s),moon:star(n)}})
 eq(r.value,seq[(n-s+27)%27]);eq(r.source_tier,'source_based_reconstruction');eq(r.source_witness_id,'uou_dvs104_attributed_excerpt')
}
eq(run(k,'quoted_door_cakra_sector',{longitudes:{sun:'0',moon:'0'}}).status,'unavailable')
cat='integration'
const select=R.select({rules:['muhurta-martanda'],ruleFields:{'muhurta-martanda':['gochara_sun_vedha_raw','sankranti_single_side_window']},ruleInputs:{'muhurta-martanda':{...opts,martandaIngress:event(2)}},ruleContext:{ruleIdentities:true}})
const full={...c,frame,day:'1',planet_positions:{...c.planet_positions,mercury:pos(0),jupiter:pos(0),venus:pos(0)}}
const rec=R.evaluateContext(full,select).ruleIdentitiesByProvider['muhurta-martanda']
eq(rec.gochara_sun_vedha_raw.value,true);eq(rec.sankranti_single_side_window.value,true)
for(const [p,keys] of [[m,['gochara_sun_vedha_raw','gochara_moon_vedha_raw','sankranti_window_side','sankranti_preferred_part','sankranti_single_side_window','marriage_mrityuda_weekday_star',...houseRules.map(x=>x[0])]],[k,['quoted_door_cakra_sector']]])for(const key of keys){eq(p.fields().includes(key),false);eq(p.fields('all').includes(key),true)}
console.log('PASS '+count+' candidate closure assertions '+JSON.stringify(counts))
