# Atharvana Jyotisa — independent rule provider v1.0

The provider implements the agreed computational subset of sections 1–11, not all ritual prescriptions or a complete critical edition. Sections 12–14 (Garbhadhana) are outside the core. It has no independent planetary rates or epoch; it consumes one compatible astronomical snapshot. It neither changes Lagadha's constants nor treats its results as native Atharvana astronomy.

## Usage

```js
const K = require('./runtime/sky.cjs')
const engine = K.create({model:'lagadha',epoch:configuredEpoch})
const result = engine.birth({
  birth: birthDetails,
  earth: location,
  chartType: 'D1',
  rules: 'atharvana',
  ruleFields: ['karana','deity','tithi','tara'],
  ruleInputs: {natalNakshatra:{index:0,frame:'conventional_equal_sidereal'}},
  diagnostics: true
})
```

Works identically for the registered surya-siddhanta-mean profile. Without rules, response shape and VM work remain unchanged. Existing chartType and HTTP endpoints remain unchanged; optional request fields are additive. Default rule fields: karana, tithi, vara, tara, yoga. Explicit ruleFields may be one field, an array, or 'all'. Empty array requests no rules. Deity, weights, metrology, gnomon and muhurta are opt-in. An ambiguous inverse longitude result cannot supply a unique snapshot and returns rules unavailable. Results are in result.rules.results, never overwrite the astronomical snapshot.

## Direct rule-only evaluation

```js
const A = require('./runtime/atharvana.cjs')
A.evaluate({
  phase:{half_tithi_index:29,elongation_deg:'174',tithi_30:15},
  nakshatra:{index:11},
  frame:A.FRAME,
  day:'29/2'
},{
  fields:['karana','tithi','deity','tara','vara','muhurta'],
  natalNakshatra:{index:0,frame:A.FRAME},
  sunrise:{start:'14',end:'15',weekday:5,source:'synthetic fixture'},
  daylight:{start:'14',end:'15'}
})
A.metrology('1/603','day','kala') // 3000/67
```

All supplied time intervals are exact rational **elapsed model days on the same axis as context.day**; they are not UTC timestamps. Caller is responsible for independent boundary calculation, accurate weekday anchoring and source provenance. No supplied intervals means unavailable, not an inferred local sunrise. Exact integers, fraction strings and decimal strings accepted for rule geometry; noninteger binary JS numbers rejected. Natal index is zero-based; both current and natal nakshatras must use the same declared frame and ordering. The built-in projected frame is the existing conventional_equal_sidereal grid, not an identification of individual stars.

## Implemented rule semantics

- 1.4–5: time metrology normalized to 30 muhurtas/day, 900 trutis, 27000 kalas, 810000 lavas and 9720000 nimeshas/day. This is the agreed uniform-day normalization, not equality of an observed sunrise interval or a Lagadha kala.
- 4.1–11 and 5.1: eleven karanas. Angular reconstruction of the text's day/night assignments, fixed indices 0,57,58,59, remaining sequence (H-1) mod 7. Bava anchors 1,8,15,22,29,36,43,50. Distinct Kaustubha token retained. The SVM calculates the discrete classification from canonical H.
- 5.15–17: independent deity metadata. Garaja's deity in the CSU digital transcription is corrupt; Vasudeva is returned as provisional/underdetermined rather than silently certifying a reading. Names are normalized labels; source tokens are separately stored. No claim of complete manuscript collation.
- 6.8–12: five tithi classes and paired traditional weekday; actual match requires a valid sunrise-based vara.
- 8.1–8: Sunday-first weekday lord assignment with a supplied enclosing interval [start,end), explicit weekday and source. Default max sunrise span is 2 normalized days, an explicit implementation policy, not a stated textual constant.
- 9.3–11: relative 27-sector offset, triad and class; class zero label reflects Janma/Karma/Adhana. Pratvara preserved. Traditional restriction flag is textual classification, not an empirical prediction. No natal reference or frame mismatch => unavailable.
- 7.21–22: static weights, no composite score. Yoga unavailable: no_formula_established_in_source. No later 27-fold formula is silently imported.
- Optional direct phase.elongation_error_deg: a closed interval crossing a half-tithi boundary returns underdetermined for phase-dependent classifications. Exact boundary with zero error belongs to the new cell. This implementation conservatively withholds tithi class too when H is ambiguous, even if the class is invariant. The current astronomical models provide exact internal mean phase; observational errors and general uncertain nakshatra/sunrise inputs are not yet modeled.

## Geometry and muhurta

No physical horizon solver is present in Lagadha or the registered SS mean profile. Geometry is a separate explicitly supplied-input helper. It does not convert sidereal longitude into declination.

```js
ruleFields: ['gnomon','muhurta'],
ruleInputs: {
  geometry:{
    latitude:'32.81',declination:'18',
    frame:'declared_equatorial',source:'declared external geometry',
    declination_mode:'frozen_daily',sine_error_bound:'1/1000000',
    crossing_angles:true
  },
  daylight:{start:'14',end:'15'},
  muhurtaPolicy:'proportional_daylight_15'
}
```

Gnomon staff 12 angulas; thresholds 96,60,12,6,5,4,3. Uses division-free A-B,A+B,Q with Q=g/hypot(g,s). Caller declares a combined sine-envelope error bound; implementation adds a 1e-12 binary64 floor, not a formally certified floating-point bound. Determinate only if the gap intervals separate; rounded equality returns underdetermined, not a fabricated tangent. Polar constant altitude is handled without division. Optional hour angles are estimates, not event timestamps. Continuous declination requires an external provider event solver; unavailable here. 96 at Raudra is queried in the prior audit and 96 at Bhaga inferred by symmetry. Meridian-transit timestamp is not independently solved.

proportional_daylight_15 divides a supplied [sunrise,sunset) interval into fifteen equal slots centered at the arithmetic midpoint, not necessarily apparent noon. Named slots are a reconstruction. atharvana_shadow_brackets requires supplied ordered 14 crossing timestamps and eventsComplete:true, source and daylight start/end; the outer slots are [sunrise,first crossing) and [last crossing,sunset), with all boundary ownership left-inclusive/right-exclusive. The central two crossings may coincide; Abhijit then has zero duration and is not returned as a slot. Partial/high-altitude missing sequences return unavailable; no automatic widening or inferred crossing. This is an interval reconstruction, not proof of textual duration semantics.

## Execution and tests

Discrete phase, weekday and tara classifications execute as one small opt-in SVM program (mask selects needed groups). Metrology and exact interval handling reuse host BigInt fractions. Gnomon uses host binary64 geometry. No new opcodes, no changes to astronomy rates, no separate clock or service. The logger emits a rule stage, optional VM work and status counts; raw geometry and birth data are not logged. Standalone rule tests and chart integration tests are available via make atharvana-test. The integration checks verify no change to existing chart output, one additional VM invocation for requested discrete rules, and no extra VM calls for static yoga/weight metadata. Real HTTP sockets and native C/WASM remain untested.

## Source references

Bhagavad Datta edition tradition, 1924; targeted digital text recheck, not a new scan collation:
- CSU: https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p2.html (1–3)
- CSU: https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p3.html (4–5)
- CSU: https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p4.html (6–7)
- CSU: https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p5.html (8)
- CSU: https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p6.html (9–11)
