# Mārtaṇḍa Marriage 22–23: Viṣaghaṭikā and five alternative exceptions

Prior baseline c08595929781c4e0b7060b3cd4ff52a7e8a894d7: 246 executable / 287 registered,
25 named judgments, 157 activity-role fields, 46 plans, 30 suites,
240,641 passing harness assertions.

## Source and declared interpretation

Uploaded martanda-1897-marathi-commentary.pdf, marriage verses 22–23,
printed pp.53–54/PDF59–60, Marathi explanation p.55/PDF61; relevant
adverse placements of v.24 also on p.55. Selected pages visually
rechecked. Digital root corroboration:
https://vedicpupil.in/hi/library/books/muhurta-martanda/chapter-4
The printed commentary describes the five alternatives (pañca bhedāḥ)
and explicitly explains the marriage-specific exclusion of prohibited
positions when discussing the seventh. The Lagna lord clause is read
with the Marathi gloss on p.55. No full edition or timing-table
collation is claimed in this pass.

The two new opt-in fields are
marriage_visha_interval_restriction and marriage_visha_specific_relief.
They carry source_based_reconstruction with checked printed evidence.
The raw field delegates to the existing runtime/martanda-intervals.cjs
visha operator with the witness-local nakshatra_visha_interval
definition. The existing table, width and legacy field API are
unchanged; no second copy of the onset table. An exact enclosing
nakshatra transit [a,b) with matching frame/index/axis, nonblank
provenance and eventsComplete:true remains required. For the new
marriage target, explicitly supplied start_error_days and
end_error_days must both equal zero. Missing or nonzero boundary
errors are unavailable; negative errors reject.
For onset k and width four sixtieths:
start = a + (b-a)*k/60; end = start + (b-a)*4/60.
Membership is half-open. No fixed 96-minute physical duration,
angular interpolation or astronomical event solver is assumed.

## Five alternative relief conditions

For an active interval, evaluate the OR of the five conditions:
1. Current Moon sign lord is classified saumya under the source
   scope. Compute the admitted current equal-sidereal sign lords,
   evaluate the independently attested nature of each. Do not
   import another provider's natural/conditional classification.
2. Moon is aspected by a qualifying benefic friend. Accept a
   source-scoped attestation of the presence or complete absence
   of such an aspect across the six other classical grahas;
   neither one checked planet's negative result nor an arbitrary
   angular orb establishes the complete negative.
3. Moon is in its own Navamsa (Karka, zero-based D9 sign 3).
   Compute from the admitted exact 10/3-degree cells; no additional
   Varga engine.
4. Moon is in one of the selected marriage-permitted actual bhavas
   4,5,9,10 with nonzero effect. The general verse also names
   seventh; exclude it for marriage per commentary, not as a
   change to the earlier whole-sign waiver-candidate field.
5. The current Lagna sign lord is sufficiently strong and occupies
   a permitted location among actual bhavas 1,4,5,9,10, nonzero
   effect (first supported by the Marathi gloss). Seventh excluded.
   Verse 24 explicitly prohibits Moon-first and Mercury-tenth;
   these cannot qualify even with a positive permission attestation.
   Remaining candidates require independently attested permission
   for that body AND its computed current house, under the marriage
   clause. This deliberately does not attempt a complete independent
   inference of the v.24 prohibited-location set or merge its
   separate v.25 exceptions. No total Bala score invented.

Standard seven-planet sign lord table and actual bhava geometry
from the existing cardinal trisection/midpoint sandhi implementation
are selected reconstructions. No degree-dependent conjunction or
fractional aspect criterion borrowed. All five branches retain
separate condition_trace records and relief_basis names.
A determined true branch is sufficient despite other unresolved
branches. If all five false, selected relief not established;
otherwise relevant missing evidence -> unavailable, admitted
angular uncertainty -> underdetermined. Conservative marginal
admitted sets may leave additional unresolved outcomes. No
automatic assertion of a negative due to missing evidence.
An absent raw target makes relief false without other facts.

## Inputs

Illustrative synthetic evidence, not actual sky or election:

```js
martandaNakshatraInterval:{
 frame:'conventional_equal_sidereal',axis:'model_day',index:0,
 start:'0',end:'1',start_error_days:'0',end_error_days:'0',
 eventsComplete:true,source:'independent exact enclosing transit'
},
martandaVishaRelief:{
 policy:'martanda_23_marriage_visha_five_alternatives',
 frame:'conventional_equal_sidereal',axis:'model_day',day:'5/6',
 lord_nature:{mars:{body:'mars',status:'determined',value:'anya',source:'...'}},
 moon_aspect:{body:'moon',scope:'all_other_classical_grahas',
   status:'determined',value:'qualifying_absent',source:'...'},
 lagna_lord_strength:{mars:{body:'mars',status:'determined',value:'strong',source:'...'}},
 lagna_lord_location:{mars:{body:'mars',house:5,status:'determined',value:'permitted',source:'...'}}
}
```

Same snapshot day/frame/axis and nonblank provenance required for
attested inputs. Lord nature saumya/anya, aspect qualifying_present/
qualifying_absent, strength strong/not_strong, permission permitted/
prohibited. Permission must identify the derived lord's actual
computed house. Existing martandaBhava supplies exact current
midheaven geometry for the house branches; other branches can
establish relief without that input. Source statements are caller
attestations, not authenticated calculations.
Identity inputs and provenance retained separately.

Named judgment marriage_visha_parihara uses checked printed
evidence and is selectable by name or activity
judgmentInputs:{marriage_visha_view:'selected'}.
It resolves only marriage_visha_interval_restriction.
Positive traditional Phala label
vishaghatika_relief_under_listed_exception is the scoped textual
removal of this defect, not empirical suitability. Other restrictions
and old whole-sign waiver field remain independent. No new
astronomical snapshot, SVM instruction or universal scoring.

## Verification

Tested runtime/test candidate 3b597a22d2ddcff87851f30089f84fc54a578b95. Complete 30-suite
regression and completion audit executed using 144 repository
files verified against pinned Git blob identities in isolated
reconstructed CommonJS/SVM harness with actual runtime, compiler
and interpreter and simulated filesystem/assert/crypto.
All 30 suites passed, zero failures.
Moon Parihara suite 19,877 -> 23,110 (+3,233):
2,336 Visha interval checks (all 27 stars, three spans, boundaries,
legacy parity), 869 five-alternative geometry and condition checks
(all 108 D9 cells, twelve signs and houses, isolated branches),
12 guards, 16 activity/facade/identity checks.
Activity knowledge 2,131 -> 2,139 (+8), architecture 656 -> 665 (+9).
All other 27 suite totals unchanged.
240,641 + 3,233 + 8 + 9 = 243,891 verified assertions.
Two new fields, one named judgment, two roles. Six-work
248 executable / 289 registered (10 metadata,31 pending);
Mārtaṇḍa 109 executable / 13 judgments, total 26 judgments,
159 activity-role fields, 46 plans; Cintamani 17 reference fields.
No new suite or SVM opcode. Completion audit false.

Remaining: complete source-specific benefic/friend/aspect and
strength definitions, all prohibited-house qualifications and
printed timing-table authentication, other patadika defects and
comprehensive Phala. Native Node/production CI, full printed
collation and empirical predictive validation not performed.
SS remains parked.

## Follow-up: computed witness-local nature and friendly aspects

The optional same-witness computation is now available. See MUHURTA_MARTANDA_GRAHA.md for exact source passages, explicit aspect/friendship policies, and the 251,981-assertion full regression. The earlier attestation-only description is retained for legacy mode. The two Aṣṭamī cells, qualifying aspect interpretation, sufficient Lagna-lord strength and placement permission remain qualified; no new global cancellation inferred.
