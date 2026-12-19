"""Independent Kālachakra API. All longitudes are in sidereal degrees."""
from .domain import S, P, L, F, norm, house, dasha, exact_decimal, NatalState
from .engine import (YEARS, CIVIL_YEAR, years, row, at, total, year_days,
                     division, endpoints, balance_fraction, projected_dates,
                     timing, chart)
from .gati import DEFAULT_POLICY, WIDTH, step, transition, annotations

def from_positions(lagna, positions, elapsed=0, *, policy=DEFAULT_POLICY, balance=None):
    """Compute the full chart from a zero-based Lagna sign and nine longitudes."""
    state = NatalState.build(lagna,positions)
    return chart(state,positions['Moon'],elapsed,policy=policy,natal=positions,
                 balance=balance)

from .diagnostics import accuracy_trace

# Opt in only for this private distribution. Keep the reference path intact.
import os as _os
if _os.environ.get('KALACHAKRA_BACKEND') == 'khagola':
    from khagola.native import timing, chart, from_positions
