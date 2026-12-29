# Muhurta Shastra: printed-text evidence, Nirnaya and Phala

## Status

This is a working, opt-in implementation of a bounded traditional
judgment layer, NOT complete extraction of the six classical works,
NOT validation of real-world foretelling. Tested runtime commit
f8d094a263981f36dbd128687faa4063677bbe25. Baseline a3b722b:
212 executable fields, 10 metadata, 31 pending, 253 registered.
Seven new raw fields and five named judgments (separate from field
counts). No new SVM opcode, astronomical provider, generic scoring
system, or cross-tradition pipeline. SS/Aryabhatiya/Mahabharata parked.

| Work family | Executable | Metadata | Pending | Registered |
|---|---:|---:|---:|---:|
| Dipaka | 99 | 2 | 2 | 103 |
| Martanda | 89 | 0 | 2 | 91 |
| Mala | 22 | 2 | 4 | 28 |
| Padavi, four witnesses | 7 | 2 | 12 | 21 |
| Kalpadruma | 2 | 1 | 4 | 7 |
| Darpana | 0 | 3 | 7 | 10 |
| Total | 219 | 10 | 31 | 260 |

Nine independent runtime witnesses across six families. Five separate
Nirnaya judgments across four profiles, no invented judgments for
Kalpadruma, Darpaṇa or the other Padavi witnesses.

## Printed witnesses and targeted checks

See data/muhurta-print-witnesses.json for SHA-256 and filenames.
Original scans remain in the user's private Library. The two uploaded
DLI Mala 405996 files are byte-identical. Deccan 025268 is the
identified Saka 1814 print; the DLI edition relationship remains
uncollated. Page-level visual review is not a full transcription.
Printed pages vs PDF pages are separately recorded in profile
printed_evidence and output manifests. Existing provisional tiers
are retained when prior interpretation or full passage collation
is outstanding. New literal tables use printed_passage_checked.
Interpretation tier remains distinct.

### Mālā

Deccan 025268: printed p.27/PDF58 2.3–6, p.28/PDF59 2.6,
p.30/PDF61 2.14, p.32/PDF63 2.20, p.34–35/PDF65–66 2.25–31,
p.37/PDF68 2.38, p.38–40/PDF69–71 2.42–48,
p.53/PDF84 2.83–84 inspected. Prior tithi class, paksha grade,
randhra, Amritasiddhi, Ghata tithi, solar Dagdha, both Pushkaras,
Anandadi ordinal, initial yoga, Ravi, karana and weekday-star
Siddhi tables receive printed evidence records. No claim that
all previously extracted fields are authenticated.

2.5 explicitly supplies Nanda Sun/Mars, Bhadra Moon/Venus,
Jaya Mercury, Rikta Jupiter, Purna Saturn. The first two fields
already existed. New amrita_jaya_weekday_match,
amrita_rikta_weekday_match, amrita_purna_weekday_match.
2.6 commentary gives weekday+tithi ordinals sum 13, Saturday 6,
Friday 7, Thursday 8, Wednesday 9, Tuesday 10, Monday 11,
Sunday 12. New krakacha_tithi_match under within-fortnight
tithi15 and existing enclosing sunrise convention, both pakshas.
All four opt-in.

2.42: सदसद्योगयोर्योगे सद्योगो बलवान्भवेत् ।
लग्नशुद्धिरसद्योगनाशिकेत्यपरे जगुः ॥
Root states stronger favorable yoga upon conjunction of favorable
and adverse yogas. Commentary explicitly names Siddhi and
Krakaca etc. Other authorities make Lagna purification a remover.
2.45 limits the tithi-weekday-star adverse combinations to the
Huna, Vanga and Khasha convention. This is a traditional regional
input, not modern geographical inference. yoga_precedence evaluates
only Siddhi/Krakaca, with optional region and region_source; active
Krakaca requires declared region for a determinate contextual
decision. No global cancellation, numeric score or implementation
of the alternative Lagna-shuddhi view. 2.43–44 other authorities
and necessary-activity qualifications remain for full extraction.

2.26–27 pushkara_phala returns traditional recurrence factor 3
or 2 when the respective raw combination is determined present
and the other is determined absent. Does not predict occurrence,
death, gain, loss or probability. Both true produces no conclusion,
missing/uncertain dependencies block the indicated judgment.

### Mārtaṇḍa

1897 print PDF158–161, printed pp.152–155, Gocara prakaraṇa
vv.1–3 and printed Vedha-koṣṭaka. Printed and earlier digital
chapter numbering differ, so locator uses printed page and
chapter name rather than silently equating chapter numbers.
The three favorable-to-blocker tables below are visible on p.155:

Mercury (8,1),(2,5),(10,8),(4,3),(6,9),(11,12).
Venus (2,7),(1,8),(4,10),(5,9),(11,3),(8,5),(3,1),(12,6),(9,11).
Jupiter (2,12),(5,4),(11,8),(7,3),(9,10).
The Jupiter footnote explicitly refers back to Saṃskāra. Three
new gochara_{mercury,venus,jupiter}_vedha_raw fields use directed
listed favorable-to-blocker relations; no inverse mapping, because
some rows share endpoint positions. Target outside listed favorable
rows is unavailable, not false. Retain caller-selected regional
origin, seven classical bodies scope, Moon/Mercury exemption.
Nodes not silently considered absent for a full transit reading.

Printed commentary p.154: विद्धो ग्रहः व्यस्तफलो भवेत् ।
The Marathi example states a favorable Sun in sixth can be reversed
by a blocker in twelfth, and the reverse for adverse Sun in
twelfth with sixth blocker. sun_transit_phala uses the existing
Sun favorable and mutual Vedha predicates, same natal sign and
regional reference context. Both must determine for the selected
judgment; missing blocker positions cannot prove no blocker.
Four raw/vedha combinations yield scoped traditional valence,
not a universal transit forecast. Other planets' full reversals
and overlapping forward/reverse readings remain unimplemented.

### Dīpaka

1937 print pp.14–15 (PDF14–15) verifies Pañcaka and temporal yoga
passages; p.56 corroborates Ghata weekday sequence including
consecutive Venus entries; existing candidate gate remains.
p.28 and p.30 corroborate selected ear-ornament and clothing
readings. No new raw fields in this pass.
pancaka_activity combines existing category and activity-specific
exclusion from verse 10: Mrtyu for marriage, Vahni for building,
Raja for service, Chora for travel, Roga for vow. Returns textual
scope/indication, not literal prediction of harm or permission
for the entire activity. Month ownership and current Lagna
conventions remain caller declared.

### Padavī

1952 Vivaranam printed pp.3,6 / PDF15,18. Malayalam p.6 explicitly
gives 6/8/12 from the selected muhūrta sign, corroborating the
Moon-house core. Printed p.3 discusses visible solar or lunar
eclipse and three sunrise-defined days, and a daytime lunar-eclipse
qualification after Viṣṭi. The latter is NOT resolved here.
nityadosha_core uses only these two raw results: a known Moon
restriction remains indicated, an eclipse core without Moon
restriction has unresolved exception, neither implies full
suitability. 1952 evidence and 1955 secondary quote remain distinct.
No new visibility calculation or manuscript identification.

## Runtime contract and usage

Lagadha stays astronomy provider, each requested witness evaluates
its own raw predicates once using the shared snapshot. Add optional
judgments and judgmentInputs to each module request. Explicit field
selection is preserved and unioned with required judgment fields.
If only judgments selected, only their required raw fields execute.
No judgments executes existing behavior. Unknown/duplicate IDs and
unsupported context reject. No cross-witness substitution. The
judgment definitions are separate lazy witness-local JSON.
Generic evaluator uses three-valued logic, deterministic cases,
source refs, raw indications, alternate view and unresolved inputs;
unknown is never silently false. Multiple matched branches report
conflict, no matching branch no_conclusion, unresolved possible
branch prevents determination. No global score or dependency on LLM
generated guesses. ruleIdentity and optional per-rule identities
are carried from same request.

Example synthetic fixture, not observed sky:
```js
const L = require('./runtime/lagadha.cjs');
const result = L.muhurta({
  day: '915/62',
  modules: [
    { id: 'mala', judgments: ['yoga_precedence','pushkara_phala'],
      judgmentInputs: {region:'huna',region_source:'explicit historical convention'} },
    { id: 'dipaka', judgments:'pancaka_activity' }
  ],
  ruleContext: { activity:{id:'marriage'}, ruleIdentities:true,
    sunrise:{start:'14',end:'15',weekday:0,source:'synthetic'} }
});
console.log(result.nirnayaByProvider);
```
The Dipaka judgement in this example remains unavailable without
dipakaPancaka evidence. Do not substitute automatic inputs.
Use require('./runtime/muhurta-shastra.cjs').judgmentManifest('mala')
to inspect required raw fields, cases and evidence. Every result
states empirical_prediction_status:not_established and
full_activity_suitability:not_evaluated. Source-faithful
interpretation and real-world forecast calibration are distinct.

## Verification

22 selected suites passed at tested runtime f8d094a, 113 retrieved
source files, actual JS/SVM compiler/interpreter, simulated
CommonJS/FS and verified SHA256 abc vector. New test
tests/muhurta-nirnaya.cjs: 27,896 assertions (1,265 printed
tables; 26,501 directed vedha; 108 judgment logic; 22 integration).
Corpus continuation 8,933 (+3), architecture 594 (+14).
Total 135,379 + 27,896 + 3 + 14 = 163,292.
No native checkout: GitHub DNS still failed; native cold-load,
production CI, C/WASM and HTTP not verified. Completion audit false.
No tests for empirical predictive accuracy. Printed checks limited
to identified passages; full book and missing source coverage
remain outstanding. Documentation/Makefile/source-audit updates
do not change numerical runtime.

    make muhurta-nirnaya-test
    make classical-completion
    make muhurta-completion-check

## Remaining closure

All four uploaded editions still need complete verse inventories,
full transcription/collation and context-specific bala, apavada,
parihara and phala extraction. Padavi independent EAP witnesses
remain untranscribed. Kalpadruma 1935 and Lalamani Darpaṇa primary
material still missing. Darpaṇa zero executable, no merger with
Vidyamadhaviya. The complete textual and empirical closure gates
cannot be inferred from assertion counts. Strict source gate false.
