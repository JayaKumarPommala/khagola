"""Lossless packed BPHS 74 house evidence and direct JSON writer.
Only serialization scope uses this representation; public mutable API unchanged.
"""
from contextvars import ContextVar
from contextlib import contextmanager
import json,io
from core import P,L,house
from chakra_bitmap import BITS
PLANETS=tuple(P); LORDS=tuple(PLANETS.index(p) for p in L)
NATURES=('support','challenge','unknown','exempt')
VARGAS=(1,2,3,9,12,30)
PACKED=ContextVar('packed_house_scope',default=False)
@contextmanager
def packed_scope():
    tok=PACKED.set(True)
    try: yield
    finally: PACKED.reset(tok)

def encode_vargas(prior,x):
    from extended import varga
    from exact_buffer import PackedVargas,INDEX
    if isinstance(prior,PackedVargas):
        return tuple(sum(((w>>INDEX[d])&15)<<(4*i) for i,d in enumerate(VARGAS)) for w in (prior.word_at(i) for i in range(9)))
    return tuple(sum((prior[p][d] if prior is not None else varga(x[p],d))<<(4*i) for i,d in enumerate(VARGAS)) for p in PLANETS)

def nature_word(natures):
    return sum(NATURES.index(natures[p])<<(2*i) for i,p in enumerate(PLANETS))

class PackedHouse:
    __slots__=('word','vargas')
    def __init__(self,s,reference,state,nature,vargas):
        self.word=s|(house(s,reference)<<4)|(state.occupants(s)<<8)|(state.aspects(s)<<17)|(nature<<26)|(state.graha_sign(LORDS[s])<<44)
        self.vargas=vargas
    @classmethod
    def from_word(cls,word,vargas):
        obj=cls.__new__(cls);obj.word=word;obj.vargas=vargas;return obj
    def __getitem__(self,key):
        if key=='sign':return self.word&15
        if key=='house':return (self.word>>4)&15
        raise KeyError(key)

# All fragments below are ASCII by construction, matching the legacy encoder.
NUM=tuple(str(i).encode() for i in range(16))
PN=tuple(json.dumps(p).encode() for p in PLANETS)
NN=tuple(json.dumps(n).encode() for n in NATURES)
NK=tuple(n+b': ' for n in NN)
VK=tuple(json.dumps(str(d)).encode()+b': ' for d in VARGAS)
SOURCES=b'["74.8", "74.9", "74.10", "74.11", "74.12", "74.13", "74.14", "74.15", "74.16", "74.17"]'

def _indices(mask):
    while mask:
        bit=mask&-mask;yield bit.bit_length()-1;mask^=bit

class Writer:
    __slots__=('out','dump','arrays','varga_fragments','rows')
    def __init__(self):
        self.out=io.BytesIO(); self.dump=json.JSONEncoder(default=str,allow_nan=False).encode
        self.arrays={0:b'[]'};self.varga_fragments={};self.rows={}
    def array(self,m):
        a=self.arrays.get(m)
        if a is None:
            a=b'['+b', '.join(PN[i] for i in _indices(m))+b']';self.arrays[m]=a
        return a
    def varga(self,w):
        a=self.varga_fragments.get(w)
        if a is None:
            a=b'{'+b', '.join(k+NUM[(w>>(4*i))&15] for i,k in enumerate(VK))+b'}';self.varga_fragments[w]=a
        return a
    def row(self,row):self.word(row.word,row.vargas)
    def word(self,w,vargas):
        key=(w,vargas);cached=self.rows.get(key)
        if cached is not None:
            end=self.out.tell();self.out.seek(cached[0]);data=self.out.read(cached[1]);self.out.seek(end);self.out.write(data);return
        s=w&15;h=(w>>4)&15;om=(w>>8)&511;am=(w>>17)&511;n=(w>>26)&0x3ffff;ls=(w>>44)&15;lord=LORDS[s]
        pm=om or am or 1<<lord; allp=tuple(_indices(om))+tuple(_indices(am&~om)) if om|am else (lord,)
        method=b'"occupation"' if om else b'"aspect"' if am else b'"lord_fallback"'
        counts=[0,0,0,0]
        for i in _indices(pm):counts[(n>>(2*i))&3]+=1
        delta=counts[0]-counts[1];unknown=counts[2]
        indication=b'"unresolved"' if unknown and abs(delta)<=unknown else b'"support"' if delta>0 else b'"challenge"' if delta<0 else b'"mixed_or_neutral"'
        # Direct byte fragments, never create a row/nature/count/Varga evidence dictionary.
        result=b''.join((b'{"sign": ',NUM[s],b', "house": ',NUM[h],b', "lord": ',PN[lord],b', "occupants": ',self.array(om),b', "aspectors": ',self.array(am),b', "primary": ',self.array(pm),b', "method": ',method,b', "planet_natures": {',b', '.join(PN[i]+b': '+NN[(n>>(2*i))&3] for i in allp),b'}, "primary_counts": {',b', '.join(NK[i]+NUM[c] for i,c in enumerate(counts)),b'}, "count_indication": ',indication,b', "lord_contact": ',b'true' if (om|am)&(1<<lord) else b'false',b', "lord_sign": ',NUM[ls],b', "varga_evidence": {',b', '.join(PN[i]+b': '+self.varga(vargas[i]) for i in allp),b'}, "strength_status": "not_final", "sources": ',SOURCES,b'}'))
        self.rows[key]=(self.out.tell(),len(result));self.out.write(result)
    def ring(self,v):
        self.out.write(b'[')
        for i,(w,) in enumerate(iter_unpack('<Q',v.data)):
            if i:self.out.write(b', ')
            self.word(w,v.vargas)
        self.out.write(b']')
    def full_vargas(self,v):
        from exact_buffer import INDEX,PI
        from extended import VARGAS as ALL
        keys=tuple(json.dumps(str(n)).encode()+b': ' for n in ALL)
        def row(p):
            w=v.word_at(PI[p]);return PN[PI[p]]+b': {'+b', '.join(k+NUM[(w>>INDEX[n])&15] for n,k in zip(ALL,keys))+b'}'
        return b'{'+b', '.join(map(row,v.order))+b'}'
    def basic_cell(self,c):
        state=c.state;s=c.sign;om=state.occupants(s);am=state.aspects(s)
        if state.order==PLANETS:occ=self.array(om);asp=self.array(am)
        else:
            occ=b'['+b', '.join(json.dumps(p).encode() for p in state.order if om&BITS[p])+b']'
            asp=b'['+b', '.join(json.dumps(p).encode() for p in state.order if am&BITS[p])+b']'
        self.out.write(b''.join((b'{"sign": ',NUM[s],b', "house": ',NUM[house(s,c.anchor)],b', "lord": ',PN[LORDS[s]],b', "occupants": ',occ,b', "aspectors": ',asp,b'}')))
    def basic_ring(self,r):
        self.out.write(b'[')
        for i in range(12):
            if i:self.out.write(b', ')
            self.basic_cell(r[i])
        self.out.write(b']')
    def branch(self,v,depth=0):
        # Only traverse known packed branches; other subtrees go straight to C JSON encoder.
        if isinstance(v,PackedHouse):self.row(v);return
        if isinstance(v,PackedBasicCell):self.basic_cell(v);return
        if isinstance(v,PackedBasicRing):self.basic_ring(v);return
        if isinstance(v,dict):
            self.out.write(b'{')
            for i,(k,x) in enumerate(v.items()):
                if i:self.out.write(b', ')
                self.out.write(self.dump(k).encode());self.out.write(b': ')
                if k=='vargas' and hasattr(x,'words'):self.out.write(self.full_vargas(x))
                elif k=='areas' and type(x).__name__=='PackedNarratives':x.write(self)
                elif k=='qualified_interpretation_details' and isinstance(x,dict):self.branch(x,depth+1)
                elif isinstance(x,PackedDignity):self.out.write(write_dignity(x))
                elif isinstance(x,PackedTemporary):self.out.write(write_temporary(x,self))
                elif isinstance(x,PackedRing):self.ring(x)
                elif isinstance(x,PackedBasicCell):self.basic_cell(x)
                elif isinstance(x,PackedPrastara):self.out.write(write_prastara(x))
                elif k in ('classical8','classical_sudarshana','sudarshana_candidate','rings','houses','readings','sign','house','evidence','reading_evidence','ashtakavarga') and isinstance(x,(dict,list,PackedHouse)):
                    self.branch(x,depth+1)
                else:self.out.write(self.dump(x).encode())
            self.out.write(b'}')
        elif isinstance(v,list):
            self.out.write(b'[')
            for i,x in enumerate(v):
                if i:self.out.write(b', ')
                self.branch(x,depth+1)
            self.out.write(b']')
        else:self.out.write(self.dump(v).encode())

def encode(v):
    writer=Writer();writer.branch(v);return writer.out.getvalue()

DIGNITY_DIVS=(1,2,3,7,9,12,30)
DIGNITY_KEYS=tuple(str(v).encode() for v in DIGNITY_DIVS)
DIGNITY_REASON=b'"Moolatrikona and divisional friendship convention not finalized"'
WEIGHTS=(2,4,10,15,20,30)
class PackedDignity:
    __slots__=('words',)
    def __init__(self,x,prior,friends):
        words=[]
        for p in PLANETS[:7]:
            w=0
            from exact_buffer import PackedVargas,PI,INDEX
            packed=isinstance(prior,PackedVargas)
            pr=prior.word_at(PI[p]) if packed else prior[p]
            for i,d in enumerate(DIGNITY_DIVS):
                s=(pr>>INDEX[d])&15 if packed else pr[d];q=L[s];f=friends[p][q]['compound'];code=5 if p==q else f+2
                w|=(s|(code<<4))<<(7*i)
            words.append(w)
        self.words=tuple(words)

def write_dignity(v):
    result=[]
    for i,w in enumerate(v.words):
        rows=[]
        for j,k in enumerate(DIGNITY_KEYS):
            cell=(w>>(7*j))&127;s=cell&15;code=cell>>4;own=code==5
            rows.append(b''.join((b'{"division": ',k,b', "sign": ',NUM[s],b', "lord": ',PN[LORDS[s]],b', "compound_natal": ',b'null' if own else str(code-2).encode(),b', "own": ',b'true' if own else b'false',b', "candidate_weight": ',str(WEIGHTS[code]).encode(),b'}')))
        result.append(PN[i]+b': {"rows": ['+b', '.join(rows)+b'], "total": null, "reason": '+DIGNITY_REASON+b'}')
    return b'{'+b', '.join(result)+b'}'

# Annual evidence: 16-bit records. Group masks retain every Graha identity.
from struct import pack,iter_unpack
class PackedTemporary:
    __slots__=('data',)
    def __init__(self,reference,state,natures):
        buf=bytearray();challenge=0
        def add(h,v,k,mask):buf.extend(pack('<H',mask|(h<<9)|(k<<13)|((v-24)<<15)))
        for i,p in enumerate(PLANETS):
            h=house(state.graha_sign(i),reference);n=natures[p];bit=1<<i
            if n=='challenge':challenge|=bit
            if n=='support' and h in (1,4,5,7,8,9,10):add(h,24,0,bit)
            if p=='Rahu':add(h,24,1,bit)
            if n=='challenge' and h in (3,6,11):add(h,25,0,bit)
            if n=='support' and h in (6,12):add(h,25,2,bit)
        for h in range(1,13):
            mask=state.occupants((reference+h-1)%12)&challenge
            if mask.bit_count()>1:add(h,25,3,mask)
        self.data=bytes(buf)
KINDS=(b'"support"',b'"challenge"',b'"text_variant_unresolved"',b'"multiple_challenging_planets"')
def write_temporary(v,writer):
    out=[]
    for (w,) in iter_unpack('<H',v.data):
        mask=w&511;h=(w>>9)&15;kind=(w>>13)&3;verse=b'25' if w>>15 else b'24'
        if kind==3:
            out.append(b'{"verse": '+verse+b', "house": '+NUM[h]+b', "planets": '+writer.array(mask)+b', "kind": '+KINDS[kind]+b', "threshold_status": "candidate; many not quantified"}')
        else:
            out.append(b'{"verse": '+verse+b', "planet": '+PN[mask.bit_length()-1]+b', "house": '+NUM[h]+b', "kind": '+KINDS[kind]+b'}')
    return b'['+b', '.join(out)+b']'


class PackedRing:
    """Twelve direct-access 48-bit logical house words in aligned storage."""
    __slots__=('data','vargas')
    def __init__(self,bases,reference,nature,vargas):
        self.data=pack('<12Q',*(bases[(reference+i)%12]|((i+1)<<4)|(nature<<26) for i in range(12)))
        self.vargas=vargas
    def __len__(self):return 12
    def __getitem__(self,i):
        from struct import unpack_from
        if i<0:i+=12
        if not 0<=i<12:raise IndexError(i)
        return PackedHouse.from_word(unpack_from('<Q',self.data,8*i)[0],self.vargas)
    def __iter__(self):
        for (w,) in iter_unpack('<Q',self.data):yield PackedHouse.from_word(w,self.vargas)

def base_house_words(state):
    from shared_evidence import shared
    def build():
        pos=state.graha_signs;occ=state.occupancy;asp=state.aspectors
        return tuple(s|(((occ>>(9*s))&511)<<8)|(((asp>>(9*s))&511)<<17)|(pos[LORDS[s]]<<44) for s in range(12))
    return shared(('packed_house_bases',state.structural,state.aspectors),build)

class PackedBasicCell:
    __slots__=('state','anchor','sign')
    def __init__(self,state,anchor,sign):self.state=state;self.anchor=anchor;self.sign=sign
    def __getitem__(self,key):
        from chakra_bitmap import names
        s=self.sign;state=self.state
        if key=='sign':return s
        if key=='house':return house(s,self.anchor)
        if key=='lord':return L[s]
        if key=='occupants':return names(state.occupants(s),state.order)
        if key=='aspectors':return names(state.aspects(s),state.order)
        raise KeyError(key)
class PackedBasicRing:
    __slots__=('state','anchor')
    def __init__(self,state,anchor):self.state=state;self.anchor=anchor
    def __len__(self):return 12
    def __getitem__(self,i):
        if i<0:i+=12
        if not 0<=i<12:raise IndexError(i)
        return PackedBasicCell(self.state,self.anchor,i)
    def __iter__(self):
        for i in range(12):yield self[i]

class PackedPrastara:
    __slots__=('data',)
    def __init__(self,masks):self.data=pack('<56H',*masks)
    def items(self):
        # Public compatibility fallback, not used by the direct writer.
        vals=tuple(w for (w,) in iter_unpack('<H',self.data))
        for i,p in enumerate(PLANETS[:7]):yield p,[[(w>>s)&1 for s in range(12)] for w in vals[8*i:8*i+8]]

def write_prastara(v):
    vals=tuple(w for (w,) in iter_unpack('<H',v.data))
    return b'{'+b', '.join(PN[i]+b': ['+b', '.join(b'['+b', '.join(b'1' if w&(1<<s) else b'0' for s in range(12))+b']' for w in vals[8*i:8*i+8])+b']' for i in range(7))+b'}'
