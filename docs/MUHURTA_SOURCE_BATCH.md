# Consolidated Muhūrta source batch

Prior active baseline d8f6484f6a1ee4ccb6a8a4fb18b7d96a7872cdbb: 267 executable / 308 registered fields,
32 judgments, 177 distinct activity-role fields, 46 plans, 30 suites,
285,215 assertions.

Runtime and test candidate e2709c217a768904087a386ac35c16b3baaa2c99: 24 additional executable fields,
2 named judgments, 23 distinct activity-role fields. All 31 registered
suites passed, 292,564 assertions, 155 Git blobs verified. Verification
used a reconstructed isolated CommonJS/SVM harness with actual pinned
runtime/compiler/interpreter, simulated filesystem/assert/crypto;
native Node and production CI were not exercised.

## Scope

This is a consolidated implementation pass over four accessible source
witnesses, NOT complete extraction of all six works. No SS work, new
opcode, new architecture, numerical sufficient-strength threshold or
claim of empirical prediction.

### muhurta-martanda

Marriage 30–31; printed pp. 62, 63,
PDF pp. 68, 69; martanda_1897.

Selected direct eighth-sign scope and same or mutually friendly natal/eighth lords; other eighth-lord/occupant varga conditions, full strength and consequences unresolved. Joint D1/D9 cells for praised signs, final non-vargottama and conditional movable Navamsa. Neither natal reference substitutes for the other.

Fields/judgments:
- marriage_birth_moon_eighth_restriction
- marriage_birth_moon_eighth_specific_relief
- marriage_birth_lagna_eighth_restriction
- marriage_birth_lagna_eighth_specific_relief
- marriage_lagna_navamsa_praised_sign
- marriage_final_navamsa_nonvargottama_exclusion
- marriage_movable_navamsa_moon_condition_exclusion
- marriage_birth_moon_eighth_parihara
- marriage_birth_lagna_eighth_parihara

### muhurta-dipaka

Continuous verse 15; printed pp. 19, 20,
PDF pp. 19, 20; dipaka_1937.

Four Navamsa signs named in gloss; seventh-position other-seven reading under selected nine-graha projection excludes Moon and Jupiter. Human D1 sign halves and complete marriage suitability not inferred. Node input contract remains Dipaka-local.

Fields/judgments:
- marriage_human_navamsa_support
- marriage_rahu_seventh_exclusion
- marriage_ketu_seventh_exclusion

### muhurta-mala

2.6 commentary, 2.7–13; printed pp. 28, 29,
PDF pp. 59, 60; mala_deccan_025268.

Independent Mala tables; no transfer from Cintamani/Dipaka. Proportional fifteen-slot day/night and eighth-day Ardhayama; additional Saturday final slot and Yamaghanta full temporal scope unresolved. New raw restrictions not automatically relieved by Krakaca-specific opinions.

Fields/judgments:
- samvarta_weekday_tithi
- dagdha_weekday_tithi
- visha_weekday_tithi
- vahnijihva_weekday_tithi
- dagdha_weekday_star
- janma_weekday_tithi
- mrtyu_weekday_star
- yamaghanta_weekday_star
- siddha_weekday_tithi
- yamaghanta_day_core
- kulika_day_core
- kulika_night_core
- ardhayama_day_core

### muhurta-padavi-purushottama

Nityadosha item 4; printed pp. 4,
PDF pp. 16; vasudeva_sharma_1952_indexed_commentary.

1952 commentary witness only. Day offsets 26,22,18,14,10,6,2 thirtieths; night fifth weekday inclusive. Two exact onsets, no forbidden interval, rising sign or root authentication; no other Padavi witness borrowing.

Fields/judgments:
- gulika_rise_times_1952


## Selected inputs

- martandaNatalMarriage: policy martanda_4_30_31_selected_signs,
  nonblank source and separate birth_moon/birth_lagna records each with
  reference, index 0..11, compatible frame, convention
  equal_sidereal_12_v1 and independent provenance. Select
  judgmentInputs:{marriage_natal_eighth_view:'selected'} in marriage.
  The two eighth-sign targets are independent; no other target cleared.
- Dipaka node seventh: existing explicit housePolicy, compatible current
  Lagna and node positions. Human Navamsa computed from admitted current
  Lagna cells.
- malaPhysicalCycle / padaviGulika: policy
  explicit_exact_physical_cycle_sunrise_sunday_zero, eventsComplete:true,
  matching axis and exact start/sunset/end, explicit zero boundary
  errors, nonblank source, compatible enclosing sunrise weekday.
  Missing required evidence is unavailable. Negative error rejects.
  Gulika gives structured onset instants, not an activity restriction.

## Verification

New tests/muhurta-source-batch.cjs: 7,210 assertions:
natal eighth 1,157; Navamsa 1,620; Dipaka nodes 292; Mala tables
1,827; source time 2,295; activity-plan inclusion 19.
Existing activity knowledge suite 2,310 -> 2,389 (+79),
architecture 764 -> 824 (+60); all other 28 suites unchanged.
285,215 + 7,210 + 79 + 60 = 292,564. Zero suite failures.

## Inventory and completion

| Work | Executable | Registered pending umbrella fields |
|---|---:|---:|
| Martanda | 135 | 2 |
| Dipaka | 102 | 2 |
| Mala | 44 | 4 |
| Padavi (four witnesses) | 8 | 12 |
| Kalpadruma | 2 | 4 |
| Darpana | 0 | 7 |
| Total | 291 | 31 |

332 registered including 10 metadata; 34 judgments; 200 role fields;
46 plans. Cintamani separately 17 reference fields. Completion audit
false. Counts do not measure full source coverage: the 31 pending
umbrella fields can contain many unextracted rules.

Full Martanda/Dipaka/Mala extraction and collation still incomplete.
1952 Padavi commentary only partly reviewed; root/witness authentication
and other Malayalam witnesses remain open. Full Kalpadruma transcription
and authenticated Darpana rule text are still missing. No automatic
borrowing from another witness. Native Git checkout failed DNS in this
environment; native Node/CI and empirical validation remain outstanding.
