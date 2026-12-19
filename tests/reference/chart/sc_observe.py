"""Opt-in per-thread tracing. No input values or birth details emitted."""
import sys, time, json, logging, os
from pathlib import Path
from collections import defaultdict, Counter
from contextvars import ContextVar
from contextlib import contextmanager
from functools import wraps
from fractions import Fraction
ROOT=Path(__file__).resolve().parent
CACHE=ContextVar('sc_cache',default=None)
SIGNS=ContextVar('sc_signs',default=None)
LOG=logging.getLogger('sc.audit')
@contextmanager
def calculation_scope():
    token=CACHE.set({}); sign_token=SIGNS.set({})
    try: yield
    finally: SIGNS.reset(sign_token); CACHE.reset(token)
def exact_decimal(v):
    # Preserve the existing decimal-string interpretation, not the underlying IEEE ratio.
    if isinstance(v,Fraction):return v
    if type(v) is int:return Fraction(v)
    cache=CACHE.get()
    if cache is None or type(v) is not float:return Fraction(str(v))
    if v not in cache:cache[v]=Fraction(str(v))
    return cache[v]
PURE={'sign','varga','norm','dasha','nature8','ashtakavarga','strength6','elapsed_days','candidate_lagna','divisions','paksha_bala','lordship8','grahas','planet_nature','aspects'}
def fingerprint(v):
    if isinstance(v,dict):return ('dict',tuple((k,fingerprint(x)) for k,x in v.items()))
    if isinstance(v,(tuple,list)):return (type(v).__name__,tuple(map(fingerprint,v)))
    if isinstance(v,(str,int,float,Fraction,type(None))):return (type(v).__name__,v)
    if hasattr(v,'isoformat'):return (type(v).__name__,v.isoformat())
    raise TypeError
class Trace:
    def __init__(self):
        self.rows=defaultdict(lambda:[0,0,0,0]);self.stack={};self.seen=set();self.errors=Counter();self.edges=Counter();self.start=0
    def callback(self,f,event,arg):
        if event=='call':
            path=f.f_code.co_filename
            if not path.startswith(str(ROOT)+os.sep):return None
            f.f_trace_lines=False;f.f_trace_opcodes=False
            name=Path(path).name+':'+f.f_code.co_name+':'+str(f.f_code.co_firstlineno)
            row=self.rows[name];row[0]+=1
            if f.f_code.co_name in PURE:
                try:
                    k=(name,tuple(fingerprint(f.f_locals.get(n)) for n in f.f_code.co_varnames[:f.f_code.co_argcount]))
                    if k in self.seen:row[3]+=1
                    self.seen.add(k)
                except (TypeError,ValueError):pass
            parent=f.f_back
            while parent is not None and parent not in self.stack:parent=parent.f_back
            if parent is not None:self.edges[(self.stack[parent][0],name)]+=1
            self.stack[f]=[name,time.perf_counter_ns(),0,parent]
        elif event=='exception' and f in self.stack:
            typ=arg[0].__name__
            if typ not in ('StopIteration','GeneratorExit'):self.errors[(self.stack[f][0],typ)]+=1
        elif event=='return' and f in self.stack:
            name,start,child,parent=self.stack.pop(f);elapsed=time.perf_counter_ns()-start;row=self.rows[name];row[1]+=elapsed;row[2]+=max(0,elapsed-child)
            if parent in self.stack:self.stack[parent][2]+=elapsed
        return self.callback
    def __enter__(self):
        if sys.gettrace() is not None:raise RuntimeError('Existing trace active')
        self.start=time.perf_counter_ns();sys.settrace(self.callback);return self
    def __exit__(self,*exc):
        sys.settrace(None);self.elapsed=time.perf_counter_ns()-self.start
    def report(self):
        return {'trace_wall_ns':self.elapsed,'functions':sorted([dict(function=k,calls=v[0],inclusive_ns=v[1],exclusive_ns=v[2],repeated_arguments=v[3]) for k,v in self.rows.items()],key=lambda x:-x['exclusive_ns']),'edges':[dict(caller=a,callee=b,calls=n) for (a,b),n in self.edges.items()],'exception_events':[dict(function=k[0],type=k[1],count=v) for k,v in self.errors.items()]}
def audit(event,**fields):
    level=logging.ERROR if event.endswith('_error') else logging.INFO
    if LOG.isEnabledFor(level):LOG.log(level,json.dumps({'event':event,**fields},sort_keys=True))
