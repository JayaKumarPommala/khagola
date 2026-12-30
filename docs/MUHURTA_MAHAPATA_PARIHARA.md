# Mārtaṇḍa Marriage 21 and 26: Mahāpāta and luminary-strength exception

Prior verified baseline eb58955c901fb51fdf99319752548ba166bb1817: 244 executable / 285 registered,
24 named judgments, 155 activity-role fields, 46 plans, 30 suites,
240,166 passing harness assertions.

## Selected source evidence and scope

Uploaded martanda-1897-marathi-commentary.pdf, printed pp.52–53
(PDF58–59), marriage v.21 and Marathi explanation; printed p.57
(PDF63), marriage v.26 and Sanskrit/Marathi commentary. The v.21
explanation identifies the calculated Vyatipata and Vaidhrtipata
occurrences in a panchanga and refers their computation to
astronomical texts. The v.26 commentary describes Lagna supported
by the strength (ojas/bala) of both Sun and Moon as destroying
patadika; its Marathi explanation explicitly includes Mahapata.
The same v.26 passage gives the Mercury/Venus/Jupiter
kendra/trikona conditions and traditional counts 100/200/100000,
and says weak cancelling agents are not effective. The existing
actual-bhava strength/location judgments already preserve those
three criteria. Their counts are not additive strength scores,
literal computed capacities or a map to named defects.

The new implementation selects only the Mahapata target from the
named luminary-strength scope. It does not infer a universal
cancellation rule, a requirement that both Sun and Moon occupy
Lagna, or a complete list of other patadika definitions. The
quantitative definition of sufficient luminary strength remains
unresolved. No independent event generator or SS implementation
is introduced. Mahapata occurrence intervals are distinct from the
ordinary 27 named nitya-yoga indices.

Two executable fields:
- marriage_mahapata_restriction
- marriage_mahapata_luminary_relief

Both carry source_based_reconstruction with checked selected
printed evidence. The named judgment
marriage_mahapata_luminary_parihara carries printed_passage_checked
evidence for the target and exception. This is selected passage
review, not full edition collation. Both fields are opt-in for
ordinary field selection and registered in the marriage activity
plan as restriction and waiver_candidate.

## Explicit event and strength input contracts

Example (synthetic model-day values; not actual events or strength):

```js
martandaMahapata: {
 policy:'martanda_21_26_attested_mahapata_windows',
 frame:'conventional_equal_sidereal',axis:'model_day',
 start:'0',end:'3',start_error_days:'0',end_error_days:'0',
 eventsComplete:true,source:'independent complete calendar coverage',
 events:[{
   kind:'vyatipata',start:'1',end:'2',
   start_error_days:'0',end_error_days:'0',
   source:'independent event evidence'
 }]
},
martandaLuminaryStrength: {
 policy:'martanda_26_luminary_lagna_strength',
 frame:'conventional_equal_sidereal',axis:'model_day',day:'1',
 sun:{body:'sun',status:'determined',value:'strong',source:'...'},
 moon:{body:'moon',status:'determined',value:'strong',source:'...'}
}
```

Coverage must enclose the requested instant, be explicitly complete
for both named event types, have exact start/end (explicit zero
errors), matching time axis/frame and nonblank provenance.
Each supplied event must be an ordered interval intersecting
coverage, of kind vyatipata or vaidhrtipata, with exact boundaries
and nonblank source. Membership uses [start,end), no endpoint
rescaling or inference from an ordinary yoga index. Overlapping
intervals retain both active types. Empty complete coverage
establishes absence; missing or incomplete coverage does not.
Nonzero or missing boundary errors yield unavailable; malformed
intervals or negative errors reject. The coverage and event
source strings are caller declarations, not independently
authenticated calendars.

Relief is computed for an active target with compatible prepared
Sun, Moon and Lagna positions and both independently established
strength facts. Strength attestations must identify their own
subject, be determined, match the shared time/frame/axis via
the enclosing strength record, and include a nonblank source.
Both strong/not_strong states supported. This does not derive
Bala numerically from longitude, phase or any unapproved score.
Known false necessary conditions decide false; otherwise missing
required facts leave the condition unavailable. An absent target
makes its relief predicate false without strength inputs.

Select the named judgment explicitly or request activity with
judgmentInputs:{marriage_mahapata_view:'selected'}. The judgment
distinguishes target_absent, relieved_by_listed_exception,
not_relieved_by_listed_exception, and unresolved status. The
positive Phala label mahapata_relief_under_luminary_strength
is the stated traditional removal of this selected defect only.
It is not empirical prediction or general marriage suitability.
No independent Moon-house or other raw restriction is cleared.
The existing activity resolution_summary and source/input
identity separation are reused; no new astronomical snapshot.

## Verification

Tested runtime/test candidate 13909a82df7d60f82a9810d5205f5ca95c12f3ae. Complete 30-suite regression
and completion audit executed in the isolated reconstructed
JavaScript/CommonJS/SVM harness with actual retrieved runtime,
compiler and interpreter, simulated filesystem/assert/crypto.
143 repository files hash-verified against the pinned Git tree.
All suites passed, zero failures.

- Moon Parihara suite 19,415 -> 19,877 (+462):
  Mahapata interval 365, strength/evidence guards 79,
  activity/facade/identities 18.
- Activity knowledge 2,123 -> 2,131 (+8).
- Architecture 651 -> 656 (+5).
- All other 27 suite totals unchanged.

240,166 + 462 + 8 + 5 = 240,641 verified assertions.
Two added fields, one named judgment, two activity roles.
Six-work 246 executable / 287 registered (10 metadata,31 pending);
Mārtaṇḍa 107 executable, 12 named judgments; total 25 judgments,
157 activity-role fields, 46 plans. Cintamani 17 reference fields.
No new suite or SVM opcode.

Strict completion false. Further v.26 targets need their own
definitions and explicit authorization; the v.23 Vishaghatika
exception is a separate directly checked extraction lead, not
implemented in this pass. Quantitative luminary and general
planetary strength, event generation and comprehensive Phala
remain unresolved. Native Node execution, production CI, complete
printed collation and empirical validation not performed. SS parked.
