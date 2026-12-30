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
