"""Source-profile evidence, not universal predictive judgments. Standard library only."""
from classical7 import *
TRI={1,5,9}; DUST={6,8,12}
SOURCES={'nature':'BPHS 3.11 https://vedicastroguide.blogspot.com/2012/08/brihat-parashara-hora-sashtra-chapter-3.html','strength':'BPHS 27.2-6,10-11 https://enjoylearningsanskrit.com/scriptures/parashara/chapter-27/ ; numerical profile https://barbarapijan.com/bpa/Graha/bala_BPHS_ch27_StrengthWeights.htm','lordship':'BPHS 34.2-12 https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html','yoga':'BPHS 35.7,16-17; 36.3-6 https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html','dasha':'BPHS general dasha effects, transcript and https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf'}
def nature8(x,state=None):
 e=(norm(x['Moon'])-norm(x['Sun']))%360
 n={p:'challenge' for p in ('Sun','Mars','Saturn','Rahu','Ketu')};n.update(Jupiter='support',Venus='support',Moon='support' if 0<e<180 else 'challenge' if e>180 else 'unknown')
 pos=state.graha_signs if state is not None else tuple(sign(x[p]) for p in P)
 contacts=[p for i,p in enumerate(P) if p in n and pos[i]==pos[3]]
 n['Mercury']='challenge' if any(n[p]=='challenge' for p in contacts) else 'unknown' if any(n[p]=='unknown' for p in contacts) else 'support'
 return n

def positional8(x,a,n=None,base=None,prior=None):
 n=nature8(x) if n is None else n; out=strength6(x,a) if base is None else {p:dict(v) for p,v in base.items()}; b=paksha_bala(x['Sun'],x['Moon'])
 from exact_buffer import PackedVargas,PI,INDEX
 packed=isinstance(prior,PackedVargas)
 for p in P[:7]:
  z=out[p]; parity=1 if p in ('Moon','Venus') else 0
  if packed:
   w=prior.word_at(PI[p]);z['ojayugma']=15*(((w&1)==parity)+(((w>>INDEX[9])&1)==parity))
  else:z['ojayugma']=15*sum((prior[p][d] if prior is not None else varga(x[p],d))%2==parity for d in (1,9))
  dec=0 if p in ('Sun','Mars','Jupiter') else 1 if p in ('Mercury','Saturn') else 2
  z['drekkana_sanskrit_27_6']=15*int(norm(x[p])%30//10==dec)
  z['paksha_base']=b if n[p]=='support' else 60-b if n[p]=='challenge' else None
  z['paksha_moon_doubling_variant']=2*z['paksha_base'] if p=='Moon' and z['paksha_base'] is not None else None
 return out

def varga_dignity8(x,prior=None,friends=None):
 from packed_evidence import PACKED,PackedDignity
 if PACKED.get() and prior is not None and friends is not None:return PackedDignity(x,prior,friends)
 out={}
 for p in P[:7]:
  rows=[]
  for d in (1,2,3,7,9,12,30):
   s=prior[p][d] if prior is not None else varga(x[p],d);q=L[s];f=(friends[p][q] if friends is not None else friendship(p,q,x))['compound']
   rows.append({'division':d,'sign':s,'lord':q,'compound_natal':f,'own':p==q,'candidate_weight':30 if p==q else {2:20,1:15,0:10,-1:4,-2:2}[f]})
  out[p]={'rows':rows,'total':None,'reason':'Moolatrikona and divisional friendship convention not finalized'}
 return out

def lordship8(a):
 return {p:{'houses':hs,'kendra':sorted(set(hs)&K),'trikona':sorted(set(hs)&TRI),'growth_challenge':sorted(set(hs)&{3,6,11}),'dusthana':sorted(set(hs)&DUST),'eighth_lord_luminary_exception':8 in hs and p in ('Sun','Moon'),'distinct_kendra_trikona':any(k!=t for k in hs if k in K for t in hs if t in TRI),'non_lagna_kendra_trikona':bool(set(hs)&(K-{1}) and set(hs)&(TRI-{1}))} for p in P[:7] for hs in [[h for h in range(1,13) if L[(a+h-1)%12]==p]]}

def yoga8(a,x,combust_jupiter=None,n=None):
 n=nature8(x) if n is None else n; j=sign(x['Jupiter']); angular=any(house(j,r) in K for r in (a,sign(x['Moon'])))
 contacts=[p for p in P if p!='Jupiter' and n[p]=='support' and (sign(x[p])==j or j in aspects(p,sign(x[p])))]
 lord=L[j]; enemy=lord!='Jupiter' and natural('Jupiter',lord)==-1
 checks={'angular':angular,'benefic_contact':bool(contacts),'not_debilitated':dignity('Jupiter',x['Jupiter'])!='debilitated','not_natural_enemy_sign':not enemy,'not_combust':None if combust_jupiter is None else not combust_jupiter}
 st='not_formed' if False in checks.values() else 'unresolved' if None in checks.values() else 'formed_under_profile'
 occupied={sign(x[p]) for p in P[:7]}; modal={s%3 for s in occupied}; special=[('Rajju','Musala','Nala')[next(iter(modal))]] if len(modal)==1 else []
 sankhya=('Gola','Yuga','Shula','Kedara','Pasha','Dama','Veena')[len(occupied)-1]
 return {'gajakesari':{'checks':checks,'contacts':contacts,'status':st},'nabhasa':{'ashraya':special,'sankhya_candidate':sankhya,'sankhya_status':'suppressed' if special else 'pending other Nabhasa exclusions'},'mangal':mangal(a,x)}

def dasha8(a,x,elapsed,intervals=None,n=None,ls=None):
 n=nature8(x) if n is None else n;ls=lordship8(a) if ls is None else ls
 return [{'planet':p,'start':s,'end':e,'occupied_house':house(sign(x[p]),a),'owned_houses':ls.get(p,{}).get('houses',[]),'nature':n[p],'dispositor':L[sign(x[p])],'strength_status':'partial'} for p,s,e in (dasha(x['Moon'],elapsed) if intervals is None else intervals)]

def ashtaka8(a,x,transit,av=None):
 av=ashtakavarga(a,x) if av is None else av;return {p:{'transit_sign':sign(transit[p]),'own_bhinna_points':av['bhinna'][p][sign(transit[p])],'sarva_points':av['sarva'][sign(transit[p])],'interpretation':None} for p in P[:7]}

def compute8(d,state_sink=None):
 state_sink={} if state_sink is None else state_sink
 out=compute7(d,state_sink);x=out['birth_longitudes'];a=state_sink['natal'].anchors[0]; b=datetime.fromisoformat(d['birth']);t=datetime.fromisoformat(d['selected']);n=nature8(x,state_sink['natal']);ls=lordship8(a)
 out['classical8']={'sources':SOURCES,'nature':n,'strength':positional8(x,a,n,out["strength_components"],out["vargas"]),'varga_dignity':varga_dignity8(x,out["vargas"],out["friendship"]),'lordship':ls,'yoga':yoga8(a,x,n=n),'dasha':dasha8(a,x,elapsed_days(b,t)/F('365.2425'),out['dasha'],n,ls),'ashtakavarga_transit_lookup':ashtaka8(a,x,out['transit_longitudes'],out['ashtakavarga']),'sudarshana_candidate':classical(a,x,out['classical_sudarshana']['year'],n,state_sink['natal'],out['ashtakavarga'],out['vargas']),'final_judgment':None,'status':'partial source profiles; no universal precedence'}
 return out
