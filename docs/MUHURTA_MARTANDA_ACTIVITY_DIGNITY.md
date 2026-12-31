# Mārtaṇḍa activity-specific dignity: Upanayana, Jāmitra and travel

Prior verified baseline ec0e8a57bbca86b2f94ecc03f2eea4be45d6572c: 257,048 assertions, 30 suites,
252 executable / 293 registered fields, 27 named judgments,
162 activity-role fields, 46 plans.

## Selected evidence

Uploaded martanda-1897-marathi-commentary.pdf, selected printed
p.29/PDF35 (Saṃskāra 17), pp.65–66/PDF71–72 (Marriage 33–34),
p.117/PDF123 (Travel 10–11), visually inspected.
Digital root corroboration:
- https://vedicpupil.in/library/books/muhurta-martanda/chapter-3
- https://vedicpupil.in/library/books/muhurta-martanda/chapter-4
- https://vedicpupil.in/hi/library/books/muhurta-martanda/chapter-7

Source tier printed_passage_checked; operational tier
source_based_reconstruction. No full printed collation.
Reuse the witness-local dignity, nature, friendship, and
aspect mathematics and existing exact D9 sector computation.
Current sign houses are explicitly selected whole-sign
projections, not the actual reconstructed bhāva geometry of
marriage vv.26–27. No new opcode, astronomical snapshot, total
Bala threshold, or aggregate forecast.

## Saṃskāra 17: selected Upanayana support

The root and commentary distinguish the strong Veda-lord
requirement from the positional configuration of benefics
and Veda lord. Veda lords:
Rgveda Jupiter, Yajurveda Venus, Samaveda Mars,
Atharvaveda Mercury.

upanayana_selected_graha_dignity_support evaluates a selected
classical benefic or selected Veda lord. For the former use
witness-local nature; for the latter do not require that the
Veda lord be naturally benefic. The selected one-agent
positional reconstruction requires own sign, exalted sign
or own Navamsa AND whole-sign house 1,4,5,7,9,10. The
own/exalted sign and own D9 reading is a scoped subset; other
varga interpretations, the complete ensemble, the independently
sufficient Veda lord strength, and the full traditional Phala
are not established by a single agent. Do not equate this
with strong/very strong in other clauses.

Example (explicit policy):
```js
martandaThreadDignity:{
 policy:'martanda_3_17_selected_graha_whole_sign',
 role:'veda_lord',veda:'rgveda',source:'explicit source selection'
}
```
Alternatively role:'benefic', body:'jupiter' (choose classical
body). The selected role is independent of caste or personal
eligibility; none is inferred. D1/D9 are jointly evaluated:
each admitted global D9 cell fixes its D1 sign floor(cell/9).
The raw_match is a support match, not an adverse restriction.

## Travel 10: natal dignity and current Lagna occupancy

The printed Sanskrit commentary on p.117 explicitly says
janmani for the adverse graha in its own/exalted/friend
sign; its current position is the travel Lagna. Some
modern paraphrases do not make this distinction. Do not
evaluate current sign dignity as a substitute for birth dignity.

travel_selected_natal_dignity_support evaluates a selected
fixed classical papa (Sun, Mars, Saturn). Nodes and
conditional Moon/Mercury are outside this subset. The
selected subject's natal sign must carry independent
subject-specific provenance in the compatible frame.

```js
martandaTravelDignity:{
 policy:'martanda_7_10_natal_dignity_current_lagna',
 body:'mars',source:'explicit selected natal scope',
 natal:{body:'mars',index:0,frame:'conventional_equal_sidereal',
   convention:'equal_sidereal_12_v1',source:'independent natal evidence'}
}
```

Raw support = current selected graha in same sign as travel
Lagna AND natal own/exalted/natural-friend sign. Direction
is subject planet to natal sign lord. Natal and current
snapshots are separate. A complete negative occupancy can
decide false despite irrelevant missing natal evidence.
No substitution of natal Moon sign for natal graha sign.

Own/exaltation/friend sign is an OR. Mars in Cancer is both
debilitated and in Moon's sign (natural friend), so the
listed friend-sign branch is satisfied in the selected
reconstruction. No debilitation veto is inserted without
source authorization. This does not establish a complete
dignity or strength judgment. Travel 7/9/11 restrictions
remain independent; no automatic cancellation or forecast.

## Marriage 33–34: separate Jāmitra references

Fields:
- marriage_jamitra_lagna_restriction
- marriage_jamitra_lagna_specific_relief
- marriage_jamitra_moon_restriction
- marriage_jamitra_moon_specific_relief

Named judgments:
- marriage_jamitra_lagna_parihara
- marriage_jamitra_moon_parihara

Select explicit policy martandaJamitra:{
policy:'martanda_4_33_classical_whole_sign_core',
source:'explicit selected source reconstruction'}.
The target is a classical graha in the seventh sign from
the chosen current reference. Lagna and Moon are separate
targets; the Moon is excluded from its own reference scope.
Nodes are not evaluated. Complete absence requires all
relevant classical positions; a definite occupancy can
establish the target despite missing other positions.
Admitted signs are propagated; no degree-dependent
occupancy threshold or actual-bhava inference.

Three positional alternatives in the checked text and
commentary are represented within the explicit selected
reconstruction:
1. A benefic with own/exalted/friend sign or own D9 gives
   full sign aspect to the selected seventh sign. Friendship
   uses natural directed relation from planet to sign lord.
   Moon self-reference is excluded for the lunar scope.
2. Sun in relative sign 3,6,11 from current Lagna.
3. A benefic in sign 1,4,5,9,10 from current Lagna gives
   full sign aspect to the Moon.

The degree-dependent fourth alternative (v.33 numerical
condition), complete favorable-varga reading, broader body
scope and alternative conventions remain unimplemented.
Do not interpret a negative selected exception result as
complete textual nonrelief. These are source-scoped
positional subsets rather than a complete Jāmitra calculation.
The full aspect uses the same Mārtaṇḍa 34 table; no new
angular orb or arbitrary minimum. The target and relief are
evaluated across admitted reference and graha sets, with
D1/D9 coupled per agent and conservative marginal nature
and position uncertainty. A definite positive branch may
decide despite irrelevant missing evidence; missing material
evidence cannot establish negative. Every branch and reference
remains in the result trace.

Select individual named judgments or the existing marriage
activity plan with judgmentInputs:{marriage_jamitra_view:'selected'}.
No override of other restrictions or of the other reference
by one target resolution. Positive traditional Phala label
jamitra_relief_under_selected_positional_exception is scoped
to the selected source and target only. No overall marriage
suitability or empirical outcome claimed.

## Verification

Tested runtime/test candidate d645b1e8a8dec6ce0c44ff823cae7209577df6e9. All 30 registered
suites and completion audit executed in isolated reconstructed
JavaScript/CommonJS/SVM harness using actual retrieved compiler,
runtime and interpreter, simulated filesystem/assert/crypto.
149 pinned repository Git blobs verified, zero mismatches.
Native Node, CI, full printed collation and predictive
validation not performed.

Initial run exposed a test-only error: a supposed negative
fixture chose Mars in Cancer, which satisfies the friend-sign
alternative despite debilitation. Corrected the negative
fixture to Mars in Virgo and added explicit overlap checks
for Cancer. No production rule changed for that correction.
The subsequent complete regression passed.

Moon Parihara suite 36,240 -> 49,106 (+12,866):
- Selected Upanayana dignity: 7,783
- Natal travel dignity: 1,305
- Separate Jāmitra targets and relief: 3,766
- Facade and identity checks: 12
Activity knowledge 2,151 -> 2,173 (+22);
architecture 680 -> 713 (+33).
All other 27 suite counts unchanged.

257,048 + 12,866 + 22 + 33 = 269,969 verified assertions.
Six new fields, two named judgments, six roles; no new
plans or suites. Six-work 258 executable / 299 registered
(10 metadata,31 pending); Mārtaṇḍa 119 executable,
16 judgments. Total 29 judgments, 168 activity roles,
46 plans. Cintamani 17 reference fields. Completion false.

Remaining: independently sufficient or very strong Graha Bala,
Lagna lord strength, complete ensemble for Upanayana, the
degree-dependent Jāmitra branch and other varga readings,
remaining Travel restrictions/precedence and wider body scope,
other Pātādika targets, source acquisition and collation,
native/production and empirical validation. SS remains parked.
