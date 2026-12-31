# Mārtaṇḍa Marriage 28: Kartarī, Mahākartarī and scoped Parihāra

Previous active baseline d1cf64d5d1e82b6abf4cb5cb5e7021869c9734ab: 269,969 passing assertions,
30 suites, six-work 258 executable / 299 registered,
29 named judgments, 168 role fields, 46 plans.

## Source and interpretation

Uploaded martanda-1897-marathi-commentary.pdf, printed pp.60–61
(PDF66–67), marriage 28 root, Sanskrit commentary and Marathi
explanation were visually reviewed. Digital Sanskrit corroboration:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-4
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/martanda_muhurtatartanda/sarva-prastutiH/04/

The root places two adverse planets in vyaya and sva (12th, 2nd)
from Moon or Lagna. Selected Mahakartari reading uses direct
motion of the 12th agent and retrograde motion of the 2nd agent
together; source wording and any alternative motion reading
remain a collation target. The commentary describes the six
relief alternatives. Tanu is explicitly glossed as Lagna.
All positional relief clauses in this implementation are counted
from current Lagna even for the lunar target; this is a declared
reference interpretation, not a uniquely authenticated reading.
The selected joint Jupiter/Venus/Mercury interpretation and
multi-pair relief policy are also declared reconstructions.

Selected source tier: printed_passage_checked.
Operational tier: source_based_reconstruction.
No full collation, exact actual-bhava reinterpretation,
new planetary-motion calculation or quantitative strength.

## Three field types, two independent references

For each reference lagna or moon:
- marriage_kartari_<reference>_restriction
- marriage_mahakartari_<reference>_match
- marriage_kartari_<reference>_specific_relief

The raw restriction uses two distinct adverse bodies in the
adjacent 12th and 2nd equal-sidereal signs of the selected
reference. Nine-graha scope uses witness-local Nakshatra 2.3
nature: fixed papa Sun, Mars, Saturn, Rahu, Ketu, conditional
Moon and Mercury. Jupiter and Venus are saumya. Moon is
excluded as an agent in its own reference scope. A single
uncertain body cannot simultaneously occupy both sides.
One definite pair establishes raw Kartari. Missing relevant
positions or unresolved conditional nature cannot establish
absence; admitted angular alternatives may be underdetermined.
No borrowing of Cintamani geometry or nature.

Mahakartari is a severity classification, not an extra
independent restriction or a numerical severity score.
An active pair must have direct 12th and retrograde 2nd
motion, supplied independently for the same snapshot.
Stationary is distinct from both. Subject, time, frame,
axis, determined status and source are validated. No motion
inferred from sign, dignity, mean or true planetary position;
node motion likewise not assumed.

For an active raw target, the five common positional
alternatives are:
1. Jupiter in 12th from current Lagna.
2. A saumya graha in current Lagna.
3. Moon in 2nd from current Lagna.
4. A saumya graha in 2nd from current Lagna.
5. Jupiter, Venus and Mercury each in one of current
   Lagna's 1,4,5,7,9,10 signs.
The sixth is both causative planets in debilitation signs.
This is evaluated for the actual selected pair signs,
not independent marginal dignity at other admitted positions.
Relief requires an active target and every active pair
relieved, either by one common alternative or by that
pair's dignity condition. A negative selected condition
is not a universal prohibition. All original raw predicates
are retained. No cross-reference or unrelated cancellation.

An important structural limitation: the five classical
bodies that can be papa (Sun/Moon/Mars/Mercury/Saturn)
have debilitation sign indices 6,7,3,11,0 respectively.
No ordered distinct pair differs by two modulo 12. Thus
both-debilitated cannot be true for two known classical
adverse bodies occupying the two adjacent signs around a
whole-sign reference. Do not discard the textual clause
or fabricate a positive fixture. It may require a different
geometry or interpretation; node dignity remains unavailable
when material. This is a useful target for further collation.
A known nondebilitated agent makes the pair condition false
regardless of unknown dignity of the other agent.

## Example policy (synthetic, not actual planetary motion)

```js
martandaKartari:{
 policy:'martanda_4_28_kartari_nine_graha_sign',
 relief_reference:'current_lagna',
 source:'explicit selected Mārtaṇḍa interpretation',
 motion:{
  frame:'conventional_equal_sidereal',axis:'model_day',day:'1',
  bodies:{
   mars:{body:'mars',status:'determined',value:'direct',source:'...'},
   saturn:{body:'saturn',status:'determined',value:'retrograde',source:'...'}
  }
 }
}
```

Motion is required only when relevant to severity. The
existing astronomical snapshot and nature/position/dignity
operators are reused. No second snapshot. The result
condition_trace records reference signs, distinct pairs,
each pair's activity, severity or dignity, common exceptions
and remaining unrelieved pair state, as applicable.
Source provenance and semantic identity are separate.
Marginal nature/position admission is conservative and can
include additional unresolved combinations; not all are
jointly physically realizable.

Select marriage_kartari_lagna_parihara and/or
marriage_kartari_moon_parihara explicitly, or activity
judgmentInputs:{marriage_kartari_view:'selected'}.
The corresponding raw target is registered as restriction,
specific relief as waiver candidate, severity as classification.
Both severity and relief remain independent raw records.
Positive traditional Phala label:
kartari_relief_under_listed_exception (selected target only).
No separate forecast of actual marital outcomes or complete
marriage suitability. All fields opt-in in normal selection.

## Verification

Tested candidate 82058e3a679d4ff2f83dfd8d3d94963c357ed5dd. 150 repository Git blobs verified
against the pinned commit tree. All 30 registered suites
passed in isolated reconstructed CommonJS/SVM harness using
the actual repository runtime/compiler/interpreter and simulated
filesystem/assert/crypto. No native Node, CI or empirical run.

First full attempt passed the new Kartari suite and all but
activity knowledge. The old synthetic all-false marriage test
assumed every field returned not_matched. Severity adds
classification roles, which return classified when determined
even when raw_match=false. Test corrected to verify nonclassification
predicates and both false severity classifications separately.
No production logic or positive/negative rule expectation
changed for this test correction. Full rerun zero failures.

Moon Parihara suite 49,106 -> 52,576 (+3,470):
- Distinct pairs and motion: 3,395
- Relief alternatives and classical/node dignity edge: 46
- Uncertainty and evidence guards: 14
- Activity/facade and identities: 15

Activity knowledge 2,173 -> 2,199 (+26);
architecture 713 -> 749 (+36).
Other 27 suite counts unchanged.
269,969 + 3,470 + 26 + 36 = 273,501 verified assertions.
Six fields, two judgments and six roles. Six-work 264 executable /
305 registered (10 metadata,31 pending); Mārtaṇḍa 125 executable,
18 judgments; total 31 judgments, 174 role fields, 46 plans.
Cintamani 17 reference fields. 30 suites, no new opcode.
Completion audit false.

Remaining: exact source interpretation and geometry of all
Kartari clauses, actual motion provider evidence, quantitative
cancelling-agent/Lagna-lord Bala, degree-dependent Jamitra,
remaining named defects (marriage 29 Panchaka is an actionable
separate lead), comprehensive Phala, missing corpus sources,
full collation and native/production/empirical verification.
SS parked.
