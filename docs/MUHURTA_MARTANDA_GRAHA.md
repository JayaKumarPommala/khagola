# Mārtaṇḍa witness-local Graha nature, friendship and aspects

Prior verified baseline a3809690024f05838288b5b5b571d7073c18e333: 243,891 assertions, 30 suites,
248 executable / 289 registered six-work fields, 26 judgments,
159 activity-role fields, 46 plans. This pass improves existing
fields, without increasing any field, judgment, activity or suite
inventory or adding SVM opcodes.

## Selected printed passages

Uploaded martanda-1897-marathi-commentary.pdf:
- Nakshatra 2.3 and commentary, printed p.7 / PDF13.
- Marriage 4–5, printed pp.33–34 / PDF39–40, root and commentary,
  including the printed seven-planet friendship table.
- Marriage 34, printed p.66 / PDF72, root and commentary, with
  the explicit sign-aspect fractions and special full aspects.

Digital root corroboration:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-2
https://vedicpupil.in/hi/library/books/muhurta-martanda/chapter-4

Source evidence: printed_passage_checked (selected passages).
Operational interpretation: source_based_reconstruction. No full
edition collation. Neither another provider's nature classification
nor its friendship/aspect profile is imported. The witness-local
module runtime/muhurta-modules/martanda-graha.cjs reuses the common
sign/phase operators and muhurta-relation-math.cjs aspect operator.

## Nature

Nakshatra 2.3 expressly includes the diminished Moon, Sun, Saturn,
Mars, Rahu and Ketu in the papa group, and Mercury when associated
with them. Jupiter and Venus belong to the remaining saumya group.
The commentary defines the diminished period from the dark eighth
towards the bright eighth. It is not a simple waxing/waning rule.
Use zero-based monthly tithi indices:

- 0..6 and 23..29: diminished, papa.
- 8..21: full-period, saumya.
- 7 and 22: both possible, unavailable when relevant because
  precise ownership of the Ashtami cells is unresolved.

This interior-only reconstruction explicitly retains both whole
boundary tithis, rather than selecting an exact instant without
authorization. Admitted angular uncertainty under established
conventions remains underdetermined. Missing required phase
remains unavailable. Fixed nature need not depend on longitude.

Mercury's association is reconstructed as same equal sidereal
sign, not a physical conjunction orb. It uses all FIVE fixed
papa bodies plus the Moon if diminished. Both nodes are directly
included in this witness's list: this differs from the earlier
selected Varaha four-subject Mercury policy in Cintamani 1.32.
A definite adverse association establishes papa despite missing
other inputs. A known complete lack of such associations
establishes saumya. Material missing body positions or unresolved
lunar nature retain unavailable; pure admitted sign uncertainty
retains underdetermined. Node positions are not invented.
The admitted marginal sign/nature sets are conservative and can
leave extra unresolved combinations.

## Directional natural friendship

Marriage 4–5 and the printed table, order Sun, Moon, Mars,
Mercury, Jupiter, Venus, Saturn. F friend, E enemy, N neutral,
O own (diagonal convenience label).

    Sun      O F F N F E E
    Moon     F O N F N N N
    Mars     F F O E F N N
    Mercury  F E N O N F N
    Jupiter  F F F E O E N
    Venus    E E N F N O F
    Saturn   E E E F N F O

This is independently recorded from the Mārtaṇḍa witness.
The matrix agrees with the earlier Cintamani natural table but
is not a shared textual judgment. The directional Moon-Mercury
asymmetry is retained. No compound or node friendship inferred.

## Planetary aspect

Marriage 34 commentary p.66 explicitly counts signs forward from
the aspecting planet's sign, giving ordinary fractional aspects:

| Relative sign (inclusive) | Ordinary fraction |
|---|---|
| 3,10 | 1/4 |
| 5,9 | 1/2 |
| 4,8 | 3/4 |
| 7 | 1 |
| 1,2,6,11,12 | 0 in this selected sign projection |

Special full aspects: Saturn 3/10; Jupiter 5/9; Mars 4/8.
All seven classical grahas have full seventh aspect. The ordinary
fraction is replaced by full for the applicable special aspect.
This is a sign-based reconstruction, not a physical degree orb
or full Drk Bala. No special aspect fractions for nodes inferred.

Verse 23's qualifying friendly benefic aspect and verse 25's
Jupiter aspect do not uniquely establish the minimum fraction.
Select either martanda_4_34_nonzero_sign_aspect (any positive
fraction) or martanda_4_34_full_sign_aspect (fraction 1).
Neither is a silently selected default. Friendship in Visha
also requires an explicit choice of Moon-to-aspector or
aspector-to-Moon natural direction. The selected computation
evaluates all six OTHER classical planets, each requiring both
saumya nature and friend relation in that direction, plus the
chosen aspect condition. A definite matching agent establishes
the OR; missing relevant evidence cannot prove no agent.
Nodes are nature inputs for Mercury, not direct classical
aspector/friendship candidates in this implementation.

## Integration

Existing martandaVishaRelief evidence record accepts an optional
graha_policy. Example fragment; use the existing matching day,
axis, frame, policy and independent remaining inputs:

```js
graha_policy: {
  nature:'martanda_2_3_interior_ashtami_same_sign',
  aspect:'martanda_4_34_nonzero_sign_aspect',
  friendship_direction:'moon_to_aspector',
  source:'explicitly selected Martanda printed passage reconstruction'
}
```

Nature policy alone computes sign-lord nature while preserving
the independently attested friendly aspect input. With the
aspect choice, both branches are computed. Do not include
lord_nature with computed nature, or moon_aspect with computed
aspect. Conflicting representations reject; incompatible policy
or missing direction is unavailable. Legacy attestation mode
is unchanged. Explicit selection is required, not automatic
borrowing. The Visha result's graha_trace exposes admitted
positions, papa classifications, Mercury branches and policy.
The existing condition_trace shows each aspecting candidate's
relation, nature, fraction set and condition. Identity inputs
retain the selected conventions and admitted signs, phase and
nature; sources remain separately recorded. No claim that every
marginal combination is jointly realizable.

The same witness's computed Jupiter aspect is available in the
existing associated-Moon exception: in martandaAssociatedMoonRelief
select aspect_policy:'martanda_4_34_full_sign_aspect' (or
the nonzero choice), matching body:'jupiter', target:'moon',
time/frame/axis, policy and nonblank source. Omit the manual
value/status when selecting computed aspect. Existing actual
kendra and own D9 requirements remain unchanged.

No new registered fields: both improvements are internal to
the existing marriage_visha_specific_relief and
marriage_moon_association_specific_relief. Other Visha alternatives
and the existing named target judgments are unchanged.
Quantitative sufficient strength of Lagna lord and other
cancelling planets, marriage permitted-house evidence, and
comprehensive Bala/Phala remain outstanding. The inspected
Marriage 34–35 six-varga qualification is a concrete next source
lead, not yet a computed strength threshold for the other clauses.

## Verification

Tested candidate d572d36e30234be7d6a089b147a453991acc9c23. All 30 suites passed, 145 repository
files verified against the pinned Git tree, zero failures.
Existing tests/muhurta-moon-parihara.cjs expanded:
23,110 -> 31,200 (+8,090):
- Martanda planetary nature: 4,951
- Directional friendship and all seven classical planet sign
  aspect combinations: 3,079
- Computed Visha path: 38
- Reused Jupiter aspect in associated-Moon chain: 17
- Shared-snapshot facade: 5

All other 29 suite counts unchanged. Actual verified total:
243,891 + 8,090 = 251,981. Completion audit false.
Isolated reconstructed JavaScript/CommonJS/SVM harness,
actual runtime, compiler and interpreter, simulated filesystem,
assert and crypto, not native Node or production CI. No
empirical predictive validation. Selected printed pages were
inspected, but full printed collation remains incomplete.
SS parked.
