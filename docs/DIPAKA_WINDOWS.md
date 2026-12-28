# Muhurtadipaka 1.7 weekday and physical-window adapter

The branch already contains the provisional scaled-span Vārapravṛtti
implementation and the Siddha, Vāravelā and Kulika ordinal tables.
This extension does not change the astronomy, SVM ISA, source constants,
or existing default rule field list.

## Source and policy

Mahadeva's digital text/commentary at 1.7:
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/

The commentary gives 14.25 ghaṭikās after half the night plus daylight,
a weekday beginning before or after sunrise, the weekday-indexed
Vāravelā sequence [4,7,2,5,8,3,6], daytime Kulika sequence
[14,12,10,8,6,4,2], and nighttime [13,11,9,7,5,3,1].
It explicitly calls the daytime muhūrta a fifteenth of daylight.
Printed collation and the exact operational interpretation are pending.

The existing shifted weekday policy is
dipaka_vara_pravritti_1_7_scaled_span. For each supplied contiguous
physical cycle [r,n) with sunset s and span L=n-r, its closing weekday
boundary is b=n+19L/80-(n-s)/2. For L=1 normalized day, displacement
from n is D/2-21/80 days, with D=s-r. This is an explicitly chosen
scaled-span interpretation, not an assertion that a ghaṭikā universally
rescales with each observed sunrise interval. The weekday starts at
the previous cycle's computed boundary, ends at this cycle's boundary.
All interval ownership is start-inclusive/end-exclusive.

The new, separately opt-in intervalPolicy is
physical_partition_shifted_weekday_intersection. Divide actual physical
daylight into eight or fifteen equal parts and the physical night into
fifteen equal parts. The night scaling and choice to intersect with
the shifted weekday are declared reconstruction policies. They are
not silently inferred from 1.7 or treated as a complete historical
calendar. The chosen ordinal comes from the shifted weekday at the
request instant; the physical day/night partition is not moved.
Return both nominal_window and its intersection with the enclosing
shifted weekday interval. An empty intersection returns window:null.
Outside the applicable physical half the raw flag is false, provided
the physical and shifted intervals are both established. Missing inputs
return unavailable. No astronomical event is fabricated.

## API

Use the existing provider-local dipakaVara input with cycles on the
same axis as the request. Provide enough consecutive physical cycles
to enclose both the requested physical cycle and shifted weekday;
positive displacement at sunrise can require two preceding cycles.
The following is a synthetic exact fixture, not observed sunrise data.

```js
const rules = require('./runtime/rules.cjs')
const sel = rules.select({
 rules: 'muhurta-dipaka',
 ruleFields: ['siddha_tithi','vara_pravritti','varavela_active',
              'kulika_day_active','kulika_night_active'],
 ruleInputs: {
  dipakaVara: {
   policy: 'dipaka_vara_pravritti_1_7_scaled_span',
   intervalPolicy: 'physical_partition_shifted_weekday_intersection',
   axis: 'model_day',
   source: 'synthetic exact cycles',
   cycles: [
    {sunrise:'-2', sunset:'-5/3',next_sunrise:'-1',weekday:5},
    {sunrise:'-1', sunset:'-2/3',next_sunrise:'0',weekday:6},
    {sunrise:'0', sunset:'1/3',next_sunrise:'1',weekday:0},
    {sunrise:'1', sunset:'4/3',next_sunrise:'2',weekday:1}
   ]
  }
 },
 ruleContext: {ruleIdentities:true}
})
const result = rules.evaluateContext({
 day:'9/10', day_axis:'model_day',
 frame:'conventional_equal_sidereal',
 phase:{half_tithi_index:6, tithi_30:4, elongation_deg:'36'}
},sel)
```

For this eight-hour physical day, Sunday night Kulika 13 nominally
occupies [13/15,41/45); the shifted Monday starts at 217/240.
The applicable Sunday window is [13/15,217/240). At day 9/10 the raw
match is true; at 217/240 Sunday no longer owns the instant. The three
new active fields are excluded from implicit default selections,
but available with explicit fields or all. The raw result is not a
universal prohibition or a scientific prediction; effective_match
remains unavailable. No new VM calls for these interval fields.

Incomplete event streams (eventsComplete:false), uncertain cycle
statuses, or nonzero declared sunrise/sunset/next-sunrise error bounds
fail closed for shifted weekday and windows. Negative bounds reject.
Point-valued exact event times are a caller-supplied model convention;
there is not yet a set-valued interval solver for time brackets.
A physical sunrise supplied in shared context must agree with the
corresponding cycle. No fallback to civil midnight or enclosing
sunrise as the Dīpaka shifted weekday.

## Comparison and schema

New scalar raw-match records depend on dipaka_vara and their own
physical partition cell. Context identifies the shifted weekday and
explicit interval convention. Relevant equal input sets agree even
when different absolute instants/geometry yield different snapshot
keys. Dīpaka event geometry is included in its scoped snapshot hash,
normalizing event times to absolute JD when epoch is available.
The existing semantic identifier tithi_class_sunrise_weekday_pair
is reused for the shared class-weekday pairing, despite its historical
name; Dīpaka's context is explicitly shifted. Comparing against
Cintāmaṇi/Ātharvaṇa sunrise policy yields incompatible_context, not
different_semantics or a bogus disagreement.

The rashi_tithi profile operator now requires an explicit index_basis
of zero_based_tithi15_with_meṣa_first_solar_sign or
zero_based_tithi30_with_meṣa_first_solar_sign matching the chosen
input. Values are checked against the appropriate range. This guards
against an undeclared indexing convention, not a mistranscribed
numeric table whose entries still fit the range.

## Validation

Run make dipaka-windows-test or make classical-completion.
In the isolated JS module harness, 25,425 new assertions and 3,095
existing Dīpaka cycle/membership assertions passed. They exercise
all seven weekdays, four daylight lengths, every selected physical
cell at its start/interior/near-end, clipping at shifted weekday
ownership, exact sunrise/sunset boundaries, missing and uncertain
cycles, rule identity comparisons, and zero additional VM work for
interval-only requests. Existing real SVM membership execution was
used for the cycle and Siddha checks. SHA-256 harness checked against
the abc vector; production uses node:crypto. No full production CI,
C/WASM, or HTTP test performed. SS remains parked, and Atharvana's
weight-32 yoga remains unresolved.
