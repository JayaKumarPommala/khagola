# SS full-planet longitude profiles

## Scope

New opt-in profiles: ss-full-gretil and ss-full-ranganatha. Seven grahas use
source-tabular corrections; Rahu and Ketu are mean nodes 180 degrees apart.
Existing mean and true-luminary models remain separate. No new SVM opcodes,
modern fitted corrections, or changes to the source revolution counts.
True node corrections, velocity/station events, physical latitude/horizon
certification and traditional calendar naming are not implemented by these
profiles. Optional model-geometric Lagna and continuous observer events are
available through the separate `ss-continuous` observer mode; see
[CONTINUOUS_OBSERVER.md](CONTINUOUS_OBSERVER.md).

Source implementation: native-ss, feature/native-ss-engine-optimization,
optimized/ss_accuracy/planet_rules.py (a2e8bbe3fa0c06b768e4605fb75fff6d506fd07f),
epoch_rules.py (e571ea20bac5ffe3e67a0b0233ad876c72109f92), exact.py
(ae193738b3cf094b747d91ccf757ae91dde37ca5).
SS I.29–58, II.29–45 and II.56–57. These are code/source witnesses, not
independent manuscript collation. The original Python package was inspected
but not executed in this run.

## Calculation

The source reference derives Kali phases from elapsed creation years and
the source revolution counts using arbitrary-precision fractions. The
planetary phase, manda and sighra equations reuse the existing exact jyā
interpolator. For sighra, the reference floors the square root to 30 decimal
places using integer square root; it is high precision, not an exact rational
representation of an irrational root.

For mean L, apsis A and sighrocca C:
1. s1 = sighra(L,C); l1 = L+s1/2
2. m1 = manda(l1,A); l2 = l1+m1/2
3. m2 = manda(l2,A); l3 = L+m2
4. s2 = sighra(l3,C); true longitude = (l3+s2) mod 360

The checked SVM kernel uses microdegrees and 10^-5 jyā-length units.
Exactly 32 input words: 3 phase words, 4 integer paridhi endpoints and 25
table entries. Signed interpolated jyā, cosine, pulsating paridhi, inverse
interpolation, and Newton integer square root all execute on existing
instructions. Five independent planet calls plus one existing luminary call;
phase reduction remains on the host. Nominal source latitude is computed
from corrected node and final triangle hypotenuse following II.56–57.
This latitude has no separately validated numerical or physical error bound.
The luminary and node bounds are retained independently.

## Numerical bound

For the two frozen tables, the complementary jyā vector at the knots has
norm < 1.01R, R=3438; linear interpolation preserves that upper bound by
convexity. Maximum sighra paridhi 262 degrees therefore yields a vector
perturbation <0.736R, and the normalized inverse argument magnitude is
<2585. The inverse slope over this range is <=3.75/154 degrees per jyā unit.
The triangle side is >=R(1-262/360), before numerical rounding. With
jyā slope <=60 and endpoint difference <=3, the vector rate is <63
jyā units/degree; the normalized-vector derivative is bounded by 1/h.
This gives a conservative correction Lipschitz bound of 8 for sighra.
For manda the bound is 1. At a fixed quantized phase, interpolation and
arithmetic truncations contribute <30 microdegrees per correction
(using <10^-5 jyā interpolation and root truncation, <10^-6 degree
paridhi truncation, and the same inverse slope bound).
Propagating the initial <1 microdegree phase errors and half-step division
rounding gives <0.001 degree final error; the declared conservative
bound is 0.002 degree per star-planet (7.2 arcsec). These are engineering
bounds relative to the specified tabular reference, not observation.
Diagnostics independently evaluate the high-precision reference and
enforce longitude and stage bounds. Nominal latitude, varga and source
geometry are not certified physical coordinates.

## Correction discovered in legacy rotor

The Mercury auxiliary node was initialized at 7.08 degrees in the full
rotor table. Source creation-year phase with -488 revolutions per kalpa
is 20.88 degrees (522/25). Both native-ss exact and native_model derive
the latter using the same creation calculation. Corrected the old SVM
origin word 708 -> 2088 and its fixture. This changes the auxiliary node
only; mean chart mode skips it, and the four-stage geocentric longitude
does not use the node.

## API

```js
const K = require('./runtime/sky.cjs')
const engine = K.create({
 model:'ss-full-gretil',
 epoch:{dateTime:'-003101-02-18T00:00:00',calendar:'julian',
        clock:'local_mean',earth:{longitude:'75.78'}}
})
const r = engine.birth({
 birth:{dateTime:'2026-12-27T01:32:40-06:00'},
 earth:{latitude:'32.81',longitude:'-96.95'},
 chartType:['D1','D9'],
 rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],
 ruleFields:{atharvana:['vara','karana','tithi'],
             'muhurta-cintamani':['siddha_tithi','utpata_group'],
             'siddhantic-yoga':['nitya_yoga']},
 ruleContext:{observerGeometry:{model:'ss-tabular',
   witness:'GRETIL_NUMBER_WORDS',ayanaSign:1}},
 diagnostics:true
})
```

The selected native witness must agree with observer geometry. All nine
position error bounds are retained in layers.planets.angular_error_deg.
The shared angular rules consume only Sun/Moon errors. This fixes an
integration failure caused by passing the nine-body error map to a
two-luminary rule contract. A supplied value cannot override a known
bounded native position unless exactly equal. Chart signs, nakshatra and
pada have separate certainty metadata; divisional outputs are nominal.
Four correction angles, corrected node, triangle hypotenuse and nominal
latitude are available in body.native_details. Diagnostic records contain
only program work, witness and invariant flags, not raw date/longitude.

## Tests and fixture

Run make ss-planets-test (new numerical/source and chart tests).
Isolated JS execution of committed code:
- 19,152 numerical/source assertions, 366 signed/fractional samples per
  witness, 3,660 final planetary longitude and 14,640 stage comparisons,
  732 node opposition checks, legacy rotor phase parity and the 1860
  printed worked values (within 3 arcminutes). Maximum sampled final
  longitude error 0.000005220129816 degree, stage 0.000003942822805 degree.
- 136 full chart integration assertions across both witnesses.
- Existing multi-rule chart 51, shared engine 40, birth-time 2014 and
  SVM 11301 assertions. Total in these runs: 32694.

Fixture is the existing December 27 2026 01:32:40 CST Irving research
instant, not a claim of current observed positions. GRETIL full profile:
Sun 250.975147, Moon 113.583390, Mars 133.479127, Mercury 249.738900,
Jupiter 127.660162, Venus 204.044437, Saturn 335.999420,
Rahu 302.809711, Ketu 122.809711 degrees. Raṅganātha differs in Mars
133.481260 and Saturn 335.999229 degrees. All nine bodies have identical
nominal D1/D9 signs between witnesses at this instant. Only Lagna is
unavailable. Saturday sunrise vara, Krishna Caturthi, Balava, Aslesha
pada 3, Viṣkambha. Selected rule/chart request: 19 VM calls, 12414 steps
per witness; host computation excluded. The prior modern-reference pada 4
is not forced onto native predictions. Real Node transport, C/WASM and
production latency were not run; the isolated JS harness supplied module
files and SHA-256 implementation checked against the abc known vector.
