# Observer geometry, SS true-luminary SVM and pāta research extension

## Scope and commands

No astronomical constants, native epochs or SVM opcodes changed. Existing chart requests remain unchanged unless new models or options are selected. The implementation does not complete all planetary corrections, physical observer geometry, regional calendar naming, or a full manuscript collation.

```sh
make pending-geometry-test
make multi-rules-test
```

## Hybrid true-luminary astronomical models

Select model ss-true-gretil or ss-true-ranganatha. Both calculate exact reduced mean longitude and moving apsis phases on the host using the shared source reference, quantize them to 10^-6 degree, and calculate the single manda corrections for Sun and Moon in one existing-ISA SVM program. The existing chart projection and rule registry consume the resulting snapshot. The source jyā table is supplied as 25 read-only input words alongside four angular inputs, within the existing 32-input limit. No need for a common six-adapter scratch allocation. No true star-planets, physical Lagna or calendar naming are invented.

Numerical bound relative to the exact declared tabular model: 10^-5 degree (0.036 arcsec) per luminary. The exact model's correction Lipschitz constant is <0.1 with respect to anomaly; quantizing mean and apsis by <1 microdegree contributes <1.2 microdegrees to the output (using a conservative 2 microdegree anomaly bound). At fixed quantized phase, forward jyā interpolation truncates by <1 micro-unit, circle division by <1 microdegree, bhujaphala by <1 micro-unit plus propagated inputs. Since p<=32 and jyā<=3438, the resulting bhujaphala error is <11 micro-units; inverse slope <=3.75/224 and final truncation <1 microdegree. Sum comfortably below 10 microdegrees. This is not an observational error bound. Diagnostics independently replay exact native positions and reject departures from the bound. Snapshot carries angular_error_deg, nominal chart positions, separate nakshatra/pada certainty and phase uncertainty, propagated into rule providers. Arbitrary divisional chart positions remain nominal.

## Observer adapter

```js
const K=require('./runtime/sky.cjs')
const engine=K.create({model:'ss-true-gretil',epoch:{
 dateTime:'-003101-02-18T00:00:00',calendar:'julian',
 clock:'local_mean',earth:{longitude:'75.78'}
}})
const result=engine.birth({
 birth:{dateTime:'2026-12-27T01:32:40-06:00'},
 earth:{latitude:'32.81',longitude:'-96.95'},
 chartType:['D1','D9'],
 rules:['atharvana','muhurta-cintamani','siddhantic-yoga'],
 ruleFields:{atharvana:['vara','karana','muhurta'],
  'muhurta-cintamani':['siddha_tithi'],'siddhantic-yoga':['nitya_yoga']},
 ruleContext:{observerGeometry:{
  model:'ss-tabular',witness:'GRETIL_NUMBER_WORDS',ayanaSign:1
 }},
 diagnostics:true
})
```

Explicit observerGeometry also works with a configured SS mean-motion chart, where the separately identified tabular source supplies geometry rather than treating mean positions as true declination. A true-luminary chart requires matching witness. Unsupported models or missing absolute epoch/day/coordinates return unavailable. Conflicting caller geometry/sunrise and unknown observer options are rejected. The generic rotation and adapt functions accept declared frozen equatorial input and weekday anchor, including other providers; no implicit modern ephemeris, observer data or astronomy is invented for Lagadha.

SS II.28, II.56–58 and III.9–12: exact table declination, lunar latitude, signed triangular ayana. For horizon, use the Sun's frozen source declination evaluated at each local mean noon, a spherical right ascension reconstruction and a frozen apparent-noon correction from mean Sun vs corrected RA. Local day axis is derived once from the configured epoch and longitude. Five neighboring rotations include polar/no-crossing days. Geometric center horizon only: no atmospheric refraction, apparent semidiameter, continuous declination, physical sidereal-time or transit certification. The noon correction is a frozen approximation, not a continuous apparent-transit root.

For fixed declination, A=sin(phi)sin(delta), B=cos(phi)cos(delta); compare Q=g/sqrt(g²+s²) (or Q=0 for horizon) with [A-B,A+B] before division. For two crossings, invert the admitted sine envelope to bracket hour angle. Brackets are rounded outward to rational 10^-9-day endpoints under a declared binary64 sine envelope and noon error. Default numerical sine envelope 10^-6 and noon rounding guard 10^-9 day; not certified physical/rounding-error analysis of all binary64 operations. No tangency is guessed from rounded equality. Shadow intervals require all seven thresholds, ordered fourteen disjoint brackets and valid outer sunrise/sunset. Missing thresholds/tangencies return unavailable or underdetermined. The central zero-duration case remains supported for exact externally supplied shadow times by the legacy rule library, not asserted by this binary64 adapter.

Midpoint event times are emitted to legacy rule inputs only if classification is invariant across admitted endpoints: enclosing sunrise guard, proportional 15-slot boundary interval, or all shadow brackets. Returned event brackets remain available for audit. No inferred physical lagna or automatic modern reference retrieval.

Dec 27 fixture with explicitly selected + ayana: Saturday sunrise weekday, predicted geometric sunrise 2026-12-26 13:03:09 UT and 2026-12-27 13:04:11 UT (~07:03/07:04 CST). Earlier external modern rounded reference 07:28/07:29 CST. This ~25 min difference is a model/convention residual, not an accuracy claim. At 01:32:40 CST daylight and shadow muhurta unavailable. At later local daytime, 96 and 60 angula attained, 12 through 3 unattained under this frozen geometry. Native true chart Sun 250.975147°, Moon 113.583390°, E=222.608243°, Aslesha pada 3, Balava, Saturday vara. This is native, not the previously offset synchronized prediction; no silent replacement of modern reference.

## Nonmonotone pāta

```js
const {search}=require('./runtime/siddhantic-pata.cjs')
const report=search({
 start:'1872900',end:'1872930',witness:'GRETIL_NUMBER_WORDS',
 ayanaSign:1,tolerance:'1/1440'
},{diagnostics:true})
```

Separate event service, not nitya yoga. Port source geometry and configuration from native-ss optimized/ss_accuracy/mahapata_ss.py (blob d1fde88798836ace5c98e38a945e32dbd444b956) and planet_rules.py (a2e8bbe3fa0c06b768e4605fb75fff6d506fd07f). Solve both signed equations deltaS - relation*deltaM=0, relation +/-1. Source additive latitude, not spherical physical lunar declination. Chapter XI near-sum/same-opposite ayana family classification: Vaidhriti near 0 sum, opposite declinations; Vyatipata near 180 sum, equal declinations. Preserve explicitly declared numerical 90-degree branch window and XI.19 secondary near-equator 4.5-degree window as interpretations, not numeric textual assertions.

A global conservative residual Lipschitz bound 20 degrees/day follows from the already-validated luminary speed limits, |ayana'|<0.001, jyā slope <=60, inverse slope <=3.75/205 over 0..1397, lunar latitude slope <=4.5*60/3438 times lunar-node relative motion. Sum <20. For each cell [l,r], if |f(mid)|>L*(r-l)/2 it cannot contain any equality. Otherwise bisect to declared cell resolution; merge contiguous unresolved cells. Exact rationals throughout. Covers all possible roots conditional on declared model/bound and completed budget. No assertion of uniqueness, even for a sign-changing cluster; possible tangencies and closely spaced roots remain explicit. Merged brackets may exceed the cell tolerance. EventsComplete always false (not a unique certified event stream); root_cover_complete attests enclosure, not event count. Closed interval ownership, deduplicate shared boundaries in callers. No duration calculation or continuous physical certification. A budget exhaustion fails closed. Test scan: 3 candidates for + relation and 2 for - relation, 3 have determinate applicable family/branch under selected policy. 473 distinct geometry evaluations.

## Applicability and comparison

Muhurta Cintamani 1.31 region policy and 1.41–42 alternatives are optional. Supply ruleInputs['muhurta-cintamani'].applicabilityPolicy in multi mode, or flat ruleInputs for single provider:
{region:'huna'|'vanga'|'khasha'|'other'|'unknown',
 cancellation:'none'|'strong_moon'|'after_first_yama'|'travel_only'|'good_yoga'|'pure_lagna',
 evidence:{moon_strong:true|false,...}}
Evidence keys for chosen reading: moon_strong, after_first_yama, not_travel, good_yoga_present, lagna_pure. No automatic geographic mapping or determination of strength/activity; caller-attested evidence. Scope is implemented raw kuyoga matches, not every textual prohibition. One explicitly selected reading, never automatic OR of alternate opinions. effective_match is conditional; unknown evidence remains unavailable unless the result is invariant. No change to default raw rules. Source: digital 1907 transcription https://jyotisha.vedicreader.com/s/shl?s=befea988178, 1.31,41–42. Unverified Amritasiddhi/Vinasa and six named additional textual profiles remain unresolved rather than inventing tables.

Multi-rule output adds ruleIdentity containing SHA-256 context_key and input_key. These hash canonical sorted fields, normalized rational representations and absolute JD (when epoch available), common frame, observer coordinates, normalized sunrise intervals and angular/phase uncertainty. No hashes in logs. Context and input identities scope the implemented shared angular/weekday comparison; they are not signatures of every potential activity, geometry or textual edition. The existing compareRecords still takes explicit semantic, rule and edition IDs.

## Research note: supplied lunar residual proposal

Recomputed independently with Swiss Ephemeris 2.10.03 Moshier/Lahiri for mean apogee, and standard Meeus mean arguments using TT (UT + Swiss delta T). Anchor native lunar apsis 261.0851839°, perigee 81.0851839°; modern mean apogee 255.2824176°, perigee 75.2824176°. Difference +5.8027663°, not -2.878°. Anchor/target D=356.9851471/219.8105933°, M=334.3938460/352.4088852°, M'=155.3793670/34.1844552°, evection argument 198.5909273/45.4367313°. With the proposed approximate harmonic coefficients, evection swing +1.3137543°, variation +0.7166795°, two-term center +1.2738052°, annual equation -0.0555448°. These are approximate modern series diagnostics, not a decomposition of the exact native residual and not new Siddhantic corrections. No parameter fitting performed.

The proposed 194/256 memory count is arithmetic for hypothetical tables, not a measured allocation; the current providers execute separately with independent VM memory. Six additional adapters require authenticated rules and measured compiled usage.

## Tests

Isolated JavaScript harness: 42 observer/pata/applicability/identity assertions; 4040 fixed-point and chart assertions (4020 angle comparisons including signed/epoch samples); max observed error 0.00000195990239 degree = 0.00705565 arcsec. Existing multi-rule 12956, chart 51, synchronized study 116, Atharvana 5499, Atharvana chart 19, synchronization boundary 3509, synchronization study 50, shared engine 40, birth 2014: 28336 assertions in this combined run. True-luminary fixture 1290 VM instructions with two charts and selected rules; host work not included. Hash tests used a SHA-256 implementation in the isolated module harness, checked against the abc known vector; actual production uses Node crypto. No native C/WASM or real HTTP transport run. Pata and observer calculations execute on host, not a new VM ISA.
