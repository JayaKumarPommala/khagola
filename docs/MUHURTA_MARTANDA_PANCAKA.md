# Mārtaṇḍa Marriage 29: Pañcaka context and Lagna qualification

Previous baseline 386d5c22fdc9f452468c859ff5154b8658c940b4: 273,501 assertions, 30 suites,
six-work 264 executable / 305 registered fields, 31 judgments,
174 role fields, 46 plans.

## Source and arithmetic

Uploaded martanda-1897-marathi-commentary.pdf, printed pp.61–62
(PDF67–68), Marriage 29 root and Sanskrit/Marathi commentary
visually inspected. Digital root corroboration:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-4

The Marathi example explicitly takes fourteen elapsed tithis and
Scorpio (one-based 8), adds to 22, and divides by nine: remainder
four, Raja. This fixes the off-by-one convention. Completed
tithis since bright Pratipada = current monthly tithi zero-based
index 0..29 from the prepared lunar phase; Lagna index 0..11
plus one. Selected bright-first monthly count resets from 29 to
0 at the cycle boundary. No weekday, nakshatra or additional
planet count in this arithmetic. Dīpaka 1.10 remains independent
even where residues agree; no borrowed month-start policy.

r = (completed_tithis + lagna_sign_index + 1) mod 9.

| Remainder | Category |
|---|---|
| 0,3,5,7 | none |
| 1 | mrtyu (death label) |
| 2 | agni (fire label) |
| 4 | raja (authority-related label) |
| 6 | chora (theft label) |
| 8 | roga (illness label) |

These are source-defined traditional names, not predicted events.
Selected source tier printed_passage_checked; operational tier
source_based_reconstruction. No full edition collation.

## Contextual application

The commentary lists alternative grounds for the restriction:

| Category | Weekdays (Sunday zero) | Physical time | Activity |
|---|---|---|---|
| Roga | Sunday (0) | night | Upanayana |
| Agni | Tuesday (2) | day | house work |
| Raja | Saturday (6), Monday (1) | day | service |
| Chora | Thursday (4), Tuesday (2) | — | travel |
| Mrtyu | Friday (5), Wednesday (3) | twilight | marriage |

The conditions in each row are OR, not AND. The selected projection
of house work is house_building, pillar_raising and house_entry.
Service is accepted directly as activity id service (no new service
activity plan). Other already registered Martanda activities are
outside these specific undertaking scopes but can still satisfy
the weekday/time alternatives. Unknown undertaking ids cannot
establish an activity-based negative when material. No assumption
that this selected mapping covers all historical undertaking meanings.

Weekday uses the existing enclosing sunrise Sunday-zero policy
with compatible time axis. Physical day/night uses the existing
martandaDayNight and dayNight operator, with explicit zero boundary
errors for this rule. No invented twilight duration: same-snapshot
twilight/not_twilight evidence required where material; not
automatically equivalent to sunrise, sunset or Abhijit.

## Three outputs and strength qualification

- martanda_pancaka_category: categorical classification, admitted
  tithi/Lagna branches, possible remainders and categories.
- martanda_pancaka_context_restriction: any listed context applicable
  for the category. The raw condition remains independently visible.
- martanda_pancaka_lagna_relief: active contextual restriction AND
  independently attested not_weak current Lagna.

The phrase hine tanau and the commentary qualify the adverse
condition by weak Lagna. The implementation selects nonweak Lagna
as the specific exception to the contextual target, rather than
inventing a numerical Bala threshold. It does not equate nonweak
with a particular sign, four favorable vargas, total Graha Bala
or any other cancellation criterion. Source declaration authenticates
neither the underlying strength calculation nor the sky.

All category possibilities are retained from admitted elapsed tithi
and Lagna signs (conservative marginal product). A decisive contextual
alternative establishes restriction despite other unavailable inputs.
A definite none category needs no contextual evidence. Relief cannot
be true without the target; known weak strength decides false even
if some raw context is unresolved. A relevant missing strength fact
retains unavailable. Angular alternatives remain underdetermined
when they can change the result. No probability estimate.

Example synthetic input, plus existing compatible sunrise and
martandaDayNight where relevant:

```js
martandaPancaka: {
 policy:'martanda_4_29_completed_bright_first_tithis',
 source:'explicit selected Martanda 1897 interpretation',
 twilight:{
  frame:'conventional_equal_sidereal',axis:'model_day',day:'1',
  status:'determined',value:'not_twilight',source:'independent evidence'
 },
 lagna_strength:{
  body:'lagna',frame:'conventional_equal_sidereal',axis:'model_day',
  day:'1',status:'determined',value:'not_weak',
  source:'independent source-specific Lagna strength evidence'
 }
}
```

Weak/not_weak are determined subject-specific attestations with
matching day/frame/axis and nonblank provenance. Neither is an
automatically derived threshold. Category computation requires
only the selected policy, compatible current Lagna and phase.
Semantic input identity records selected policy and admitted
classification/context evidence; source provenance is separate.

Named judgment martanda_pancaka_qualification is selectable by
name or activity judgmentInputs:{martanda_pancaka_view:'selected'}.
It resolves only martanda_pancaka_context_restriction. Category,
restriction and waiver candidate registered once, reused across
all 18 existing Martanda plans, not 18 separate fields or judges.
All are opt-in in normal field selection. When contextual target
absent, target_absent; when active and independently not weak,
relieved_by_listed_exception; active weak Lagna with unique
category gives not_relieved_by_listed_exception and a traditional
pancaka label. When the category is unresolved, a category-specific
negative judgment remains unresolved even if its raw target is
established. A determined positive relief can still resolve the
target without selecting one uncertain adverse label. No other
restriction is cleared. No actual death/fire/illness/theft or
authority-related outcome predicted.

## Verification

Tested candidate 6b26473ef82cb2791a27625f95f301d80369d7ad. 151 repository blobs verified against
pinned Git tree; all 30 registered suites passed in reconstructed
isolated CommonJS/SVM harness with actual repository compiler,
runtime and interpreter and simulated filesystem/assert/crypto.
Native Node/CI/empirical validation not performed.

Moon Parihara suite 52,576 -> 64,164 (+11,588):
- arithmetic (all 360 tithi/sign combinations): 1,445
- contextual alternatives (9 x 7 x 8 x 2 x 2 = 2,016 cases,
  five assertions each): 10,080
- uncertainty and validation: 31
- activity/facade and identity: 32

Activity knowledge 2,199 -> 2,310 (+111); architecture 749 -> 764
(+15). Other 27 suites unchanged. Existing all-false synthetic
activity fixture updated to distinguish the new categorical
none from the earlier Boolean severity classifications.
273,501 + 11,588 + 111 + 15 = 285,215 verified assertions.

Three fields, one judgment, three distinct roles reused across
18 plans. Six-work 267 executable / 308 registered
(10 metadata,31 pending); Mārtaṇḍa 128 executable,19 judgments;
total 32 judgments,177 role fields,46 plans. Cintamani 17 reference
fields. No new suite or opcode. Completion audit false.

Remaining: quantitative source-specific Lagna and agent strength,
exact twilight and undertaking scope, additional commentary
authority on weekday/day-night applicability, degree-dependent
Jāmitra, Kartarī geometry and motion, remaining Pātādika targets,
comprehensive Phala, missing corpus sources, complete printed
collation, native/production/empirical verification. SS parked.
