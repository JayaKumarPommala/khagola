"""Request-local immutable-by-contract evidence sharing for serialization only.
Public calculate() retains independently mutable evidence by default.
"""
from contextvars import ContextVar
from contextlib import contextmanager
POOL=ContextVar('sc_evidence_pool',default=None)
@contextmanager
def serialization_scope():
    token=POOL.set({})
    try:yield
    finally:POOL.reset(token)
def shared(key,make):
    pool=POOL.get()
    if pool is None:return make()
    if key not in pool:pool[key]=make()
    return pool[key]
