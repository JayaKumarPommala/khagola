# Muhurta candidate closure review

## Baseline and scope

The 141-executable / 91,557-assertion baseline was followed by commit
726f7cf: Dīpaka +13, Mārtaṇḍa +8, Mālā +12, all opt-in. That pass added
8,926 corpus-continuation assertions and 66 architecture/manifest
assertions, giving 174 executable and 100,549 passing assertions in
19 selected suites. See MUHURTA_CORPUS_CONTINUATION.md for individual fields.

The subsequent candidate e0c83a7 added 13 Mārtaṇḍa and one Kalpadruma
field. Its provenance and boundary fixtures were reviewed in commit
144e5ca86881fb08a3e7943142d572a7d9ce8277, which passed all 20 selected
suites in the isolated JS/SVM harness. All 14 fields are opt-in. No new
SVM instructions, astronomical model, automatic cancellation, contract
versioning or intermodule pipeline. Computational promotion is not
authentication of the printed editions.

| Stage | Executable | Metadata | Pending | Registered |
|---|---:|---:|---:|---:|
| 0ae7b69 baseline | 141 | 10 | 31 | 182 |
| 726f7cf baseline | 174 | 10 | 31 | 215 |
| reviewed candidate | 188 | 10 | 31 | 229 |

Six families and nine runtime witness profiles at each stage.
Mālā alternate DLI records remain distinct source evidence, not additional
runtime witnesses. Comparative reference profiles are excluded from counts.

## Mārtaṇḍa: independent source and convention records

Digital root and accompanying translation, not printed collation:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-10
https://vedicpupil.in/library/books/muhurta-martanda/chapter-11
https://vedicpupil.in/library/books/muhurta-martanda/chapter-4

### Regional vedha (10.2–3)

gochara_sun_vedha_raw and gochara_moon_vedha_raw evaluate MUTUAL
pairs of one-based twelve-sign positions. No 27/28-star input and no
Abhijit projection. The Sun pairs are (6,12),(10,4),(5,11),(3,9).
Moon pairs (3,9),(1,5),(10,4),(8,11),(2,7),(6,12).
Each pair records digital verse 10.2 and provisional source tier.
The verse 10.3 regional clause and exemptions are recorded separately.

Inputs: janmaRashi (independently supplied natal Moon sign, compatible
frame, explicit index convention, source) and
martandaVedha:{reference:'both_from_natal'|'blocker_from_target',
scope:'seven_classical_bodies',source:'...'}.
In both_from_natal, target and blocker relative positions count from
natal sign. In blocker_from_target, target counts from natal sign and
blocker counts from current target sign (Himalaya–Vindhya convention
as read in 10.3). No mapping from modern location to region. Sun/Saturn
and Moon/Mercury reciprocal exemptions respected. Seven classical
bodies scope is a declared computational subset, not a textual claim
excluding nodes. Missing eligible blockers prevent a negative
determination where their positions could alter the result; a known
blocker can still prove a positive. Conservative marginal sign sets
used when longitudes uncertain. Raw false means no listed pair in
the selected scope, not a full transit judgment. No automatic
reversal of a favorable transit or prediction of actual outcomes.
Other planetary pairs and full interpretations pending.

### Solar ingress (11.1)

Three fields: sankranti_window_side, sankranti_preferred_part,
sankranti_single_side_window. The sign is the sign entered at the
supplied event, not necessarily current Sun sign. Relative interval
orientation (before/after/both) is textual, not compass direction.
Dual signs and Capricorn after; fixed signs and Cancer before;
Aries/Libra both. Night label for Aries, Taurus, Cancer, Capricorn,
Pisces. Other signs day. Labels do not assert an actual day/night event.

Require martandaIngress:{policy:'fixed_60_nadi_day_single_side',
axis:'model_day',frame:...,entered_sign:...,time:...,
eventsComplete:true,source:...}, with exact caller-supplied event.
Any nonzero declared event uncertainty returns unavailable; negative
error rejected. Fixed 30/60 day (Capricorn 40/60) offset anchored
on that exact boundary; half-open membership. This is a normalized
fixed-duration reconstruction, not proportional daylight time or
interpolation of ingress from present longitude. Both-side duration
allocation for Aries/Libra remains unavailable; no assumption of
30 each or a 15/15 split. No events manufactured.

### Marriage (4.21, 4.24, 4.26)

Four 4.24 independent cores: Moon [1,6,7,12], Venus [3,6,7],
Mercury [7,10], Mars [7,8]. Relative whole-sign operator
((planet_sign - current_ascendant_sign + 12) mod 12)+1,
with explicit housePolicy, compatible framed ascendant longitude
and its source, NOT natal sign. Separate Mārtaṇḍa identities,
not copied Dīpaka rules. Other 4.24 clauses are not inferred.

Three 4.26 raw waiver location criteria: Mercury, Venus, Jupiter in
kendra/trikona positions [1,4,5,7,9,10] from current Lagna. Source
mentions counts 100, 200, 100000 respectively; source metadata only,
not summed. Strength and actual bhava positions matter in the text;
whole-sign location reconstruction is not automatic cancellation.
The earlier 4.23 Moon-house candidate [4,5,7,9,10] is unchanged
and its grammatical reference still requires collation.

4.21 weekday-star table: Sunday Anuradha, Monday Uttara Ashadha,
Tuesday Shatabhisha, Wednesday Ashvini, Thursday Mrigashirsha,
Friday Ashlesha, Saturday Hasta. Canonical zero-based indices
[16,20,23,0,4,8,12]. Each entry carries the corresponding source
term and verse in pair_evidence. Normalizations follow digital root
and accompanying translation, not an independent printed witness.
Enclosing sunrise weekday, marriage scope. Not Mālā Amritasiddhi.

## Kalpadruma attributed door cycle

Uttarakhand Open University, DVS-104 (2021), printed p.116,
https://www.uou.ac.in/sites/default/files/slm/DVS-104.pdf#page=120
explicitly attributes kapata-cakra passage and ordered sector table
to Muhurtakalpadruma. PDF text accessible, page screenshot failed.
quoted_door_cakra_sector: source_based_reconstruction, independent
semantic identity. Inclusive solar-star origin, canonical 27 sectors.
Head 4, corners 8, door frame 8, threshold 3, center 4. This is
ordered classification, not a compass orientation or diagram
collation. No Taḍāga, horse, serpent or jewellery labels borrowed.
Primary 1935 edition and attribution require collation; no actual
construction recommendation.

## Verification and suite reconciliation

All 20 selected suites passed at 144e5ca using 105 retrieved
repository source files, actual compiler/SVM code, isolated simulated
CommonJS filesystem and SHA-256 checked against the abc vector.
Native Node v22.16.0 exists but git ls-remote fails GitHub DNS.
Native checkout/cold-loading, production CI, HTTP, C/WASM and printed
collation not claimed. Documentation/test-target updates do not change
the tested numerical runtime.

| Suite | 141 baseline | 174 baseline | Reviewed candidate |
|---|---:|---:|---:|
| Candidate closure | — | — | 18449 |
| Corpus continuation | — | 8926 | 8928 |
| Source recovery | 1958 | 1958 | 1958 |
| Consolidated | 5415 | 5415 | 5415 |
| Dīpaka temporal | 5801 | 5801 | 5801 |
| Dīpaka activities | 1781 | 1781 | 1781 |
| Dīpaka Ghata/Vedha | 4633 | 4633 | 4633 |
| Architecture | 420 | 486 | 522 |
| Extension | 37 | 37 | 37 |
| Dīpaka windows | 25425 | 25425 | 25425 |
| Dīpaka cycles | 3095 | 3095 | 3095 |
| Classical | 8162 | 8162 | 8162 |
| Solar Dagdha | 2936 | 2936 | 2936 |
| Shared engine | 40 | 40 | 40 |
| Mārtaṇḍa intervals | 221 | 221 | 221 |
| Mārtaṇḍa house | 3191 | 3191 | 3191 |
| Kalpadruma year | 22512 | 22512 | 22512 |
| Padavī quoted | 1282 | 1282 | 1282 |
| Mālā numerals | 3599 | 3599 | 3599 |
| Padavī chronogram | 1049 | 1049 | 1049 |
| Total | 91557 | 100549 | 119036 |

New candidate suite 18449: vedha 13833, ingress 190, houses 2018,
star pairs 190, door cycle 2188, integration 30. Two additional
continuation assertions from existing dynamic opt-in inventory for
the two vedha fields, plus 36 architecture manifest assertions.
Total increase 18449+2+36=18487.

The source audit returns complete:false. Remaining blockers:
Dīpaka/Mārtaṇḍa print collation and incomplete conditions;
Mālā OCR continuation and edition identity versus 1892 print;
Padavī digitized Malayalam-script images require independent
transcription/identity/collation (image viewer unavailable here);
Kalpadruma full transcription access distinct from 1935 collation;
Darpaṇa candidate Sanskrit identity/transcription without merging
Vidyāmādhavīya. SS, Aryabhatiya and Mahabharata parked.

Commands on native checkout:
    make muhurta-candidate-closure-test
    make classical-completion
    make muhurta-completion-check
