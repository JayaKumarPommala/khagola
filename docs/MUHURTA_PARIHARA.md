# Target-specific Parihāra and traditional Phala

## Scope

Baseline 8a7bafb: 231 executable fields, 10 metadata, 31 pending,
272 registered; 16 named judgments, 46 activity plans and 144 role
fields. This pass adds four executable fields, two named judgments
and four distinct activity-role references. The resulting inventory
is 235 executable, 276 registered, 18 named judgments, 46 plans,
148 role fields. Mārtaṇḍa 98 executable, seven judgments.
No new SVM opcodes, astronomy model, generalized strength formula,
cross-witness authority or aggregate marriage score.

## Printed evidence and interpretation

The uploaded 1897 Mārtaṇḍa Sanskrit/Marathi commentary edition:
Marriage 24, printed p.55/PDF61 lists Venus in the sixth and Mars
in the eighth among adverse placements; commentary associates
these with śoka (sorrow). Marriage 25, printed pp.55–56/PDF61–62,
gives the explicit exceptions, with the Marathi explanation:
- Venus in Virgo (Kanyā), Sagittarius (Dhanu), Leo (Siṃha), Cancer
  (Karka), even in sixth, is not bhaṅgakṛt.
- Mars in Gemini (Mithuna), Virgo (Kanyā), Cancer (Karka), or
  astaṃgata (combust), even in eighth, is not bhaṅgakṛt.

The commentary explains enemy-sign terms explicitly. The
specific non-adverse placement interpretation is NOT a general
favorable verdict. Marriage 26–27, printed pp.57–58/PDF63–64,
supplies the nonzero actual-bhava effect reconstruction already
implemented. We retain this convention rather than silently mixing
the actual-bhava exception with an older whole-sign restriction.
The printed numbering is not silently equated to digital numbering.
Printed passages checked, not full edition collation.

## Four raw fields and two judgments

| Field | Meaning |
|---|---|
| marriage_venus_sixth_bhava_restriction | Venus in actual 6 with nonzero effect |
| marriage_venus_sixth_specific_relief | Same target and sign in [3,4,5,8] |
| marriage_mars_eighth_bhava_restriction | Mars in actual 8 with nonzero effect |
| marriage_mars_eighth_specific_relief | Same target and sign in [2,3,5] OR explicitly attested combustion |

Aries-first zero-based sign indices. All four fields are
source_based_reconstruction with printed_passage_checked evidence.
All opt-in raw fields, and included in the requested Mārtaṇḍa marriage
activity plan as specific restriction/candidate roles. Geometry
uses existing martandaBhava input, same-time/frame MC and Lagna,
and strictly valid cardinal ordering in increasing zodiacal longitude.
Nonzero angular uncertainty leaves geometry underdetermined.
No reflected arcs.

Mars combustion is NOT derived from an invented angular threshold.
When the target and a listed sign already establish relief, combustion
is unnecessary. When the target is absent, relief is false. Otherwise
the required independent attestation is:
```js
martandaMarsCombustion: {
 body:'mars',frame:'conventional_equal_sidereal',axis:'model_day',
 day:'...',status:'determined',value:'combust',source:'...'
}
```
Accept value combust or not_combust only, same snapshot day/axis/frame,
nonblank source. Missing, incompatible or undetermined evidence
returns unavailable. The source and actual consumed fact participate
in existing identity machinery. No assertion of a complete strength
definition or automatic observer visibility.

Named marriage_venus_sixth_parihara and marriage_mars_eighth_parihara
carry checked evidence from Marriage 24–27. Both use an explicit
target field and independent selected exception. Cases:
- target absent -> target_absent, no phala assigned;
- target present, exception established -> relieved_by_listed_exception,
  traditional placement indication not_adverse_under_listed_exception;
- target present, exception false -> not_relieved_by_listed_exception,
  traditional placement indication sorrow_indication_in_selected_rule;
- unknown condition -> unavailable/underdetermined, null disposition,
  no asserted phala.

These are traditional textual labels, not literal forecasts of marital
success or sorrow. Remaining general cancellers, planetary strength,
other defects and other authorities still require extraction.
A negative exception does NOT prove an ultimate effective prohibition.

## Integrated reasoning

The existing Nirnaya evaluator now returns target_resolution for
a named judgment with a declared target_field and a permitted
case disposition. The target must be a declared dependency; the
activity resolver also verifies that it is a registered restriction
role. All raw evidence is retained unchanged. The activity assessment
exposes target_resolutions alongside the other indications and
judgment relations. This is a first explicit scoped resolution
chain within the existing engine, not global activity suitability.
It does not erase whole-sign Venus/Mars restrictions, Moon-house
restrictions, or any other target. No ordering of competing authorities
is invented. Existing judgments without target fields are unchanged.

Synthetic API example:
```js
const L=require('./runtime/lagadha.cjs')
const result=L.muhurta({
 day:'915/62',frame:'sidereal',
 longitudes:{lagna:'90',venus:'240',mars:'300'},
 modules:[{
  id:'martanda',judgments:'activity',
  inputs:{
   martandaBhava:{
    policy:'martanda_cardinal_trisection_midpoint_sandhi',
    frame:'conventional_equal_sidereal',axis:'model_day',day:'915/62',
    mc_deg:'0',mc_error_deg:'0',source:'synthetic MC'},
   martandaMarsCombustion:{
    body:'mars',frame:'conventional_equal_sidereal',axis:'model_day',
    day:'915/62',status:'determined',value:'not_combust',
    source:'synthetic attestation'}
  },
  judgmentInputs:{marriage_25_view:'selected'}
 }],
 ruleContext:{activity:{id:'marriage'},ruleIdentities:true}
})
```
Explicit frame:'sidereal' is important: Lagadha defaults to epoch
input longitudes otherwise. The example selects Venus relief and
no listed Mars relief; it is synthetic, not actual sky data.
Named selection or all mode may also request these judgments.
No second astronomical snapshot is generated.

## Unresolved Bala and source lead

Uploaded Mālā Deccan 1892 p.39/PDF70, 2.44 commentary explicitly
cites Muhūrta Cintāmaṇi regarding adverse yogas and an auspicious
Moon. Record this specific authority as a research lead. It does
not yet establish the complete strong-Moon and performer-Gocara
conditions or authorize an imported general strength formula.
Caller-attested strength inputs retained.

## Verification

Candidate ef2e45881754c176331544cebae5bf2eaf480806:
complete tests/muhurta-parihara.cjs passed 3,605 assertions:
exact targets 3,536; combustion/guards 42; activity resolution 11;
identities/facade 16. Actual retrieved compiler, SVM, Lagadha facade
and runtime in an isolated JavaScript harness with simulated FS/crypto.
The initial facade fixture incorrectly relied on the default epoch
input frame; fixed by specifying sidereal and reran entire new suite.
This is a fixture correction, not a change to geometry.

Full selected-corpus retrieval exceeded tool-call limits; an additional
attempt to retrieve the prior affected suites hit a connector 404.
No new complete old-suite pass or aggregate claimed. Last fully
verified aggregate 171,363, separate prior 454 boundary and 248 relief
checks, plus 3,605 newly verified. Existing 25 registered suites plus
this new 26th suite. Dynamic architecture/activity inventory counts
must be reconciled on full execution. Native checkout still fails DNS;
native cold-load, production CI and predictive validation unverified.

    make muhurta-parihara-test
    make classical-completion
    make muhurta-completion-check

Completion remains false. Full Bala definitions, remaining target
relationships, comprehensive activity-wide resolution and Phala,
Padavī independent transcription and missing Kalpadruma/Darpaṇa sources
remain outstanding. SS remains parked.

## Follow-up audit: exact target and combustion convention

Marriage v.24 is on printed p.55 (PDF61); the relevant root
phrases are रिपौ शशिसितौ (Moon and Venus in the sixth) and
अष्टमाः कुजशुभाः (Mars and benefics in the eighth).
Marriage v.25 starts at the bottom of printed p.55 (PDF61)
and concludes on p.56 (PDF62). The first half reads
(with spacing normalized):

    कन्यातौक्षिकशत्रुगेहगभृगुः षष्ठोऽपि नो भंगकृद्भौमो
    मृत्युगतोऽपि शत्रुशशिनोर्गेहस्थितो वार्कगः ॥

The printed commentary p.56 explicitly identifies Kanyā as
Venus's debilitation sign and Taukṣika as Dhanu; the enemy signs
are Siṃha and Karka. For Mars, the commentary identifies the
enemy Mercury's signs Kanyā and Mithuna and the Moon's sign
Karka, explicitly notes Karka as Mars's debilitation, and
glosses arkagaḥ as astaṃgata. The Marathi explanation corroborates
both exception lists. These are specific exceptions, not
general declarations that debilitation confers strength.
Verse 25's remaining Moon-related clauses are not implemented
by these two targets.

The operative restriction is the actual reconstructed bhāva,
not the whole-sign relative house: v.26–27, printed pp.57–58
(PDF63–64). It requires v.house === target_house AND
v.fraction !== '0'. A sandhi has zero effect even if its
half-open house assignment equals the target. The exception
uses the same planet's current sidereal 30-degree rāśi,
Aries-first, not its bhāva number, from that same compatible
snapshot. Specific relief requires an active target and either
a listed sign or (Mars only) accepted combustion evidence.
Neither older whole-sign core nor any other target is cleared.

Combustion is a caller-attested named condition, not a computed
angular predicate. No numerical elongation, threshold (17 degrees
or another value), motion-dependent threshold, or threshold
uncertainty algorithm is implemented here. The raw geometry
and planetary position come from the shared snapshot; the
attestation is bound to its frame, axis and exact time and
must be determined, identify Mars and carry a nonblank source.
This is declared provenance, not independent authentication
of the caller's combustion calculation. If threshold uncertainty
prevents a determined attestation, or evidence is absent or
incompatible, relief is unavailable unless the listed sign
already establishes it. The source authority for the exception
is printed v.25; an authorizing quantitative combustion
definition remains unresolved. The four raw fields all have
operative source_based_reconstruction tier and checked printed
evidence; both named judgments cite printed_passage_checked
evidence. The raw fields are opt-in in ordinary field selection
and are dependencies of the selected marriage activity plan.
The two judgments are selected by name, all, or the explicit
marriage_25_view:'selected' activity opinion.

The 42 combustion_and_guards assertions in the already passing
suite are: 6 for two determined combustion states, 5 for absent
combustion with active target, 14 for seven incompatible or
unresolved attestations (day, frame, body, axis, status, source,
value), 1 for sign relief without combustion, and 16 for the four
fields' missing geometry, uncertain MC, wrong activity and invalid
cardinal ordering. No numeric combustion threshold tests claimed.

Expected next full regression (not yet verified): prior expected
172070 + 3605 new Parihara assertions + 9 manifest dependency checks
(2+2+2+3) + 16 dynamic activity knowledge checks (12 inventory
and 4 shared-snapshot indications) = 175700 across 26 registered
suites, assuming all other counts are unchanged. The previous
last complete aggregate 171363 and separately verified suites
remain the actual reported verification. This follow-up is
documentation only, no fresh runtime or full-suite testing.

## Remaining verse-24 actual-bhāva extraction targets

The existing attestation accepts exactly 'combust' and 'not_combust'
with status 'determined', matching Mars, frame, axis and day, and a
required nonblank source string. No computed threshold is selected.
No authorizing numerical combustion convention has yet been established
by this investigation; this is not a claim that none exists in the corpus.

Marriage v.24, printed p.55 / PDF61, also identifies Moon in sixth
(रिपौ शशिसितौ) and benefic planets in eighth (अष्टमाः कुजशुभाः).
These remain outstanding actual-bhāva target-resolution chains.
A pre-existing Moon whole-sign house core is not equivalent to the
actual-bhāva target. The eighth-house benefic class must be interpreted
from the Mārtaṇḍa witness, including any context-dependent membership
and exclusions, not silently imported from Mālā's planetary nature.
The remaining Moon-related clauses of v.25 and any relevant exception
scope need separate extraction before effective judgments are asserted.
Both leads are now tracked in data/muhurta-bala-inventory.json. They
are source-work inventory entries only, not new registered fields or
implemented judgments. The chapter must not be marked complete.

Documentation-only follow-up: no runtime, field, judgment or suite count
changes. No new tests or printed-page collation performed.
