# Mārtaṇḍa Marriage 34–35: four-of-six Lagna qualification

Prior verified baseline 36d1ada81e19159999e9a9fe01a30e4d77a45e5a: 251,981 assertions, 30 suites,
248 executable / 289 registered fields, 26 named judgments,
159 activity-role fields, 46 plans.

## Selected printed evidence

Uploaded martanda-1897-marathi-commentary.pdf:
Marriage 34–35, printed pp.66–67/PDF72–73; D9 construction
in Marriage 31, printed p.63/PDF69. Selected pages visually
reviewed. Digital root corroboration:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-4

The phrase nabdhyunavarga tanuh specifies not fewer than
four favorable divisions of the ascendant. The preceding
clause identifies benefic-born divisions; a separate opinion
of other authorities names friendship. Do not import a
numerical universal Graha Bala score from this electional
qualification. The verse does not authorize using the
four-of-six result as the sufficient strength of Lagna lord,
Sun, Moon, Mercury, Venus or Jupiter in unrelated exceptions.

Source evidence printed_passage_checked (selected passages).
Operational tier source_based_reconstruction. The alternative
friendship reference/direction is not unambiguously specified
in this passage; explicitly select a declared direction
relative to the Lagna sign lord. Own is treated separately
from friend under that reconstruction. The primary benefic
opinion is independent of this alternative. No automatic OR
or merging of the two opinions.

## Existing six SVM divisions reused

All six geometric constructions agree with the current
sky.kha projections. No new SVM opcode or astronomical
provider. D1 sign index 0..11; D2 first/second halves Sun/Moon
in odd signs and Moon/Sun in even; D3 first/fifth/ninth
from sign; D9 ordinary Navamsa; D12 from sign in 2.5-degree
segments. For D30 use unequal Trimshamsa segments:
odd signs, Mars 5, Saturn 5, Jupiter 8, Mercury 7, Venus 5
degrees; even signs, Venus 5, Mercury 7, Jupiter 8, Saturn 5,
Mars 5. The existing SVM D30 sign representatives correspond
to the owning planet. The conventional sign-to-lord table
is used for all six projected signs.

runtime/sky.cjs now exposes the shared projectVargas point
projection; it uses the same mode-3 sky SVM routine as ordinary
charts. runtime/varga-cells.cjs supplies the exact union
of D1/D2/D3/D9/D12/D30 boundaries (228 joint half-open cells
over a full turn). The closed Lagna angular-error interval
is intersected with that partition. Evaluate the left
endpoint plus every cell start within the interval, including
an exact right endpoint on a boundary; a full-turn error
interval admits all joint cells. Each representative is
projected by the existing SVM program. The divisions are not
treated as independent Cartesian geometry choices. The
existing diagnostic mechanism records these extra projection
calls. There is no second astronomical snapshot.

## Qualification

One new field marriage_lagna_shadvarga_restriction.
For each admitted vector of six varga lords, count the favorable
divisions. Primary opinion: the witness-local nature calculation
from Nakshatra 2.3 and its commentary (see
MUHURTA_MARTANDA_GRAHA.md), including the two unresolved Ashtami
cells and same-sign Mercury association. Alternative opinion:
the Marriage 4–5 directional natural friendship table, with
explicitly declared Lagna-lord-to-varga-lord or reversed
reference. Only natural friend counts in this selected alternate;
own, neutral and enemy do not automatically qualify.

A repeated lord shares one classification within a vector.
Unknown nature of a lord occurring three times adds either
zero or three favorable divisions, not three independent
uncertain flags. Distinct uncertain lord classifications are
conservatively combined; conditional Moon/Mercury correlation
can leave extra possible counts. Not a claim that every admitted
combination is jointly physically realizable.

The raw restriction is true if all admitted counts are <4,
false if all >=4, otherwise unavailable for material missing or
textual nature evidence or underdetermined for admitted angular
alternatives. A definite qualification is retained despite
nondecisive unknowns. The result exposes possible_favorable_counts,
min/max, qualification_match (inverse of the raw restriction),
and branches with signs, lords, grouped classifications and
possible counts. No probability or additive strength estimate.

Explicit policy:

```js
martandaShadvarga: {
 policy:'martanda_34_35_lagna_shadvarga',
 qualification:'benefic_lords',
 source:'explicit selected Martanda 1897 interpretation'
}
```

Alternative qualification:'natural_friend_lords' requires
friendship_direction:'lagna_lord_to_varga_lord' or
'varga_lord_to_lagna_lord'. This direction must not be
implicitly selected. Source strings are caller declarations.
The policy supplies no new astronomical inputs or numerical
strength attestation. Semantic input identity includes actual
Lagna/error and the selected opinion plus relevant nature inputs;
source provenance is recorded separately.

The field is opt-in in ordinary selection and a restriction
role in the existing marriage activity plan. No policy supplied
returns unavailable; no automatic cancellation. Activity
resolution_summary retains the selected restriction without
clearing any other defect. No new named judgment or Phala is
invented beyond the source qualification. Full activity suitability
and empirical prediction remain not evaluated/not established.

## Verification

Tested 6577dd366190c1a9732e7b0971263b53dced3e78. Complete isolated reconstructed JavaScript/SVM
regression: all 30 suites passed, 147 Git-blob-verified files,
zero failures. Actual retrieved runtime, compiler and interpreter;
simulated filesystem/assert/crypto. Native Node/production CI
not exercised.

Moon Parihara suite 31,200 -> 34,675 (+3,475):
- Six-varga projection and boundaries: 1,378
- Qualification counts and directed opinions: 2,061
- Uncertainty and guards: 24
- Shared-snapshot facade and identity: 12

An independent exact 1/6-degree grid confirmed all 228 joint
cell boundaries; each cell's start, midpoint and just-before-end
were compared with independent source formulas. Count 3 fails,
4 passes; repeated-lord and phase-boundary uncertainty covered.
Activity knowledge 2,139 -> 2,143 (+4); architecture 665 -> 670
(+5). All other 27 suite counts unchanged.
251,981 + 3,475 + 4 + 5 = 255,465 verified assertions.

Six-work 249 executable / 290 registered (10 metadata,31 pending);
Mārtaṇḍa 110 executable, 13 named judgments; total 26 judgments,
160 activity-role fields, 46 plans; Cintamani 17 reference fields.
No new suite or opcode. Completion audit false.

Remaining: complete source-authorized sufficient cancelling-agent
and Lagna-lord strength, exact alternative friendship convention,
Aṣṭamī ownership, remaining named defects, complete source
extraction and collation, native Node, production CI and empirical
validation. SS parked.
