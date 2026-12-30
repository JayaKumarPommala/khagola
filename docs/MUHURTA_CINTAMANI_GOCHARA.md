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
