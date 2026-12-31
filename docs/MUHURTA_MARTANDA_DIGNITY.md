# Mārtaṇḍa: individual planetary dignity and the Jupiter exception

Previous verified baseline a53c2d189c6d22fab7d90f05af2a37fb54834d12: 255,465 assertions, 30 suites,
249 executable / 290 registered fields, 26 judgments, 160 roles, 46 plans.

## Source

Uploaded martanda-1897-marathi-commentary.pdf, Saṃskāra 15,
printed p.27 / PDF33; Marriage 4–5, pp.33–34 / PDF39–40.
Selected printed pages were visually inspected. Digital root:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-3

Saṃskāra 15 identifies adverse Jupiter in 12, 4, 8 counted from
the birth Moon sign. It expressly permits own sign or exaltation
even there, and explicitly extends the rule to the girl's birth
sign. The commentary identifies Sagittarius and Pisces as own
signs and Cancer as Jupiter's exaltation, and quotes the classical
seven-planet exaltation signs from Bṛhajjātaka. The reference
is natal Moon, not the current ascendant. This exception is
separate from worship alternatives, reverse Vedha, and the
other marriage placement restrictions.

Selected passage evidence printed_passage_checked; operational
tier source_based_reconstruction. Equal 30-degree sidereal sign
membership is used; no peak-exaltation degree or quantitative
Ucca Bala score is implemented. Debilitation as opposite sign
is the declared conventional projection. Natural relationship
to the sign lord uses the independently extracted Mārtaṇḍa
Marriage 4–5 directional table. No total strength is inferred.

## Fields

graha_own_or_exalted_sign: explicitly selected classical body.
Each admitted sign records own, exalted, debilitated, sign lord,
directional natural relationship and own_or_exalted. Mercury
in Virgo can be both own and exalted, not two separate scores.
No node dignity is invented. The Boolean status refers to
own-or-exalted membership, not certainty of every subcategory.

marriage_jupiter_natal_adverse_restriction: current Jupiter
in natal-relative sign 4, 8 or 12 under explicitly selected
bride natal reference. This is a listed adverse subset, not
a complete Gocara evaluation.

marriage_jupiter_natal_dignity_relief: same admitted Jupiter
sign must satisfy the target and own/exalted membership.
Evaluate the conjunction per branch rather than combining
independent marginal sets. Missing natal reference or position
is unavailable; differing admitted outcomes under angular
uncertainty are underdetermined. A false predicate does not
establish universal suitability.

## API

```js
martandaDignity: {
 policy:'martanda_3_15_own_exalted_sign',
 body:'jupiter',
 source:'explicit selected Martanda source interpretation'
}
```

For marriage-specific evaluation:

```js
janmaRashi: {
 index:0,frame:'conventional_equal_sidereal',
 convention:'equal_sidereal_12_v1',
 source:'independently established bride birth Moon sign'
},
martandaJupiterMarriage:{
 policy:'martanda_3_15_bride_birth_moon',
 source:'explicit bride natal reference'
}
```

The natal reference must actually belong to the bride under
the selected historical scope; the policy is a caller
declaration, not independently authenticated personal data.
The named judgment marriage_jupiter_natal_dignity_parihara
is selectable explicitly or through activity judgmentInputs
{marriage_jupiter_dignity_view:'selected'}. It resolves only
marriage_jupiter_natal_adverse_restriction and preserves
other target restrictions. The positive traditional indication
jupiter_favorable_by_own_or_exalted_sign is scoped to
Saṃskāra 15. It is not an empirical forecast or complete
marriage suitability verdict. The generic dignity field is
opt-in, not an additional activity restriction. The two
marriage fields are opt-in and registered as restriction and
waiver candidate respectively.

## Verification

Tested candidate fc58177be6e43adbb61128b86f6924025706950e. All 30 registered suites and the
completion audit executed in the isolated reconstructed
JavaScript/CommonJS/SVM harness, with 148 Git-blob-verified
repository files. Actual retrieved runtime/compiler/interpreter;
simulated filesystem/assert/crypto, not native Node or CI.
All suites passed, zero failures.

Moon Parihara suite 34,675 -> 36,240 (+1,565):
- Seven bodies × twelve signs: 672 assertions.
- All 144 bride natal / Jupiter sign pairs: 864 assertions.
- Angular uncertainty and input guards: 16.
- Activity, facade, identities: 13.

Activity knowledge 2,143 -> 2,151 (+8);
architecture 670 -> 680 (+10).
255,465 + 1,565 + 8 + 10 = 257,048 verified assertions.
Other 27 suites unchanged. Three new executable fields,
one named judgment, two activity roles. Six-work 252 executable /
293 registered (10 metadata, 31 pending); Mārtaṇḍa 113 executable,
14 named judgments. Total 27 judgments, 162 activity roles,
46 plans. Cintamani 17 reference fields. No new suite or SVM opcode.
Completion audit false.

## Remaining strength work

No numerical sufficient-strength threshold was recovered for
marriage 25–26. Own/exalted membership does not automatically
replace strong or very strong in those clauses. Concrete
next leads: Saṃskāra 17 own/exalted varga qualification for
the thread rite; Marriage 33 Jāmitra exceptions involving
dignity/aspects; Travel 10 own/exalted/friend-sign placement
of ordinarily adverse planets. Preserve each activity scope.
The full cancelling-agent and Lagna-lord strength definition,
worship and Vedha alternatives, remaining source extraction,
full printed collation, native Node, production CI and
empirical predictive validation remain outstanding. SS parked.
