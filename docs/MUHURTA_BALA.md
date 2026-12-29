# Bala requirements and integrated traditional knowledge

## Status and scope

This pass implements the source-supported subset of the six requested
Bala investigation areas. It is NOT a complete occurrence survey of
all six works or a complete Shadbala engine. Source requirement
inventory: data/muhurta-bala-inventory.json, with distinct named,
positional, relational, formula/proportion, referenced-opinion and
unresolved requirements. The current printed passages were visually
examined in the original uploaded PDF files, not reconstructed from
the damaged OCR alone. Original PDFs remain in the private source
library.

Baseline 250e601: 219 executable, 10 metadata, 31 pending, 260
registered, six named judgments, 46 activity plans, 140 distinct
role fields. New nine executable raw fields (Mala four, Martanda five)
and seven named judgments. 228 executable + 10 metadata + 31 pending
= 269 registered across six families, nine runtime witnesses.
13 named judgments; activity plans remain 46 (44 specific, two general).
144 distinct activity-role fields (+4); not a measure of foretelling
completeness. No SVM opcode, astronomical model, generic numerical
strength score, version-management layer or cross-witness pipeline.
Common rational geometry is a reusable operator, not a new engine.

## Mālā: printed independent components

Deccan 025268, 1892 print (uploaded scan), not the DLI duplicate.

1.77–78, printed p.20/PDF51:
graha_nature. Jupiter/Venus saumya, Sun/Mars/Saturn papa, Moon saumya
in bright fortnight and papa in dark, Mercury saumya unless associated
with malefic. Mercury association is independently attested; no
conjunction orb imported. Seven classical bodies only. Nature is
separate from Bala. Phase uncertainty propagates through existing
monthly tithi admissible sets.

1.93–94, pp.24–25/PDF55–56:
graha_dignity. Sun-first table:
Sun Aries 10°, Moon Taurus 3°, Mars Capricorn 28°, Mercury Virgo 15°,
Jupiter Cancer 5°, Venus Pisces 27°, Saturn Libra 20°.
Opposite seventh sign and opposite peak point are debilitation/nadir.
Returns admitted sign classification, exact peak/nadir points and
separate nominal distance/match information (null match if angular
error admits both equality and inequality). Text gives gradation
within the signs; no invented linear 0–60 strength curve.

1.95–96, p.25/PDF56:
graha_aspect_fraction. Relative sign from source planet to target:
third/tenth 1/4, fifth/ninth 1/2, fourth/eighth 3/4, seventh 1.
Special full: Saturn third/tenth, Jupiter fifth/ninth, Mars
fourth/eighth. Zero means no listed sign aspect. Explicit sign
projection using current compatible longitudes; conservative admitted
sign sets and exact fraction labels. Not an aggregate Dṛk Bala.

2.88, p.54/PDF85:
lunar_age_core. Text's one day after udaya (young) and three days
before asta (old). Source also says some authorities consider the
young Moon favorable. Caller selects explicitly reconstructed elapsed
model-day interpretation of successive first/last visibility events;
daily horizon moonrise/moonset is not accepted. Require a complete
visible cycle, exact supplied rise/set and error bounds, same time
axis, source. Half-open young [rise,rise+1), old [set-3,set);
outside visible cycle or unresolved overlapping windows unavailable.
No prediction of visibility, no assertion that neither window
establishes strong Moon. lunar_age_primary_view retains alternate
opinion.

2.42, p.38/PDF69:
krakaca_lagna_shuddhi_view implements alternate opinion narrowly
for Krakaca with caller-attested lagna_shuddhi established/not_established
and source. It does not turn another work's general Lagna pattern
into Mālā's definition. 2.44, pp.38–39/PDF69–70 strong Moon and
favorable performer Gocara are still independently supplied facts.
No full strength formula is given in that passage; the newly
extracted components are not automatically combined to produce it.

## Mārtaṇḍa: actual bhava geometry, not whole-sign approximation

1897 Mārtaṇḍavallabhā print, p.12/PDF18 Saṃskāra v.2; pp.57–58/
PDF63–64 Marriage vv.26–27.

The commentary gives no phala at bhava sandhi, full phala at
bhava-sphuṭa, intermediate phala by proportion. The next verse gives
cardinal oppositions, trisection and midpoint sandhis. Use existing
exact rational and longitude utilities; reusable math in
runtime/muhurta-bala-operators.cjs. No MC calculation invented.

Let L be current ascendant and M the supplied tenth center, both
same declared sidereal frame and same time. d=(L-M) mod 360, with
0<d<180. From house 1 the adjacent quadrant widths are 180-d,d,
180-d,d, each trisected. The 7th is opposite L, 4th opposite M.
Each boundary is the midpoint of adjacent centers. Within each
half-open cell, use piecewise exact linear interpolation:
left sandhi to center (longitude-left)/(center-left);
center to right sandhi (right-longitude)/(right-center).
At either sandhi fraction=0; boundary belongs to following house.
At center fraction=1. This is the explicit proportional
interpretation of the commentary, not total graha or Bhava Bala.

martandaBhava input:
{policy:'martanda_cardinal_trisection_midpoint_sandhi',
 frame:'conventional_equal_sidereal',axis:'model_day',
 day:'...',mc_deg:'...',mc_error_deg:'0',source:'...',
 body:'mercury',planet_nature:{value:'saumya',source:'...'}}
The selected body is needed for bhava_effect_fraction and
general_lagna_bhava_support; three waiver location fields specify
their own body. Validate snapshot time/frame, current Lagna and
graha position/source, exact rational geometry. Missing evidence
unavailable; nonzero declared angular uncertainty underdetermined
(no nominal result); malformed cardinal order rejects.
General Lagna support: saumya [1,4,5,7,9,10], anya [3,6,11]
with nonzero phala under this reconstruction. Caller nature
classification is source-scoped; no silent borrowing from Mālā.
General placement does not establish Lagna shuddhi.

Marriage vv.26–27: mercury/venus/jupiter_bhava_waiver_location
fields test actual reconstructed bhava in [1,4,5,7,9,10] and
nonzero fraction. The preexisting whole-sign waiver matches remain
separate raw candidates. Three marriage_*_strength_criterion
judgments require an independent strong/not_strong fact and
source for that body. They report location/strength criteria
only; do not automatically cancel a specific defect, add textual
counts 100/200/100000, or multiply those counts by the fraction.
Explicit weak condition does not establish relief. Unspecified
strength definition remains unresolved. The numeric fraction is
returned in the raw evidence.

moon_gochara_core reuses the existing raw Moon transit predicate
and the additional bright-fortnight predicate; OR is decisive if
one is known true. Natal Moon origin, not current Lagna. This is
raw listed favorability only, not full performer Gocara, total
Candra Bala or automatic Vedha cancellation.

## Dīpaka Tara: no duplicate numerical strength

1937 print p.17/PDF17 v.13 commentary inspected. Nine labels:
janma,sampat,vipat,kshema,pratyari,sadhaka,vadha,maitra,atimaitra.
Existing tara_ordinal and tara_raw_exclusion reused in
tara_day_indication. The raw exclusion must agree with the listed
third/fifth/seventh class for the corresponding case. The printed
commentary's sequence Tara→Moon, Moon at solar ingress→Sun,
Sun at graha ingress→other planet is recorded as an unresolved
event-dependent relationship. Current-day Tara cannot substitute
for historical ingress facts. Dīpaka v.16 and v.26/31/41 digital
reference leads retain their own context and provisional status.

## Coordination and API

Existing facade and Nirnaya evaluator extended, no second snapshot.
Use explicit fields or named judgments. In judgments:'activity',
Mārtaṇḍa marriage now retains three actual-bhava waiver-location
candidates (in addition to existing whole-sign candidates), and
selects corresponding named strength judgment only when relevant
strength evidence is supplied. Mālā general activity adds lunar
age primary view; alternate Lagna-shuddhi opinion is selected
only by corresponding explicitly supplied evidence. Mālā 2.44
behavior unchanged. Existing named all includes newly registered
named judgments.

Synthetic API example (not actual sky):
```js
const L=require('./runtime/lagadha.cjs')
const result=L.muhurta({
  day:'915/62',
  longitudes:{lagna:'0',mercury:'0'},
  modules:[
    {id:'martanda',judgments:'activity',
      fields:['bhava_effect_fraction'],
      inputs:{martandaBhava:{
        policy:'martanda_cardinal_trisection_midpoint_sandhi',
        axis:'model_day',day:'915/62',
        frame:'conventional_equal_sidereal',
        mc_deg:'240',mc_error_deg:'0',source:'synthetic MC',
        body:'mercury'}},
      judgmentInputs:{mercury_bala:'strong',
        mercury_bala_source:'synthetic independent assessment'}},
    {id:'mala',fields:['graha_nature'],
      inputs:{malaBala:{body:'moon'}}}
  ],
  ruleContext:{activity:{id:'marriage'},ruleIdentities:true}
})
```
Real requests must use compatible same-time attested astronomy and
independent source-authorized strength facts. New identities include
normalized consumed component inputs and source context; raw results
retain actual geometry/position provenance. No cross-tradition result
is silently accepted as another authority's definition.

## Verification and remaining work

Tested runtime d5873feb71bb1bb7635d39c395d4618b58c29269:
24 selected suites passed in isolated JS/CommonJS harness, 124
retrieved source files, actual compiler/SVM interpreter, simulated
FS/crypto with SHA256 checked against the abc vector.
New tests/muhurta-bala.cjs: 7,097 assertions (nature 40,
dignity/aspect 2,313, lunar age 26, bhava geometry 2,962,
bhava adapter 229, knowledge 1,509, integration 18).
Activity knowledge suite 962 (+15), architecture 606 (+12).
Total 164,239 + 7,097 + 15 + 12 = 171,363. Other suite counts
unchanged. Audit complete:false. Native Node v22.16.0 present,
native git ls-remote DNS failed during this run. No native cold-load,
production CI, HTTP/C/WASM or empirical prediction verification.

Remaining: exhaustive strength occurrence extraction across the
four uploaded books; full Mala lunar-bala and performer-gochara
definitions, Lagna-shuddhi conditions, complete Graha-Bala and
defect-specific cancellation relationships, actual astronomical
MC/visibility inputs, other Padavi witness transcription.
Kalpadruma and Darpaṇa primary sources still absent. No claims
of complete textual or empirical predictive coverage. SS remains
parked.

    make muhurta-bala-test
    make classical-completion
    make muhurta-completion-check


## Follow-up boundary and provenance audit

The existing cardinalTrisection guard rejects d <= 0 or d >= 180
before any quadrant widths are calculated. It never reflects an arc
above 180. Degenerate or reversed exact cardinal positions (including
extreme latitude configurations that fail this ordering) raise the
validation error "invalid cardinal ordering"; missing compatible
position evidence is unavailable and nonzero declared angular error
is underdetermined. This is a conditional geometric reconstruction,
not a solver of physical high-latitude Ascendant or MC existence.
Regression fixtures explicitly cover d=0,180,180+1 arcsecond,181,359,
360-1 arcsecond, and the valid interior limits 1 arcsecond and
180-1 arcsecond across wrap. All five bhava-dependent field entry
points reject invalid exact geometry. No runtime formula changed.

Nine new fields have printed passage evidence; their operative tiers
remain distinct: graha_nature and graha_dignity are
printed_passage_checked. graha_aspect_fraction, lunar_age_core,
bhava_effect_fraction, general_lagna_bhava_support and the three
marriage_*_bhava_waiver_location fields are
source_based_reconstruction, each with printed_evidence. All seven
new judgments cite printed_passage_checked evidence:

| Judgment | Witness and verse | Printed / PDF pages | Role |
|---|---|---|---|
| krakaca_lagna_shuddhi_view | Mālā Deccan 1892 2.42 | 38 / 69 | Alternate conditional relief, caller-attested |
| lunar_age_primary_view | Mālā Deccan 1892 2.88 | 54 / 85 | Age-window restriction, alternate young-Moon view |
| marriage_mercury_strength_criterion | Mārtaṇḍa 1897 Marriage 26–27 | 57–58 / 63–64 | Partial location/strength criterion |
| marriage_venus_strength_criterion | Mārtaṇḍa 1897 Marriage 26–27 | 57–58 / 63–64 | Partial location/strength criterion |
| marriage_jupiter_strength_criterion | Mārtaṇḍa 1897 Marriage 26–27 | 57–58 / 63–64 | Partial location/strength criterion |
| moon_gochara_core | Mārtaṇḍa 1897 Gocara 1 | 152–153 / 158–159 | Listed natal-relative Moon indication |
| tara_day_indication | Dīpaka 1937 v.13 commentary | 17 / 17 | Named class interpretation |

The print numbering is retained rather than silently equated with
the earlier digital chapter numbering. None of the partial waiver
criteria automatically cancels a defect. Full Bala remains unresolved.

graha_dignity.value is one of exaltation_sign, debilitation_sign,
other_sign, or null for an ambiguous classification. Own/friendly
sign status is not implemented in this field. Separate exact peak and
nadir longitude, nominal shortest angular distances and uncertainty-
aware match flags are returned. A determined sign class does not
guarantee a determined peak/nadir match.

The four new activity-role fields (140 -> 144) are Mālā
lunar_age_core and Mārtaṇḍa marriage_mercury_bhava_waiver_location,
marriage_venus_bhava_waiver_location, marriage_jupiter_bhava_waiver_location.
The 46 activity plans and 13 named contextual judgments are distinct
inventories. The raw field count remains 228. No new printed collation
or strength definition is claimed by this audit.

Targeted verification: 454 new boundary assertions passed in a
direct isolated JavaScript run using the retrieved rational,
geometry, certainty, common operators and Mārtaṇḍa adapter sources
at a6a63de. This exercised the same new geometry fixtures and all
five component definitions directly; it was not execution of the
complete public-API Bala suite. A full selected-suite rerun was
stopped by the tool-call limit. The previously verified full-suite
baseline remains 171,363 across 24 suites; the 454 direct checks
are reported separately, not added to a claimed fresh full-suite
total. This is a test/documentation-only revision. No numerical
runtime, provenance tier, field count or judgment count changed.
