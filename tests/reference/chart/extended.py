from core import *
VARGAS=(1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60)
def varga_reference(x,n):
 x=norm(x); s=sign(x); d=x%30; j=int(d*n//30); even=s%2==1
 if n==1:return s
 if n==2:return (3,4)[(j+int(not even))%2]
 if n==3:return (s+4*j)%12
 if n==4:return (s+3*j)%12
 if n==30:
  ends, signs=([5,12,20,25,30],[1,5,11,9,7]) if even else ([5,10,18,25,30],[0,10,8,2,6])
  return next(v for e,v in zip(ends,signs) if d<e)
 starts={7:s+6*even,9:s+8*(s%3),10:s+8*even,12:s,16:4*(s%3),20:(0,8,4)[s%3],24:3 if even else 4,27:3*(s%4),40:6*even,45:4*(s%3),60:s}
 return (starts[n]+j)%12
def varga(x,n):
 from chakra_links import varga_link
 return varga_link(x,n)
# Each row is contributor; each column is target in P[:7] order. BJ IX.1–7 transcription.
RAW=[['124789AB','3678AB','356AB','569BC','1234789AB','8BC','12478AB'],['36AB','1367AB','36B','2468AB','2579B','1234589BC','36B'],['124789AB','23569AB','12478AB','124789AB','12478AB','3569BC','356ABC'],['3569ABC','134578AB','356B','13569ABC','124569AB','3569B','689ABC'],['569B','1478ABC','6ABC','68BC','123478AB','589AB','56BC'],['67C','34579AB','68BC','1234589B','2569AB','1234589AB','6BC'],['124789AB','356B','14789AB','124789AB','356C','34589AB','356B'],['346ABC','36AB','136AB','12468AB','1245679AB','1234589B','1346AB']]
# A=10 B=11 C=12; table encodes favourable contributions, not dot/line terminology.
def ashtakavarga(a,x):
 from chakra_bitmap import ashtaka_rows
 return ashtaka_rows([sign(x[p]) for p in P[:7]]+[a],RAW)
def trikona_reduce(points):
 out=list(points)
 for i in range(4):
  group=[i,i+4,i+8]; m=min(out[k] for k in group)
  for k in group:out[k]-=m
 return out
FRIENDS={'Sun':('Moon Mars Jupiter','Mercury'),'Moon':('Sun Mercury','Mars Jupiter Venus Saturn'),'Mars':('Sun Moon Jupiter','Venus Saturn'),'Mercury':('Sun Venus','Mars Jupiter Saturn'),'Jupiter':('Sun Moon Mars','Saturn'),'Venus':('Mercury Saturn','Mars Jupiter'),'Saturn':('Mercury Venus','Jupiter')}
def friendship(p,q,x):
 if p==q:return {'natural':'self','temporary':None,'compound':None}
 f,n=FRIENDS[p]; natural=1 if q in f.split() else 0 if q in n.split() else -1
 temp=1 if house(sign(x[q]),sign(x[p])) in (2,3,4,10,11,12) else -1
 return {'natural':natural,'temporary':temp,'compound':natural+temp}
def extra_yogas(a,x):
 h=lambda p:house(sign(x[p]),a); lord=lambda k:L[(a+k-1)%12]; dust={6,8,12}; out=[]
 for k,n in [(6,'Harsha'),(8,'Sarala'),(12,'Vimala')]:
  if h(lord(k)) in dust:out.append(n)
 if sign(x['Sun'])==sign(x['Mercury']):out.append('Budha Aditya (basic)')
 if sign(x['Moon'])==sign(x['Mars']):out.append('Chandra Mangala (basic conjunction)')
 if house(sign(x['Jupiter']),sign(x['Moon'])) in K:out.append('Gajakesari (basic Moon profile)')
 return out
NATURAL_MATRIX=tuple(tuple('self' if p==q else 1 if q in FRIENDS[p][0].split() else 0 if q in FRIENDS[p][1].split() else -1 for q in P[:7]) for p in P[:7])
def friendship_matrix(state):
 pos=state.graha_signs;out={}
 for i,p in enumerate(P[:7]):
  row={};out[p]=row
  for j,q in enumerate(P[:7]):
   n=NATURAL_MATRIX[i][j]
   if i==j:row[q]={'natural':'self','temporary':None,'compound':None}
   else:
    t=1 if (pos[j]-pos[i])%12 in (1,2,3,9,10,11) else -1
    row[q]={'natural':n,'temporary':t,'compound':n+t}
 return out

def integrated(a,x,year,elapsed,state=None):
 assert set(x)==set(P) and 0<=a<12 and year>=1
 if (norm(x['Ketu'])-norm(x['Rahu']))%360!=180:raise ValueError('Nodes must be opposite')
 from chakra_bitmap import ChakraBitmap
 state=state if state is not None else ChakraBitmap.build(a,x)
 refs=state.anchors; s=(a+year-1)%12; av=ashtakavarga(a,x)
 from packed_evidence import PACKED
 if PACKED.get():
  from exact_buffer import ExactAngles,PackedVargas
  import os
  if os.environ.get("SC_VARGA_LAYOUT")=="joint":
   from varga_joint import JointVargas
   vg=JointVargas(ExactAngles(x))
  elif os.environ.get("SC_VARGA_LAYOUT")=="shared":
   from varga_joint import SharedVargas
   vg=SharedVargas(ExactAngles(x))
  elif os.environ.get("SC_VARGA_LAYOUT")=="direct":
   from varga_direct import DirectVargas
   vg=DirectVargas(ExactAngles(x))
  else:vg=PackedVargas(ExactAngles(x))
 else:vg={p:{n:varga(v,n) for n in VARGAS} for p,v in x.items()}
 return dict(rings=rings(a,x,state),active_sign=s,active_houses=[house(s,r) for r in refs],classical_fallback=len(set(refs))!=3,vargas=vg,ashtakavarga=av,yogas=yoga(a,x,state)+extra_yogas(a,x),dasha=dasha(x['Moon'],elapsed),panchanga=panchanga(x['Sun'],x['Moon']),mangal=mangal(a,x,state),friendship=friendship_matrix(state),input_status='supplied mathematical longitudes; not automatic birth computation')
