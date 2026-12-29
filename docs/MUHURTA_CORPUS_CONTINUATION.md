# Muhūrta corpus continuation

## Scope and result

This pass adds 33 executable, opt-in fields, without introducing an SVM
opcode, an astronomical model, or a new runtime witness. The six work
families remain separate; nine corpus witness profiles remain registered.
The source audit remains incomplete.

| Work | Added | Executable | Metadata | Pending | Registered |
|---|---:|---:|---:|---:|---:|
| Dīpaka | 13 | 97 | 2 | 2 | 101 |
| Mārtaṇḍa | 8 | 53 | 0 | 2 | 55 |
| Mālā | 12 | 18 | 2 | 4 | 24 |
| Kalpadruma | 0 | 1 | 1 | 4 | 6 |
| Padavī (four witnesses) | 0 | 5 | 2 | 12 | 19 |
| Darpaṇa | 0 | 0 | 3 | 7 | 10 |
| Total | 33 | 174 | 10 | 31 | 215 |

These are registered field counts, not authenticated verse counts.

## Mālā

A second accessible DLI record, https://archive.org/details/in.ernet.dli.2015.312413 ,
provides the OCR at
https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt .
Its similar scan metadata to 405996 does not establish independence or
equivalence of editions. Preserve dli_2015_312413 as a distinct evidence
record, not an independently selectable authenticated edition. The four
earlier OCR fields retain dli_2015_405996. New results and manifests
expose the field-level source_witness_id.

Twelve new fields:

- paksha_randhra_tithi: 2.4; 4,6,8,9,12,14 within each paksha.
- Two partial Amrita-tithi predicates, 2.5: Nanda Sunday/Tuesday;
  Bhadra Monday/Friday. Remaining assignments not activated.
- Ghata tithi: 2.20, natal sign first Aries; class vector
  [0,4,1,1,2,4,3,0,2,3,2,4]. Final Purna normalized from damaged
  root/gloss. Other Ghata dimensions remain unimplemented here.
- Parva tithi core: 2.23; full and new Moon, dark 8 and 14.
- Solar Dagdha: 2.25; independent reading of the same Aries-first
  zero-based table [5,3,7,5,9,7,11,9,1,11,3,1] seen in Dīpaka.
- Tripushkara and Dvipushkara: 2.26–27, conjunction of weekday
  (Sunday, Tuesday, Saturday), Bhadra tithi, and respective stars.
  Canonical zero-based 27-star sets [2,6,11,15,20,24] and [4,13,22].
- Anandadi ordinal: 2.28–31, explicit discrete 28-star input with
  Abhijit after Uttarasadha. Sunday-first starting indices
  [0,4,8,12,16,20,24]; inclusive ordinal (n-4*w+28)%28+1.
  Does not project the canonical 27-star index into this cycle.
  Does not assert the full 28-label sequence.
- yoga_initial_window: 2.38; initial durations in normalized nadis
  [3,6,5,6,9,3] for Vishkambha, Atiganda, Shula, Ganda, Vyaghata,
  Vajra respectively, plus first half Parigha. Explicit ordinary
  yoga-sum and fixed-day policy, exact transit-event inputs.
- Ravi raw criterion: 2.47; inclusive solar-star ordinals
  4,6,9,10,13,20. Independent membership only, not auto-cancellation.
- Sarvartha Siddhi weekday/star sets: 2.83–84, Sunday-first 27-star
  zero-based masks [[0,7,11,12,18,20,25],[3,4,7,16,21],
  [0,2,8,25],[2,3,4,12,16],[0,6,7,16,26],[0,6,16,21,26],
  [3,14,21]]. Monday's Mrga reading is OCR-damaged and normalized
  provisionally. No transfer of evidence from a different work.

Use exact field keys and source notes in classical-muhurta-profiles.json.
These readings are provisional; temporal and discrete counting policies
remain explicit reconstructions where applicable. Printed-page collation
and edition authentication have not been performed. Other readable
passages, including Gaṇḍānta 2.40–41, are not claimed implemented by
this pass.

## Dīpaka and Mārtaṇḍa

Dīpaka continuous verses 52–53:
https://sa.wikisource.org/wiki/मुहूर्तदीपकः
Selected digital root/commentary readings support seven independent raw
transit membership fields and six boat/trade weekday, star and Rikta
activity predicates. These are textual classifications, not advice
about actual navigation safety or commercial success.

Mārtaṇḍa 10.1:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-10
Seven independent raw transit fields and a separate additional
bright-fortnight Moon predicate.

Both count houses from the natal sign, not the current ascendant.
A declared natal sign and compatible frame are required. One-based
house membership:
Sun [3,6,10,11]; Moon [1,3,6,7,10,11]; Mercury [2,4,6,8,10,11];
Jupiter [2,5,7,9,11]; Venus [1,2,3,4,5,8,9,11,12].
Dīpaka Mars/Saturn [3,6,11]; Mārtaṇḍa Mars/Saturn [3,6,10,11].
Mārtaṇḍa additional bright Moon [2,5,9], evaluated separately.
No complete vedha/cancellation judgement. Mārtaṇḍa 10.2–3 and
regional origin variants are not activated.

## Common implementation

Reuse the existing relative-house calculation for natal signs.
Conjunction returns false if a factor is known false, unavailable if
otherwise a required factor is missing, true if all are known true,
and ambiguous for mixed possible outcomes. Incomplete-input identity
may remain unavailable even when a raw false is decisive. The
conjunction and 28-star ordinal primitives are host-side composition
of existing classification semantics; the membership kernel and SVM
instruction set are unchanged. All new fields are opt-in.

## Remaining sources

Kalpadruma: print and partial transcription located; full access and
collation unresolved. Padavī: four independent witness profiles retained;
no additional manuscript transcription. Darpaṇa: candidate identity
and Sanskrit page access unresolved. Neither borrowed rules nor
placeholder fields are promoted. Dīpaka, Mārtaṇḍa and Mālā still need
full passage inventories, source collation, and unresolved rules.

## Verification

Tested runtime commit: 654355382bb6fa0bf4b9ee7bbf7b880b55c4950e.
All 19 selected suites passed in the isolated JavaScript/SVM harness,
using 103 retrieved repository source files. New suite
tests/muhurta-corpus-continuation.cjs: 8,926 assertions.
Architecture suite: 486, +66. Total: 91,557 + 8,926 + 66 = 100,549.
The audit returned complete:false. Native Node is installed, but
GitHub checkout failed DNS resolution; native cold-load, production
CI and printed collation are not claimed. No new work on SS,
Aryabhatiya or Mahabharata. Run on a real checkout:

    make muhurta-corpus-continuation-test
    make classical-completion
    make muhurta-completion-check
