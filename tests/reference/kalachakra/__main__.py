"""Print a single period as JSON. Accept decimals and exact ratios."""
import argparse
import json
from datetime import datetime
from . import DEFAULT_POLICY, timing, projected_dates, WIDTH, accuracy_trace
from contextlib import nullcontext

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--moon',required=True,help='sidereal longitude in degrees')
    parser.add_argument('--elapsed',default='0',help='elapsed period years')
    parser.add_argument('--policy',default=DEFAULT_POLICY,help='Mahadasha continuation (default: family)',choices=[*WIDTH,'tutorial'])
    parser.add_argument('--birth',type=datetime.fromisoformat,help='ISO birth instant for date labels')
    parser.add_argument('--accuracy-log',action='store_true',help='write diagnostic JSON lines to stderr')
    parser.add_argument('--fraction-digits',type=int,help='precision of the rounded pada fraction, not longitude digits')
    args=parser.parse_args()
    if args.fraction_digits is not None and not args.birth:
        parser.error('--fraction-digits requires --birth')
    if args.accuracy_log:
        import logging
        logger=logging.getLogger('kalachakra.accuracy')
        logger.setLevel(logging.INFO)
        logger.addHandler(logging.StreamHandler())
        logger.propagate=False
    try:
        with accuracy_trace() if args.accuracy_log else nullcontext():
            r=timing(args.moon,args.elapsed,policy=args.policy)
            if args.birth:
                r['projected_dates']=projected_dates(r,args.birth,fraction_digits=args.fraction_digits)
    except (ValueError,ZeroDivisionError,OverflowError) as exc:
        parser.error(str(exc))
    print(json.dumps(r,default=str,indent=2))

if __name__=='__main__':
    main()
