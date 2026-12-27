# SS tabular conjunction and solar ingress experiment (1900–2100)

## Scope

This is a standalone exact-rational reference provider and event-scan tool, not a new birth-chart model registration. It ports only the native-ss Sun/Moon single-manda path and its two sine-table witnesses; no modern ephemeris, fitted constants, auxiliary planets, ayana, or physical observer correction is used. The ingress frame is native nirayana. Elongation is invariant under a common rotation, but a different ingress frame would be a different experiment. Existing chart UI/API, model registry, and SVM ISA/runtime are unchanged. The reference implementation uses host arbitrary-precision BigInt rationals, not checked 64-bit SVM instructions; porting the true-motion path to SVM requires an explicit precision/word-range design.

Source repository: JayaKumarPommala/native-ss, feature/native-ss-engine-optimization, source files:
- optimized/ss_accuracy/exact.py, blob ae193738b3cf094b747d91ccf757ae91dde37ca5
- optimized/ss_accuracy/epoch_rules.py, blob e571ea20bac5ffe3e67a0b0233ad876c72109f92
- optimized/ss_accuracy/planet_rules.py, blob a2e8bbe3fa0c06b768e4605fb75fff6d506fd07f

The JavaScript port follows their exact rational interpolation, creation-derived Kali phase origins, and single manda correction. It is not an execution of the original Python package or independent manuscript collation. Source loci SS I.29–58, II.17–45. Solar apsis starts at 77.13 degrees and moves at 387 revolutions per kalpa; lunar apsis starts at 90 degrees and moves at 488203 revolutions per mahayuga. Sun/Moon mean phases start at zero. Both tables are preserved independently.

## Complete root enumeration within this mathematical model

For an unwrapped angle f(t), enumerate every integer multiple of spacing lying between its endpoint values on the closed search interval. Ingress spacing is 30 degrees; conjunction spacing is 360 degrees of true lunar minus solar longitude. The provider supplies a global strictly positive lower speed bound and a finite upper bound, not merely sampled velocity values.

The table's folded signed jyā has Lipschitz constant at most 60 units per degree. For Sun/Moon, absolute bhujaphala is bounded by 3438*32/360 < 306, so inverse interpolation uses only the first two segments (increments at least 224). Pulsating paridhi = p - abs(jya)/(3*3438), p = 14 or 32. The derivative magnitude of jya*paridhi/360 with respect to jya is at most p/360. Therefore the correction is globally Lipschitz in anomaly with constant at most (p*60/360)*(15/4)/224 < 1/10, including piecewise knots. True longitude rate is bounded by mean rate ± 1/10 times absolute mean-apsis relative rate. Subtract solar upper from lunar lower to get a positive elongation lower bound. These bounds are checked in createSS for each declared table. This proves strict monotonicity for the specified continuous piecewise-tabular model. A generic provider must supply valid bounds; this implementation does not certify arbitrary providers.

The root solver brackets every enumerated level by these speed bounds and bisects using exact fractions. It checks signs, strictly disjoint same-stream brackets and complete consecutive ordinal coverage. The default bracket width is <= 1/86400 day (one second). This is mathematical numerical resolution, not physical or historical accuracy. Event streams carry both endpoints, midpoint, signed endpoint residuals, ordinal, frame, witness, coverage range and completeness. Closed stream boundaries are included; concatenating separate streams requires deduplication of shared exact roots.

## Lunation ownership and uncertainty

For conjunction brackets A=[aL,aU], B=[bL,bU], an ingress bracket I=[iL,iU] is definitely included if iL >= aU and iU < bL. It is definitely excluded if iU < aL or iL >= bU. Otherwise ownership is ambiguous. Count lower/upper bounds conservatively; an ambiguous count returns underdetermined, not the classification of a midpoint. Exact point brackets reduce to classifyLunation's [start,end) policy. Count 0=adhika, 1=ordinary, 2=two_ingress, >2=multiple_ingress. Month naming, dropped month identity, year pairing, and sunrise ownership are separate rule-layer work. Incomplete streams are unavailable; inconsistent streams are rejected.

## Reproduce

```sh
node tools/ss-event-scan.cjs 1900 2100 GRETIL_NUMBER_WORDS
node tools/ss-event-scan.cjs 1900 2100 RANGANATHA_RECURRENCE
node tools/ss-event-scan.cjs 1900 2100 GRETIL_NUMBER_WORDS --full > ss-events.json
make events-test
```

Date labels are proleptic Gregorian under the explicitly chosen nominal JD 588465.5 at native Kali day zero, with no UT/TT certification, epoch-meridian adjustment or observational calibration. Start native day 1826555, end native day 1899969 (1900-01-01 through 2100-12-31 inclusive). Only complete consecutive conjunction pairs are classified.

## Results

Both witnesses independently: 2487 conjunctions, 2412 ingresses, 2486 complete lunations, 2402 ordinary, 79 adhika, 5 two_ingress, 0 multiple_ingress, 0 underdetermined. All 2486 classifications and ordinals agree between witnesses. There are 4972 witness/lunation rows in data/ss-event-lunations-1900-2100.csv. It preserves exact native-day bracket endpoints, counts and included ingress ordinals and targets; use --full for every ingress bracket and residual. The 1-second bracket width bounds the numerical root location for the specified arithmetic only.

| Conjunction-to-conjunction nominal dates | Ingress longitudes | Nearest preceding/following zero-ingress lunation (index difference) |
| --- | --- | --- |
| 1963-12-16 to 1964-01-15 | 240,270 | 3,3 |
| 1983-01-14 to 1983-02-13 | 270,300 | 4,1 |
| 2028-12-16 to 2029-01-14 | 240,270 | 2,3 |
| 2047-12-17 to 2048-01-15 | 240,270 | 1,2 |
| 2085-11-17 to 2085-12-17 | 210,240 | 1,3 |

The nearest zero-ingress neighbors are diagnostic relationships, not certified traditional year pairing or dropped month names. Two-ingress events are realized in this specified mathematical model, not observed or validated against a regional calendar. Duration enclosure across the scanned complete lunations is [1264807/43200,1718627/57600] days (~29.27794 to 29.83727); the earlier proposed 29.345738–29.769188 bounds do not enclose this sample. The shortest and longest sampled durations do not prove global extrema. Balance check: 2402+2*5=2412 counted ingress events; 79-5=74 excess lunations. The GRETIL scan used 103852 angle evaluations and the Ranganatha scan 103896; this is not a latency benchmark. The 2047 first ingress follows the opening conjunction by about 193 seconds, a useful close-boundary fixture. Differences in actual astronomical conventions or historical time mapping may change civil dates or classification.

Validation: 63756 full-scan assertions (bracket width, endpoint signs, ordering, consecutive ordinal coverage, counts and witness parity), plus the separate event-stream suite. Executed committed JS in an isolated harness, not production Node transport, the original Python native-ss package, C/WASM, or SVM true-motion execution. No UI changes or new opcodes.
