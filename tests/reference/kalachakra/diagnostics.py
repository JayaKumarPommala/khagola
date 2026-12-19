"""Opt-in JSON accuracy events. Never serialize raw requests or exception messages."""
from contextlib import contextmanager
from contextvars import ContextVar
from fractions import Fraction
from functools import wraps
import json
import logging
from time import perf_counter_ns
from uuid import uuid4

_log = logging.getLogger('kalachakra.accuracy')
_log.addHandler(logging.NullHandler())
_scope = ContextVar('kalachakra_accuracy', default=None)

@contextmanager
def accuracy_trace(*, source='supplied', logger=None):
    """Group one calculation and its projections under a random non-user ID."""
    if source not in ('supplied','birth_model','comparison','reference'):
        raise ValueError('unknown accuracy source')
    parent = _scope.get()
    trace = parent[0] if parent else uuid4().hex
    if logger is None:
        logger = parent[2] if parent else _log
    token = _scope.set((trace,source,logger))
    try:
        yield trace
    finally:
        _scope.reset(token)

def enabled():
    return _scope.get() is not None or _log.isEnabledFor(logging.INFO)

def emit(event, **fields):
    context = _scope.get()
    if context is None:
        return
    trace,source,logger = context
    try:
        write=logger.warning if event=='calculation_error' or fields.get('delta_days') else logger.info
        write(json.dumps(dict(event=event,trace=trace,source=source,**fields),
                               default=str,sort_keys=True,separators=(',',':')))
    except Exception:
        # A failing diagnostic sink must never change the selected period.
        pass

def traced(fn):
    @wraps(fn)
    def run(*args,**kwargs):
        if not enabled():
            return fn(*args,**kwargs)
        if _scope.get() is None:
            with accuracy_trace():
                return run(*args,**kwargs)
        start = perf_counter_ns()
        try:
            result = fn(*args,**kwargs)
        except Exception as exc:
            emit('calculation_error',stage=fn.__name__,error_type=type(exc).__name__)
            raise
        emit('stage_complete',stage=fn.__name__,duration_ns=perf_counter_ns()-start)
        return result
    return run

def boundary(result,clock):
    # Civil-day floor is applied after adding the local birth clock.
    for level in ('major','minor'):
        days = clock + result[level][2]*result['year_days']
        seconds = (days%1)*86400
        emit('calendar',level=level,policy=result['policy'],year_days=result['year_days'],
             clock_applied=result['policy']!='tutorial' and bool(clock),
             seconds_since_midnight=seconds,seconds_until_next_day=86400-seconds)

def compare_boundary(result,birth,delta_days,*,fraction_digits):
    """delta_days is calculated date minus reference date. Assumes nearest rounding."""
    from .engine import _civil_origin,_rounding_window
    early,late,radius=_rounding_window(result,fraction_digits)
    _,clock=_civil_origin(result,birth)
    end=clock+result['major'][2]*result['year_days']
    target=end//1-delta_days
    # Conditional on the same period and birth row, not a proof of rounding.
    fields=dict(delta_days=delta_days,fraction_digits=fraction_digits,
                uncertainty_seconds=radius*86400,
                seconds_to_midnight=min(end%1,1-end%1)*86400,
                ambiguous=(end-early)//1!=(end+late)//1,
                within_rounding_window=(end-early)//1<=target<=(end+late)//1)
    emit('date_comparison',**fields)
    return fields
