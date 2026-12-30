# Explicit Cintāmaṇi lunar Gocara reference in Mālā 2.44

## Inventory and limits

Baseline 9d92138: six families, nine runtime witnesses, 240
executable / 281 registered fields, 21 named judgments, 153
activity-role fields, 46 plans, 27 selected suites. This pass
adds one Mālā executable field and one named judgment (241
executable, 282 registered, 22 named, 153 role fields unchanged,
46 plans). Mālā becomes 30 executable and nine named judgments.
The independent comparative reference muhurta-cintamani adds
three opt-in fields, which are NOT part of the six-work totals.
No new SVM opcode, astronomical provider, automatic cross-witness
pipeline, contract versioning or universal strength formula.

## Evidence and selected conventions

Mālā 1892 Deccan College 025268, Saundaryabodhinī 2.44,
printed p.39/PDF70, directly reviewed. Commentary gives the
strong Moon and favorable performer Gocara condition and cites
Cintāmaṇi. Cintāmaṇi 1.41 and its Pīyūṣadhārā commentary
refer lunar favorability to the Gocara section.

The reference calculation uses the separate digital witness
https://jainqq.org/booktext/Muhurt_Chintamani/002342
(Pīyūṣadhārā, source_witness_id
cintamani_piyushadhara_digital_002342). Gocara 4.1–4
commentary printed pp.140–143 (archive page indices 156–159),
4.5 p.144 (index160), 4.7 p.150 (index166), 4.8
pp.150–151 (indices166–167). Verse text checked against
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/muhUrtachintAmaNiH/
but not silently collated. Source tier digital_transcription_provisional;
interpretation tier source_based_reconstruction. No inspected
printed scan authentication for this Cintāmaṇi witness.

## Reference fields

- moon_gochara_position: ordinary natal-relative Moon favorability
  plus explicitly specified bright-fortnight rows, before Vedha.
- moon_gochara_vedha_valence: same conditional row and forward/reverse
  blocking under a declared convention.
- moon_gochara_v7_valence: further v.7 modifiers under a selected
  reading, using independently supplied modifier facts.

All three are opt-in. Existing Cintāmaṇi default field list
unchanged. Return status, value favorable/adverse or null,
raw_match (favorable in the selected scope), possible values,
branch trace, source and identity details. These are current
sign projections, not comprehensive Candra Bala or whole
performer Gocara. The additional transit event/boundary and
motion-specific clauses are not executed.

Ordinary favorable-to-blocker pairs from 4.1–2:
1→5, 3→9, 6→12, 7→2, 10→4, 11→8.
Outside ordinary favorable positions, the inverse row supplies
reverse Vedha. In the bright fortnight 4.4 supplies overriding
favorable rows 2→6, 5→4, 9→8, not an unqualified OR with
ordinary inverse Vedha. The associated Narada citation and
commentary identify those bright-half blockers. At missing or
uncertain phase, consider both halves if relevant. No fabricated
independent XOR of marginal base/vedha states: each branch
retains Moon sign, phase, selected row, direction and origin,
then reverses that branch's valence on a known hit.

Use existing janmaRashi, signOfPosition, monthlyTithis and
admitted sign/phase sets. Natal Moon sign, current compatible
sidereal positions and explicit nine-graha scope excluding Moon
and its Mercury exemption. Sun, Mars, Jupiter, Venus, Saturn,
Rahu, Ketu are eligible blockers under this declared scope.
A known blocker establishes a hit despite missing others.
Missing possible blockers do not prove no hit; uncertain
signs give admitted alternatives. No node positions invented.
An explicitly selected non-Vedha opinion needs no blockers.

4.5 gives distinct opinions in the commentary:
- narada_both_natal: forward and reverse both from natal sign.
- kashyapa_target_between: both from target Moon sign,
  explicitly chosen Himalaya–Vindhya regional opinion.
- kashyapa_no_vedha_outside: that authority's outside-region
  nonapplication of both forms of Vedha.
- piyushadhara_mixed: forward from natal, reverse from target;
  other authorities limit this to the region; scope is selected
  by the caller, not determined from modern geography.

No convention inferred from country or place; no Mārtaṇḍa
profile reused as Cintāmaṇi evidence.

## V.7 and the Mālā citation

V.7 downgrades a favorable base Moon for any of the listed
malefic enclosure, association or seventh-position conditions.
The prose Pīyūṣadhārā gloss states a favorable or great-friend
navāṃśa and Jupiter aspect for restoring an adverse base Moon.
Use the conjunction interpretation of that gloss:
(saumnya/adhimitra navamsa) AND Jupiter aspect.
A quoted Rājamārtaṇḍa alternative reads differently, so it
remains separately unresolved rather than merged. No aspect
orb, friendship scheme or malefic nature definition borrowed
from another work. Each modifier is an independent same-snapshot
attestation. Missing evidence cannot produce an invented favorable
condition. A known decisive condition may determine the selected
branch despite missing irrelevant facts. V.8 is a distinct
emergency rule requiring fortnight-start historical snapshots,
not today's Moon. Further 4.5 quoted modifications and general
transit qualifications are unimplemented.

Example request for the reference provider (synthetic evidence,
not a physical ephemeris or real-world forecast):
```js
const L=require('./runtime/lagadha.cjs')
const day='7'
const fact=value=>({value,status:'determined',source:'independent synthetic fixture'})
const inputs={
 janmaRashi:{index:0,frame:'conventional_equal_sidereal',
   convention:'equal_sidereal_12_v1',source:'synthetic natal'},
 cintamaniGocara:{policy:'cintamani_piyushadhara_gocara_moon',
   convention:'kashyapa_no_vedha_outside',
   scope:'nine_grahas_except_moon_mercury',source:'explicit historical convention'},
 cintamaniMoonModifiers:{policy:'piyushadhara_v7_conjunctive',
   body:'moon',day,axis:'model_day',frame:'conventional_equal_sidereal',
   malefic_enclosure:fact(false),malefic_conjunction:fact(false),
   malefic_seventh:fact(false),saumya_navamsa:fact(false),
   adhimitra_navamsa:fact(false),jupiter_aspect:fact(false)}
}
const out=L.chart({day,rules:['muhurta-cintamani'],
 ruleFields:{'muhurta-cintamani':['moon_gochara_position',
  'moon_gochara_vedha_valence','moon_gochara_v7_valence']},
 ruleInputs:{'muhurta-cintamani':inputs},ruleContext:{ruleIdentities:true}})
```
The Mālā citation is explicitly selected by adding
citation:'mala_244_cintamani_141' to cintamaniGocara and
requesting the Mālā judgment krakaca_cintamani_reference_view:
```js
const cited={...inputs,cintamaniGocara:{...inputs.cintamaniGocara,
 citation:'mala_244_cintamani_141'}}
const result=L.muhurta({day,modules:[{id:'mala',
 judgments:'krakaca_cintamani_reference_view',inputs:cited}],
 ruleContext:{ruleIdentities:true,
  sunrise:{start:'7',end:'8',weekday:0,source:'synthetic'}}})
```
It is also selectable in activity mode using
judgmentInputs:{cintamani_reference_view:'selected'}.
The default activity plan does not select it. Named all includes
it explicitly; the existing all-mode inventory test is updated.
The Mālā field cintamani_141_cited_moon_condition carries Mālā
printed citation evidence and separate nested Cintāmaṇi reference
evidence. Its operative tier is source_based_reconstruction.
The named judgment has BOTH printed citation and provisional
digital reference evidence; it is not fully printed-authenticated.
When Krakaca is absent, no_listed_krakaca. When present and
the cited condition is known true, cited_moon_condition_established;
known false, cited_moon_condition_not_established; otherwise
unavailable/underdetermined. No effective cancellation,
target_resolution, total lunar strength, whole performer transit
or asserted Phala in this judgment. Original
krakaca_lunar_strength_view still requires its own evidence.
No automatic substitution across authorities.

Rule input identities record normalized convention, signs, phase
and supplied modifier conditions separately from source strings;
snapshot provenance includes source details. Unresolved results
do not pretend to have complete comparison identity. No second
astronomical snapshot in the facade. Explicit reference code is
loaded only for requested reference fields/citation, not an
additional active work family.

## Verification

Candidate 70175d2e600cb04696c512514667ebc91db1cf62.
New tests/muhurta-cintamani-gochara.cjs passed 20,852 assertions:
position/Vedha 14,976; uncertainty/scope 15;
v.7 modifier three-state combinations 5,835;
citation/facade 26. Actual retrieved runtime/compiler/SVM
in an isolated CommonJS/FS/crypto harness; SHA-256 abc
self-check. Direct reference and Mālā citation were exercised
through existing shared snapshot and rule identities. The original
strong-Moon judgment is unchanged. Existing Mālā named-all exact
inventory fixtures updated, not a claim those suites were rerun.
Full regression, native cold-loading, production CI and empirical
predictive validation not performed in this pass. Last fully
verified aggregate remains 171,363, subsequent targeted suites
reported separately. Twenty-eighth suite registered. Dynamic
manifest counts require reconciliation on full execution.

    make muhurta-cintamani-gochara-test
    make classical-completion
    make muhurta-completion-check

Remaining: full same-authority Bala, complete performer Gocara,
Cintāmaṇi v.7 alternate and v.8 emergency conditions, other
qualifications, Mārtaṇḍa associated-Moon exception, quantitative
combustion source, actual comprehensive activity-wide Nirṇaya/Phala,
complete printed collation, Padavī witness transcription and missing
Kalpadruma/Darpaṇa primary sources. Strict completion remains false.
SS, Aryabhatiya and Mahabharata parked.

## Follow-up: optional computed V.7 geometry

Cintamani Piyushadhara digital witness 002342, 1945 print:
4.7 p.150 (archive index166) explains papa enclosure, association,
seventh position, benefic planetary navamsa and great-friend
navamsa with Jupiter aspect. 1.32 p.24 (archive index40) quotes
Varaha, Dipika and Vasishtha on planetary nature. The fixed
core used here is Sun/Mars/Saturn/Rahu/Ketu papa, Jupiter/Venus
saumya. Mercury association and Moon brightness/nature are
not reduced to an invented orb or phase threshold. Their
conditional nature facts are independently attested where needed.
This selected core combines consistent fixed classifications
and leaves conditional readings unresolved; it is not a claim
that 4.7 defines every graha's nature by itself.

Four modifiers are now computed on explicit opt-in:
- malefic_enclosure: two distinct papa bodies in the immediately
  preceding and following signs of the Moon.
- malefic_conjunction: at least one papa body in Moon's sign.
- malefic_seventh: at least one papa body six signs ahead of Moon.
- saumya_navamsa: Moon's D9 sign lord is classified saumya.

These are declared equal-sidereal sign projections of the
text, not proof of an angular orb, motion-dependent Kartari,
or a complete source-authenticated aspect system. Use existing
signOfPosition and exact closed-error sector operators. D9
cells are floor(longitude/(10/3 degrees)), modulo 12 for the
D9 sign; the actual sky.kha SVM D9 uses equivalent
9*sign+floor(9*within_sign/30) mod 12. This is the same
mathematics with admitted cells, not an alternative chart engine.
Standard Aries-first sign lords are a declared reconstruction.
Conditional nature (papa/saumya) of Mercury and, when D9 lord,
the Moon remains caller attested; no Moon self-contact.
All eight other grahas are eligible for adverse contacts according
to their nature. The earlier Mercury Vedha exemption applies to
Vedha, NOT automatically to all V7 contacts.
The source tier remains digital_transcription_provisional;
geometry interpretation remains source_based_reconstruction.

Add these properties to the existing cintamaniMoonModifiers:
```js
{
 policy:'piyushadhara_v7_conjunctive',
 geometry_policy:'cintamani_v7_equal_sidereal_sign_d9',
 nature_policy:'cintamani_132_fixed_core_conditional_luminary_mercury',
 geometry_source:'explicit selected source-scoped reconstruction',
 body:'moon',frame:'conventional_equal_sidereal',axis:'model_day',day:'...',
 nature:{
  mercury:{body:'mercury',status:'determined',value:'saumya',source:'...'},
  moon:{body:'moon',status:'determined',value:'papa',source:'...'}
 },
 adhimitra_navamsa:{status:'determined',value:false,source:'...'},
 jupiter_aspect:{status:'determined',value:true,source:'...'}
}
```
This is synthetic input shape, not actual natal or transit facts.
Do not supply any of the four computed flags in geometry mode;
ambiguous dual specification rejects. Only conditional nature
attestations for Moon/Mercury accepted. No changes to legacy
all-attested mode. Time/frame/axis binding remains enforced.
Geometry trace exposes admitted D9 cells, sign/lord sets,
adverse contacts per admitted Moon sign, possible values and
source-scoped identities. Definite hit can dominate missing
unneeded evidence. Uncertain geometry is conservatively
overapproximated by marginal sets, including across the earlier
Gocara/Vedha branch and V7 contacts. This can leave extra
unresolved outcomes; do not treat each marginal combination as
jointly realizable. Unknown evidence does not establish no hit.
No full adhimitra friendship or Jupiter aspect rule selected.
The original Mālā strong-Moon/Gocara opinion remains unchanged;
the cited Mālā field can explicitly use the computed path.

Verification at cb6d43b: full new
tests/muhurta-cintamani-geometry.cjs 5722 assertions (contacts
5248, D9 439, uncertainty 17, integration 18); previous
tests/muhurta-cintamani-gochara.cjs 20852 assertions rerun
successfully. Actual retrieved runtime/compiler/SVM in isolated
CommonJS harness, simulated filesystem/crypto with SHA-256 abc
self-check. D9 projection compared with real Lagadha chart
output, same snapshot verified. Not native production tests.
No full regression attempted in this pass. Prior last fully
verified aggregate 171363; previously expected 201685 plus
5722 = provisional expected 207407 across 29 suites, assuming
other counts unchanged. Prior rerun not counted as new.
Six-work 241 executable / 282 registered, 22 judgments, 153
role fields, 46 plans unchanged. Cintamani 17 registered,
three recent reference fields unchanged. Six-work plus
Cintamani subtotal 299 registered, not the entire system.
No new SVM opcodes, engine or automatic cross-witness cancellation.
Completion false. SS parked.

Further leads (not implemented): same edition 6.27–28 gives
natural friendship, not a complete operational adhimitra
scheme for 4.7; 5.19 commentary cites Vasishtha on bright/dim
Moon spanning the two Ashtami boundaries in that context.
Investigate the exact scope and boundary ownership before
using it for lunar nature. No silent import of another
tradition's aspect fractions or total Bala.

## Follow-up: conditional lunar and Mercury nature, natural friendship

Digital Pīyūṣadhārā witness 002342 (1945 edition). No new printed
scan authentication. Source tier digital_transcription_provisional;
operational policy tier source_based_reconstruction. These additions
improve existing V.7 fields, do not add registered fields, judgments
or a standalone Bala engine.

### Lunar nature

Cintamani 5.19–20 commentary, printed p.181/archive page197
(continuation p.182/page198), quotes Vasistha defining full Moon
between the two eighth tithis around full moon, diminished Moon
between those around new moon. This is a source-scoped designation,
not simply waxing/waning or a physical illumination measurement.
The quotation occurs in the Annaprāśana context; applying it to
4.7 is an explicit caller-selected cross-context reconstruction.
The exact ownership of either eighth tithi is not specified in the
recovered passage. Do not infer a half-open threshold at 84/96 or
264/276 degrees as the text's exact intended switch. Instead use
existing admitted monthly tithi set (zero-based 0..29):
- 0..6, 23..29: diminished (papa);
- 8..21: full (saumya);
- 7 or 22: both admitted, unavailable if material to the result.
This deliberately leaves the entire two Ashtami tithis unresolved.
Uncertainty crossing these cells retains the unresolved boundary.
Missing phase is unknown; no automatic classification.
This is not the full strength definition used in Mālā 2.44.

### Mercury

Cintamani 1.32 commentary, printed p.24/archive40, quotes Varaha:
diminished Moon, Sun, Mars and Saturn are papa; Mercury is papa
when associated with those. The selected same-sign association
rule uses those FOUR subjects only. Other quoted authorities
identify Rahu/Ketu as papa, but their classification does not
silently extend this specific Varaha Mercury rule. The nine-graha
V.7 contact nature and seven-body lunar Vedha scopes are unchanged.
No physical conjunction orb chosen. A known association with a
listed papa body establishes Mercury papa despite irrelevant or
missing other evidence. A complete lack of the listed associations
establishes saumya within this convention. If a possible association
depends on unresolved phase, position, or supplied lunar nature,
retain both values, with unavailable for missing required evidence
and underdetermined for angular uncertainty. Marginal admissible
sets may overapproximate joint realizations; do not infer certainty
from nominal positions or assume all branches are jointly possible.

### Natural friendship

Cintamani 6.27–28 root and commentary, printed p.248/archive264
and continuation p.249/archive265, give the directional
planetary relationship matrix. Order: Sun Moon Mars Mercury
Jupiter Venus Saturn. F=friend, E=enemy, N=neutral; O=own
(convenience label for the diagonal, not a textual friendship
with oneself).

    Sun      O F F N F E E
    Moon     F O N F N N N
    Mars     F F O E F N N
    Mercury  F E N O N F N
    Jupiter  F F F E O E N
    Venus    E E N F N O F
    Saturn   E E E F N F O

The relationship is not necessarily symmetric: Moon regards
Mercury as a friend, Mercury regards Moon as an enemy.
This table does not include node friendship or determine
compound temporary friendship. The optional natural_friendship
trace records both directions between Moon and each admitted
D9 lord. It does NOT supply adhimitra_navamsa, nor does an
ordinary friend automatically count as a great friend.
No source-authorized complete adhimitra convention or Jupiter
aspect rule established by this pass; both remain attested.

### API

Retain existing cintamaniMoonModifiers geometry and nature policy:
```js
{
  policy:'piyushadhara_v7_conjunctive',
  geometry_policy:'cintamani_v7_equal_sidereal_sign_d9',
  nature_policy:'cintamani_132_fixed_core_conditional_luminary_mercury',
  geometry_source:'explicit source-scoped reconstruction',
  body:'moon',frame:'conventional_equal_sidereal',axis:'model_day',day:'...',
  conditional_nature_policies:{
    moon:'vasishtha_519_between_ashtamis_interior',
    mercury:'varaha_132_four_papa_same_sign'
  },
  friendship_reference:'cintamani_627_28_natural_directional',
  adhimitra_navamsa:{status:'determined',value:false,source:'...'},
  jupiter_aspect:{status:'determined',value:true,source:'...'}
}
```
Synthetic input shape, not actual observed facts. Independent
selection of either conditional policy is allowed. A computed
Mercury may use caller-attested Moon nature; a computed Moon may
coexist with attested Mercury nature. Providing both computed
policy and attestation for the same subject rejects. Unknown
policy is unavailable. Legacy all-attested and prior computed
geometry paths unchanged when the new options are absent.
Trace records conditional nature policy, admitted states, and
where relevant the tithi set and boundary reason. Input and
source provenance remain distinct in the existing identity
framework. Existing Mālā cited reference accepts the opt-in
computed path on the same astronomical snapshot. Mālā's full
strong-Moon/performer-Gocara condition remains independent.

### Verification

Candidate 349f11aff82d724657226ca5c13245e2e4fae328:
existing tests/muhurta-cintamani-geometry.cjs now passes 10,539
assertions (previous 5,722 + 4,817). New categories:
conditional nature 4,753, natural friendship 56, integration 8.
Full earlier 20,852-assertion muhurta-cintamani-gochara.cjs also
reran successfully. Actual retrieved runtime/compiler/SVM in
isolated JS/CommonJS with simulated filesystem/crypto, verified
SHA256 abc vector. Not native production/CI; no full corpus
regression performed. Last verified full aggregate 171,363.
Expected next full aggregate 207,407 + 4,817 = 212,224,
assuming other counts unchanged, across existing 29 suites.
Prior passing assertions rerun not double counted. No new
suite, field, judgment, activity role or SVM opcode. Six-work
241 executable, 282 registered, 22 judgments, 153 activity
roles, 46 plans, reference Cintamani 17 registered, combined
subtotal 299 not the whole registry. Completion false. SS parked.

### Conditional nature propagation and scope clarification

The two Ashtami cells retain possible_papa:[false,true] with
status:unavailable, because the boundary ownership is textual
rather than a settled mathematical convention. A material downstream
modifier likewise retains both values; the final V7 result has
status:unavailable and raw_match:null if that unresolved evidence
prevents determination. Pure angular uncertainty under an established
convention instead produces underdetermined when material. Decisive
known conditions can still determine a branch.

The Moon is the subject of 4.7, not one of its own adverse contacts.
Its conditional nature is used for Mercury's diminished-Moon
association and for Saumya Navamsa when Moon is the D9 lord.
It cannot produce self-conjunction, self-enclosure or self-seventh
contact. The V7 contact candidates are eight OTHER grahas:
five fixed papa (Sun, Mars, Saturn, Rahu, Ketu), two fixed saumya
(Jupiter, Venus), and conditional Mercury. Computed-papa Mercury
can participate in the three contact predicates, although it remains
exempt from lunar Vedha. Mercury's four-subject association list
deliberately excludes the nodes. All contact geometry and Mercury
association use equal sidereal signs, not angular orbs.

For the prospective Adhimitra calculation, the commonly used
compound friendship scheme combines natural friend and temporary
friend into great friendship. The natural table alone does not
establish this compound. Extract and authenticate the relevant
temporary friendship positions, directional combination rule and
reference context before using it in Cintamani 4.7. This is a
research lead, not an implemented or source-authenticated convention.
Jupiter's qualifying aspect and the two Ashtami boundary definitions
remain unresolved. No new runtime fields or SVM instructions.

Verification follow-up at fc07f53: expanded existing
tests/muhurta-cintamani-geometry.cjs passed 10,593 assertions
(previous 10,539 + 54 conditional_downstream checks).
Both Ashtami cases propagate through computed Mercury contact
and Moon-owned D9 to unavailable when material; known adverse
contact remains decisive. Diminished Moon alone does not cause
self-contact; computed Mercury's contact and distinct Vedha
exemption are verified. Angular uncertainty propagates
underdetermined; node classification remains separate from
the Mercury association list. Previous 20,852-assertion
tests/muhurta-cintamani-gochara.cjs also passed again.
Actual retrieved runtime/compiler/SVM in isolated CommonJS
with simulated filesystem/crypto; no full corpus/native CI
run. Provisional expected aggregate 212,224 + 54 = 212,278
across the existing 29 suites; last fully verified aggregate
171,363 unchanged. No numerical runtime, field, judgment,
activity role or suite count changes. Documentation and tests
only; no fresh printed collation.

### API diagnostic reasons (follow-up)

The status and admitted values are unchanged. Evaluated reference
results now expose reason and reason_codes, with per-modifier
modifier_diagnostics in the V7 field. A determined result has
reason:null and reason_codes:[] even if some nondecisive
modifier diagnostics remain unresolved.

- textual_boundary_unresolved: includes either unresolved Ashtami
  ownership, propagated through the computed Mercury association
  or the Moon-owned D9 condition when material.
- missing_required_evidence: required position, phase or attestation
  is unavailable under the selected scope.
- angular_uncertainty: admitted positions/phase allow different
  outcomes under the chosen convention.

Existing early validation guards retain their specific reason strings.
For ambiguous results multiple reason_codes may be present. They
describe contributing uncertainties in the existing conservative
marginal evaluation, not a minimal causal proof or an assertion
that every combination is jointly realizable. The primary reason
prioritizes textual gap, missing evidence, then angular uncertainty.
No change to truth values, evaluation status or semantic identity
construction. The explicitly cited Mālā field retains the nested
reference diagnostics and the unresolved primary reason through
the existing adapter.

The preceding 54 downstream assertions break down as 28 Ashtami
and decisive-condition checks, 18 diminished/full nature and
self-exclusion checks, 3 angular uncertainty checks, 3 node
scope checks and 2 Mercury Vedha exemption checks.

Next research target is the full fivefold friendship scheme.
Candidate conventional temporary friend houses 2,3,4,10,11,12
and enemy houses 1,5,6,7,8,9 must be confirmed against the
relevant Cintamani authority, including same-sign and direction.
Candidate compound table natural friend + temporary friend
= great friend; natural friend + temporary enemy = neutral;
natural neutral + temporary friend = friend; natural neutral
+ temporary enemy = enemy; natural enemy + temporary friend
= neutral; natural enemy + temporary enemy = great enemy.
Not an implemented source-authenticated scheme; no automatic
Adhimitra inference. Jupiter aspect and Ashtami ownership remain
unresolved.

Verification at 103cf5f: tests/muhurta-cintamani-geometry.cjs
passed 10,615 assertions (previous 10,593 + 22 reason_codes
checks). tests/muhurta-cintamani-gochara.cjs passed 20,852
again. Retrieved runtime/compiler/SVM in isolated JavaScript
CommonJS harness with simulated FS/crypto, SHA256 abc checked.
No full corpus run or native CI, no new textual collation.
Expected full aggregate 212,278 + 22 = 212,300 across existing
29 suites; last fully verified aggregate 171,363 unchanged.
No added registered fields, judgments, activity roles, plans,
suites or SVM opcodes. API diagnostic change only. Completion
false; SS parked.

## Explicit comparative Bala completion and cited Krakaca relief

Tested runtime candidate: 3e0e9b0ee2e9f81fa769cb0b090f15bafcf124ee.
This follows the fully verified c2acf19 baseline. Earlier research-target
and attestation-only descriptions above remain historical, not statements
of current capability when the new policies are explicitly selected.

### Source contracts

- Jataka Parijata 2.41: temporary friends in relative positions
  2,3,4,10,11,12; other positions enemies (including same-sign
  position 1 for distinct planets). 2.45–46: full compound table.
  Brihat Jataka 2.18 corroborates the positions. Cintamani
  6.27–28 supplies the directional natural friendship table.
  The combined application to 4.7 is source_based_reconstruction,
  not a claim that Cintamani explicitly adopts Jataka Parijata.
- Natural friend / neutral / enemy crossed with temporary friend /
  enemy yields respectively great_friend / neutral, friend / enemy,
  neutral / great_enemy. Self/own is not a compound great friend.
  No extension to node friendship.
- Adhimitra navamsa: explicit Moon-to-current-D9-lord direction;
  temporary relation counted from Moon D1 sign to lord actual D1
  sign. Moon's D1 and D9 are derived from the SAME admitted D9
  cell, not independently cross-multiplied. D9 ownership by Moon
  is own, not adhimitra. Uncertain positions retain admitted outcomes.
- Cintamani 6.73 (Piyushadhara digital print p.290): Jupiter aspect
  fraction by sign relative to Jupiter: 3,10 quarter; 4,8 three
  quarters; 5,7,9 full; others zero. The general aspect rule is
  internal to Cintamani, while sign projection and the threshold
  chosen for 4.7 are declared interpretations. Nonzero and full-only
  are separately selectable. No claim of complete angular Drik Bala.
- Kalakalamrta verse 6 with Ujjvala commentary (printed p.11):
  full from second half of bright Ashtami through first half of dark
  Ashtami; diminished in the complementary interval. Explicit
  reconstruction uses elongation [90,270) degrees full, equivalent
  to zero-based half-tithi indices 15..44. Exact half-open ownership
  is the computational convention. The original Vasishtha
  5.19–20 interior-only policy remains unchanged; this is not
  authenticated resolution of that witness's boundary wording.
- Cintamani 1.41 commentary (p.34) lists removal of adverse yoga
  indication including Krakaca under favorable Moon; refers to Gocara.
  Cintamani 1.6 and Mala 2.6 establish the matching Krakaca predicate.
  Mala 2.44 commentary explicitly cites 1.41 (Deccan 1892 p.39/PDF70).
  This authorizes a separately selected cited opinion on Krakaca
  only, not replacing Mala's strong-Moon/full performer Gocara opinion.
  Digital passages are provisional; the checked Mala citation retains
  printed_passage_checked. Comparative implementation is
  source_based_reconstruction.

### Options and resulting judgment

Use the existing cintamaniMoonModifiers geometry request and select
compound_friendship_policy =
cintamani_natural_jataka_parijata_241_46_d1_moon_to_lord;
jupiter_aspect_policy =
cintamani_673_jupiter_nonzero_sign (or cintamani_673_jupiter_full_sign);
conditional_nature_policies.moon =
kalakalamrta_6_ujjvala_ashtami_midpoint.
Use existing computed Mercury nature option when needed.
Computed modifiers and competing attested values reject rather than
silently overwrite. Legacy attested and older computed paths remain.

The named opt-in judgment krakaca_cintamani_141_relief_view
uses context cintamani_cited_relief_view: selected and the existing
krakacha_tithi_match / cintamani_141_cited_moon_condition fields.
Absent target, specifically relieved, not relieved under this
opinion, and unresolved are distinct outcomes. Only relief supplies
favorable_indication_under_cited_moon_exception as traditional Phala.
The raw predicate, unrelated restrictions, competing opinions and
original citation-only judgment remain unchanged. No comprehensive
activity suitability or empirical forecast asserted.

### Verification

All 29 registered suites passed on the pinned candidate in the
isolated CommonJS/SVM harness (140 repository files verified against
Git blob identities). 217,016 assertions = 212,300 + 4,716.
Expanded geometry 15,331 = 10,615 + 4,048 compound friendship +
436 Jupiter aspects + 197 midpoint boundaries + 35 cited relief.
Gocara 20,852, Nirnaya 27,896, activity knowledge 998,
architecture 640 unchanged. Completion audit false. Six-work
241 executable, 282 registered; reference Cintamani 17 registered;
23 named judgments, 153 activity-role fields, 46 plans, 29 suites.
No new SVM instructions. Native Node, CI, full printed collation
and empirical validation remain distinct outstanding gates.
