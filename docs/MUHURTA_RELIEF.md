# Source-scoped Mālā relief opinions

Baseline 1698811: 228 executable, 10 metadata, 31 pending, 269
registered; 13 named judgments; 46 activity plans (144 distinct
role fields). This pass adds three executable fields and three
named judgments: 231 executable, 272 registered, 16 named judgments.
Mālā now has 29 executable fields and eight named judgments.
The nine runtime witnesses, six work families and 46 plans remain
unchanged. The new fields are optional judgment dependencies rather
than new registered activity-role fields. 144 role fields unchanged.
No new astronomical model, SVM opcode, complete Bala formula or
inter-tradition borrowing. Strict textual completion is not claimed.

## Printed source

Uploaded Deccan College 1892 edition, accession 025268,
printed pp.38–39 / PDF pp.69–70. Direct visual reading of
Mālā 2.43–44 and Saundaryabodhinī commentary. 2.44's strong-Moon and
favorable-performer-Gocara condition still lacks a complete
computational definition in the inspected passage. Do not
substitute dignity, phase, age or another work's Gocara for it.

2.44 commentary: one opinion says dinādyapraharaṃ vinā,
except the first daytime prahara; it cites Rājamārtaṇḍa and
specifically includes Krakaca. This corrects the earlier
description as a first-muhūrta exception. Prahara is NOT
one of the fifteen daylight muhurtas.

A different opinion excepts prayāṇa/yātrā (journey) and
samara/yuddha (battle) from non-censure, with a quotation
attributed to Lalla. Neither opinion is silently combined
with 2.42 precedence, 2.44 strength, or 2.45 regional scope.

2.43: the commentary glosses bhūmija as Maṅgalavāra and
describes named factors as favorable after midday in
necessary activities according to some authorities. Only
the Tuesday subset is evaluated here; the other named
factors and the full definition of necessity are not inferred.

## New fields

| Field | Operative source tier | Scope |
|---|---|---|
| daylight_prahara_state | source_based_reconstruction | exact physical daylight state |
| undertaking_scope_244 | source_based_reconstruction | independently declared matching activity scope |
| necessary_tuesday_raw | printed_passage_checked | Tuesday with explicit undertaking, enclosing sunrise weekday |

All carry checked printed evidence. These fields are opt-in.

Daylight inputs are supplied through malaDaylight:
```js
{
 policy:'mala_daylight_quarters_and_midpoint',
 axis:'model_day',eventsComplete:true,source:'independently supplied events',
 sunrise:'14',sunset:'15',
 sunrise_error_days:'0',sunset_error_days:'0'
}
```
For A=sunrise, B=sunset and t=current time within [A,B),
the first-prahara boundary is A+(B-A)/4 and midday is
A+(B-A)/2. Four equal physical daylight quarters are a
declared reconstruction, not a claim about a distinct fixed
day/night metrology. Categories:
first_prahara [A,A+(B-A)/4);
later_before_midday [A+(B-A)/4,midday);
exact_midday; after_midday (midday,B).
No inference outside the supplied daytime interval.
Missing or uncertain event bounds return unavailable; negative
uncertainty, nonpositive or invalid daylight span, and
conflicting enclosing-sunrise context reject. No event solver
or nominal uncertain answer is introduced.

malaUndertaking:
```js
{activity_id:'marriage',classification:'other',source:'explicit classification evidence'}
```
The activity ID must match the request. Known travel, boat_travel,
journey IDs cannot be relabelled other; war, battle, combat
must be battle. Other IDs require explicit caller-attested
classification, not an automatic other default.

## Three judgments and API

- krakaca_daytime_prahara_view: on active Krakaca,
  first prahara does not establish relief; later attested
  daylight is not censured under this opinion. Unknown
  daylight leaves it unavailable. No nighttime inference.
- krakaca_journey_battle_view: active Krakaca plus declared
  journey or battle does not establish relief under this view;
  declared other undertaking is not censured by this opinion.
- necessary_tuesday_afternoon_view: Tuesday, explicit
  undertaking, independently attested necessity and strictly
  after midday. Returns listed_necessary_activity_relief
  only for this stated subset. Not a universal Krakaca waiver.

All three cite printed_passage_checked evidence.
They return scope, trace and alternatives independently; no
raw restriction is altered or blanket cancellation applied.
For a named explicit judgment the name itself selects the
opinion. Activity mode can select the two Krakaca opinions by
prahara_view:'selected' and journey_battle_view:'selected'
respectively in judgmentInputs. The Tuesday opinion is selected
by an independently attested undertaking_necessity:
'established' or 'not_established' and a nonblank
undertaking_necessity_source. The declaration applies to the
requested undertaking. Unknown or missing required evidence
does not establish the exception. All mode gains the new
named judgments, preserving the prior raw fields and their
behavior. Existing named-all exact inventory fixture updated.

Example (synthetic fixture, not actual sky):
```js
const L=require('./runtime/lagadha.cjs')
const result=L.muhurta({
 day:'915/62',
 modules:[{
  id:'mala',judgments:'activity',
  inputs:{
   malaDaylight:{policy:'mala_daylight_quarters_and_midpoint',
    axis:'model_day',eventsComplete:true,source:'synthetic',
    sunrise:'14',sunset:'15',sunrise_error_days:'0',sunset_error_days:'0'},
   malaUndertaking:{activity_id:'marriage',classification:'other',source:'synthetic'}
  },
  judgmentInputs:{prahara_view:'selected',journey_battle_view:'selected',
   undertaking_necessity:'established',undertaking_necessity_source:'synthetic'}
 }],
 ruleContext:{activity:{id:'marriage'},ruleIdentities:true,
  sunrise:{start:'14',end:'16',weekday:2,source:'synthetic'}}
})
```

## Verification and limitations

Candidate runtime d5f848fdc243bba8c185ad9775b90a44199a5ed5:
tests/muhurta-relief.cjs passed all 248 assertions in an isolated
JavaScript/CommonJS run using retrieved actual repository runtime,
compiler and SVM code, simulated filesystem/crypto and SHA-256
abc self-check. Daylight 99, scope 27, judgment 109, integration 13.
The integration exercises the actual Lagadha facade and SVM,
one snapshot, rule identities, automatic activity selection and
the necessary Tuesday judgment. Earlier targeted subset 237 is
contained in these 248, not an additional count.

The full selected-corpus rerun was stopped by the retrieval
tool-call limit. The last fully verified aggregate remains
171,363 across 24 suites, plus the previously reported separate
454 Bhāva boundary checks. The new 25th suite's 248 checks are
reported separately. Do not report a new fully verified aggregate.
Native checkout DNS remains blocked; native Node cold-loading,
production CI and empirical predictive validation remain unverified.
The corpus completion test target now includes this suite.

    make muhurta-relief-test
    make classical-completion
    make muhurta-completion-check

The main unresolved strength condition is unchanged: a complete
same-authority definition of strong Moon and favorable performer
Gocara for Mālā 2.44. Remaining Mārtaṇḍa cancellation relationships,
complete printed extraction, Padavī witness transcription, and the
missing Kalpadruma/Darpaṇa primary sources are not resolved by
these three alternate opinions. SS remains parked.

Terminology clarification: for this limited 2.44 opinion, prayāṇa/yātrā map to journey, samara/yuddha map to battle. These are declared scope groupings, not global lexical equivalences. exact_midday is a separate mutually exclusive classification at (sunrise+sunset)/2, not an additional flag.
