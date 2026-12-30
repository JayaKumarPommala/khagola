# Mārtaṇḍa Moon-specific Parihāra and selected benefic-eighth indication

## Status and scope

Baseline 04e28f0: 235 executable, 10 metadata, 31 pending,
276 registered mathematical fields; 18 named judgments,
46 activity plans and 148 role fields. This adds five
executable fields and three named judgments (240 executable,
281 registered, 21 named judgments, 46 plans, 153 role fields).
Mārtaṇḍa becomes 103 executable and ten named judgments.
No new astronomical model, SVM opcode, overall strength
score, new activity plan or cross-witness import.

## Source

Uploaded 1897 Sanskrit/Marathi Mārtaṇḍavallabhā edition,
marriage v.24 printed p.55 / PDF61, v.25 latter half and
commentary printed p.56 / PDF62. Direct visual inspection.
Moon in sixth and twelfth and saumya grahas in eighth
are among the listed adverse placements. The commentator
explicitly distinguishes the bright-fortnight sixth/twelfth
Moon exception: favorable varga, favorable aspect, and
very strong Jupiter or Venus at the selected Lagna.
The gloss of svaujas explains excellent strength; the
Marathi explanation corroborates the strong Jupiter/Venus,
bright Moon and good varga/aspect combination. Do not
interpret Jupiter/Venus alone or bright Moon alone as
sufficient relief. The separate latter clause for an
associated Moon and Jupiter's aspect with specified
kendra/own-amsha qualifications is not implemented here.

Actual bhava effect convention remains the reconstruction
of vv.26–27, printed pp.57–58 / PDF63–64, with strictly
increasing zodiacal longitude and 0 < (L-M) mod 360 < 180.
Nonzero bhava effect is required. Zero at a sandhi does
not activate the target. Older whole-sign fields are not
equivalent or overridden. Printed numbering is retained
rather than assumed identical to digital chapter numbering.

## New fields and named judgments

| Raw field | Scope |
|---|---|
| marriage_moon_sixth_bhava_restriction | actual Moon bhava 6, nonzero fraction |
| marriage_moon_sixth_specific_relief | same target and the v.25 condition below |
| marriage_moon_twelfth_bhava_restriction | actual Moon bhava 12, nonzero fraction |
| marriage_moon_twelfth_specific_relief | same target and the v.25 condition below |
| marriage_selected_benefic_eighth_bhava_restriction | explicitly selected non-Mars classical body with attested saumya nature in actual bhava 8, nonzero fraction |

All five fields are source_based_reconstruction with checked
printed evidence; all are opt-in in ordinary field selection
and dependencies of the requested marriage activity plan.
New named judgments marriage_moon_sixth_parihara,
marriage_moon_twelfth_parihara and
marriage_selected_benefic_eighth_indication have
printed_passage_checked evidence.

For h=6 or 12, D_h=(Moon bhava=h AND fraction>0).
The selected relief condition is
D_h AND bright_paksha AND favorable_varga AND favorable_aspect
AND ((Jupiter actual bhava 1 AND fraction>0 AND sufficient strength)
OR (Venus actual bhava 1 AND fraction>0 AND sufficient strength)).
Existing monthly tithi uncertainty supplies bright/dark
admitted sets. No direct phase-derived total lunar Bala.

Exact geometry and all consumed planetary positions are
computed from the existing snapshot and supplied MC, not
recomputed by a separate engine. A strong planet elsewhere
does not satisfy the agent location. A determinate true OR
branch can establish the agent criterion despite missing
other branch; known false dominates AND. Otherwise missing
facts are unavailable or admitted geometric/phase uncertainty
underdetermined. No missing fact silently becomes false.
The attestation input is explicitly source-scoped and bound
to snapshot time/axis/frame. Each fact identifies its body,
determined state and nonblank source. Values 'strong' mean
sufficiently strong under this particular source clause, not
a generic computed strength class. Source evidence is caller
declared, not independently authenticated by the engine.

```js
martandaMoonRelief: {
 policy:'martanda_25_moon_relief',
 frame:'conventional_equal_sidereal',axis:'model_day',day:'...',
 moon_varga:{body:'moon',status:'determined',value:'favorable',source:'...'},
 moon_aspect:{body:'moon',status:'determined',value:'favorable',source:'...'},
 jupiter_bala:{body:'jupiter',status:'determined',value:'strong',source:'...'},
 venus_bala:{body:'venus',status:'determined',value:'not_strong',source:'...'}
}
```

Varga/aspect negative states are not_favorable; strength
negative state is not_strong. No other tradition's facts
silently substituted. This remains a partially computed
conditional chain, NOT a complete Candra/Graha Bala formula.
Identity keys include normalized semantic facts and admitted
phase; snapshot provenance includes separate consumed source
strings. Unresolved relief has no complete comparison identity.
The raw results retain condition_trace and unchanged target.

Named Moon judgments use the existing target_resolution.
Target absent => target_absent; established specific relief
=> relieved_by_listed_exception, with traditional favorable
Moon indication under that exception; otherwise determined
false => not_relieved_by_listed_exception, textual sorrow
indication under the selected rule only. Unresolved condition
=> null disposition, no asserted phala. These do not forecast
actual marital outcomes. Existing Venus and Mars target
resolutions are unchanged. Activity selects both Moon
judgments along with the existing Venus/Mars judgments via
marriage_25_view:'selected'. No implicit broad cancellation.

## Benefic eighth, scoped selected subject

Verse 24 commentary identifies shubha as saumya grahas.
Rather than borrow Mālā's nature table or assume all benefic
bodies are present/absent, require explicit selected classical
body (one of Sun, Moon, Mercury, Jupiter, Venus, Saturn; Mars
has its own independent target). Nature is attested under this
specific source convention.

```js
martandaBeneficNature: {
 policy:'martanda_24_selected_saumya',
 body:'mercury',frame:'conventional_equal_sidereal',axis:'model_day',
 day:'...',status:'determined',value:'saumya',source:'...'
}
```
Accept saumya/anya only. Actual eighth bhava and nonzero
fraction are computed. Outside eighth/at junction the selected
body's restriction is absent; within eighth, unavailable nature
leaves it unresolved. Output identifies the selected body.
marriage_selected_benefic_eighth_indication returns a raw
traditional placement indication, not an effective cancellation
or assessment of all benefics. Select by name or
marriage_benefic_eighth_view:'selected' in activity judgmentInputs.
Complete source-specific benefic classification/group occupancy
and effective exception relationships still require extraction.

## Further Cintāmaṇi lead from Mālā 2.44

The exact cited root is located in digital Cintāmaṇi 1.41
(1919 Satik record, https://jainqq.org/explore/034207/38).
The commentary explains the Moon's favorable state with
the performer's Gocara. A separate digitized commentary
(https://jainqq.org/booktext/Muhurt_Chintamani/002342)
explicitly refers the meaning of samīcīnatva to the Gocara
chapter. Its Gocara 1–7 gives natal-relative placements,
Vedha and additional conditions modifying the Moon's
indication. These are digital transcription evidence, not
freshly printed-collated witnesses. They provide an
authorized research path, not a complete operational
definition or license for silent cross-tradition reuse.
No numerical combustion threshold established in this pass.
Mālā strong-Moon and performer-Gocara facts remain
caller-attested; no change to that judgment.

## Verification

Candidate 01ee507c3b4212f782d76b029538aa941d141eb8.
Complete new tests/muhurta-moon-parihara.cjs passed 5,093
assertions: Moon geometry 3,232; exhaustive three-state
logical conditions 729; evidence guards 28; selected
benefic 1,083; integration/identities 21. Complete previous
tests/muhurta-parihara.cjs also reran successfully, 3,605
assertions, including updated selected-opinion inventory
expectations. This is a targeted run using actual retrieved
runtime/compiler/SVM/Lagadha code in isolated JavaScript
CommonJS with simulated FS/crypto (SHA-256 abc verified).
No unrelated lazy modules executed. The source strings
change snapshot provenance identity without changing the
semantic input identity for otherwise equal facts.
Full corpus retrieval exceeded tool-call limits; no fresh
full-suite aggregate claimed. Native git checkout still
fails DNS; no native cold-load, production CI or empirical
predictive accuracy established. The last full aggregate
171,363 remains the controlling fully verified figure.
The previous expected aggregate 175,700, plus 5,093 new
assertions, 15 expected dynamic manifest checks and 20
expected dynamic activity checks gives provisional expected
180,828 across 27 registered suites, subject to the full
rerun and any other dynamic checks. Prior rerun assertions
are not double-counted as new assertions.

    make muhurta-moon-parihara-test
    make muhurta-parihara-test
    make classical-completion
    make muhurta-completion-check

Completion gate false. Full Bala, quantitative combustion,
Moon association clause, complete benefic classification,
other marriage-wide relationships, full Phala, complete
text extraction and missing sources remain outstanding.
SS remains parked.

## Associated Moon exception: Marriage 25 latter clause

Prior verified baseline 05142aa: 242 executable / 283 registered,
23 named judgments, 153 activity-role fields, 46 plans, 30 suites,
225,830 passing harness assertions.

Fresh source review: uploaded martanda-1897-marathi-commentary.pdf,
printed p.56/PDF62, with printed pp.57–58/PDF63–64 geometry.
The final clause of marriage v.25 is corroborated by the
digital chapter 4 root text at
https://vedicpupil.in/hi/library/books/muhurta-martanda/chapter-4 .
The p.56 Sanskrit commentary explains sagraha as the Moon
accompanied by a graha or grahas apart from Mercury and Jupiter.
It refers to the earlier prohibition (digital v.13). The latter
clause makes the associated Moon favorable if aspected by Jupiter
in a kendra and its own amsha. The Marathi explanation explicitly
reads own navamsha. The print p.56 evidence is checked; the earlier
v.13 root was digitally corroborated, not freshly collated against
its own printed page in this follow-up. No full edition collation.

The two new fields are:

- marriage_moon_association_restriction
- marriage_moon_association_specific_relief

Both are source_based_reconstruction with checked printed v.25
commentary evidence. The new named judgment
marriage_moon_association_parihara cites printed_passage_checked
evidence. The raw target uses declared equal-sidereal same-sign
association, not a conjunction orb or actual bhava membership.
The six eligible associates in the selected nine-graha scope:
Sun, Mars, Venus, Saturn, Rahu, Ketu. The Moon is the subject,
Mercury and Jupiter excluded. Inclusion of the two nodes in this
projection is a declared scope, not a separately enumerated list
from the clause. No planetary nature classification is required
for this specific association restriction. A known associate can
establish the target despite missing irrelevant bodies; missing
possible associates cannot establish absence. Evaluate each
admitted Moon sign and its contacts, retaining unavailable or
underdetermined if the union cannot decide.

The relief predicate requires an active association AND Jupiter
in actual bhava 1,4,7,10 with nonzero effect AND Jupiter's D9
sign Dhanu or Mina (Aries-first indices 8,11) AND the qualifying
Jupiter-to-Moon aspect. The actual-bhava convention and exact
cardinal ordering remain those of marriage vv.26–27. D9 uses
existing exact angular sectors with width 10/3 degrees, global
cell modulo 12. No required bright paksha, Moon favorable varga,
Venus strength or other sixth/twelfth condition is carried over
to this distinct exception. The verse-25 associated-Moon relief
is not a new total-Graha-Bala formula.

Aspect is not computed from another tradition. Use a separately
attested subject/target fact under the explicit policy:

```js
martandaAssociatedMoonRelief: {
 policy:'martanda_25_associated_moon_jupiter',
 frame:'conventional_equal_sidereal',axis:'model_day',day:'...',
 body:'jupiter',target:'moon',status:'determined',
 value:'aspects',source:'independent qualifying aspect evidence'
}
```

Accept aspects/does_not_aspect, with matching exact time/axis/frame,
body and target and required nonblank source. This binds caller
evidence to the snapshot; it does not authenticate its underlying
calculation. Existing martandaBhava supplies geometry for relief.
No geometry is required for the raw sign association field.
An absent target makes relief false; a known false necessary
condition decides false even if another is unavailable. Material
missing evidence remains unavailable; material admitted-position
or geometry uncertainty remains underdetermined, with no
nominal substitution. Nonzero angular error in exact-bhava
geometry uses the existing conservative guard. The trace records
association branches, Jupiter kendra, D9 admitted signs and aspect
evidence. Input identity and separate provenance retained.

The named judgment is explicitly selected by name, or activity
judgmentInputs:{marriage_associated_moon_view:'selected'}.
Both fields remain opt-in under ordinary field selection; the
marriage activity plan registers the raw restriction and the
relief candidate. The target is marriage_moon_association_restriction
ONLY. Four outcomes: absent, relieved, nonrelieved under this
particular opinion, unresolved. Determined relief carries
favorable_associated_moon_under_jupiter_exception; determined
nonrelief of an active target carries adverse_associated_moon_indication.
These are scoped textual indications, not actual marital forecasts.
No override of Moon sixth/twelfth, legacy whole-sign conditions or
other unrelated restrictions. resolution_summary records the specific
target and source evidence separately. No overall suitability.

Verification: runtime/test candidate 7a0708112f6238528db68f0153f129e065a30179. All 30 suites and
completion audit passed in the isolated reconstructed CommonJS/SVM
harness, actual retrieved runtime/compiler/SVM with simulated
filesystem/assert/crypto, 143 Git blobs verified, zero mismatches.
Existing Moon Parihara suite 5,093 -> 19,415 (+14,322), comprising:
2,604 association contact checks; 11,664 geometry/D9 checks;
33 guards; 9 activity integration; 12 facade/identity checks.
All 108 D9 cells × 12 actual bhavas tested. Activity knowledge
2,115 -> 2,123 (+8); architecture 645 -> 651 (+6).
All other suite totals unchanged. Total 225,830 + 14,322 + 8 + 6
= 240,166, zero failures. No new suite or SVM opcode.
Six-work 244 executable / 285 registered (10 metadata,31 pending);
Mārtaṇḍa 105 executable, 11 judgments; total 24 named judgments,
155 activity-role fields, 46 plans. Cintamani 17 reference fields.
Strict completion false. Complete qualifying Jupiter aspect
convention, full strength and other Parihara/Phala and source
extraction remain outstanding. Native Node, production CI and
empirical predictive validation not performed. SS parked.

## Follow-up: associated-Moon Jupiter aspect

Optional computed Mārtaṇḍa 34 sign-aspect policies (full or nonzero) are now supported under the existing associated-Moon input contract. See MUHURTA_MARTANDA_GRAHA.md. The prior independent attestation path is unchanged; the exact qualifying fraction in v.25 remains a declared convention.
