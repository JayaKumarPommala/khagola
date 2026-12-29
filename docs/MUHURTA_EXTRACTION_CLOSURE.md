# Consolidated extraction pass: remaining source-backed subsets

Baseline 61dd50d: 188 executable, 10 metadata, 31 pending, 229 registered,
six work families, nine active runtime witness profiles. This pass adds
24 opt-in executable fields. It is not full text authentication.

| Work | Added | Executable | Metadata | Pending | Registered |
|---|---:|---:|---:|---:|---:|
| Dīpaka | 2 | 99 | 2 | 2 | 103 |
| Mārtaṇḍa | 20 | 86 | 0 | 2 | 88 |
| Mālā | 0 | 18 | 2 | 4 | 24 |
| Padavī (four witnesses) | 2 | 7 | 2 | 12 | 21 |
| Kalpadruma | 0 | 2 | 1 | 4 | 7 |
| Darpaṇa | 0 | 0 | 3 | 7 | 10 |
| Total | 24 | 212 | 10 | 31 | 253 |

## Mārtaṇḍa

Source: digital Sanskrit and accompanying translation,
https://vedicpupil.in/library/books/muhurta-martanda/chapter-3
https://vedicpupil.in/library/books/muhurta-martanda/chapter-9
https://vedicpupil.in/library/books/muhurta-martanda/chapter-10

Twenty additional fields (all opt-in):
- 10.2–3 gochara_mars_vedha_raw, gochara_saturn_vedha_raw:
  three listed mutual one-based pairs (3,12), (11,5), (6,9)
  for malefic planets other than Sun. Saturn/Sun exempt. Both
  regional reference policies and existing seven-body subset retained.
  No partner for favorable tenth by inference; negative only within
  listed scope. Mercury/Venus overlapping/damaged tables and Jupiter
  context-specific clauses not turned into invented complete involutions.
- 3.2 general_moon_house_core_exclusion: 1,6,8,12 from current Lagna.
- 3.7 ear_rite_nakshatra_core_match: four nature groups minus Svati and
  Shatabhisha (canonical 27-star projection); ear_rite_lunar_month_match:
  Chaitra, Kartika, Pausha, Phalguna; ear_rite_tithi_core_exclusion:
  Rikta, 8 and 11. Existing activity ID ear_rite retained.
- 3.8 annaprashana_nakshatra_core_match: four nature groups,
  annaprashana_tithi_core_exclusion: Nanda, Rikta, 8,12.
- 3.10 choula_lunar_month_core_match: Magha, Phalguna, Vaishakha,
  Jyeshtha. Family-custom exception not inferred.
- 3.11 choula_nakshatra_match and choula_tithi_core_exclusion:
  named groups; Rikta, sixth, full moon. Unclear weekday list not used.
- 3.13 aksharambha_nakshatra_match: nine named stars.
- 3.16 upanayana_bright_paksha_match, upanayana_lunar_month_match
  (Magha through Jyeshtha), upanayana_tithi_core_exclusion
  (Rikta, 7,13).
- 3.17 upanayana_nakshatra_exclusion: five named exceptions.
- 9.2 vedic_study_pausha_tithi_core_exclusion,
  vedic_study_phalguna_tithi_core_exclusion,
  vedic_study_magha_tithi_core_exclusion,
  vedic_study_kartika_tithi_core_exclusion. These four selected named
  month predicates use the 30-tithi angular index and declared month
  basis. One-based monthly ordinals 16–30 represent dark 1–15.
  Pausha [11,17,22,24], Phalguna [17,22,24], Magha
  [2,4,7,12,17,22,24], Kartika [2,9,11,12,17,27,28].
  No automatic civil-day ownership. 9.3 previous sunset/next sunrise
  extension still requires source-specific time-unit and boundary
  interpretation (do not automatically identify kshana with muhurta).
  Other month rules and ingress/study exceptions remain separate.

Whole-sign masks use declared current Lagna and framed Moon, not
natal sign. The common named-month helper was factored from Dīpaka
without changing its semantics; other modules no longer load Dīpaka
to obtain this shared input. All classification rules are raw
traditional labels, not medical, educational or practical advice.

## Dīpaka

https://sa.wikisource.org/wiki/मुहूर्तदीपकः
- 24 ear_ornament_nakshatra_match: Dasra/Pūṣan/Vasu (Ashvini, Revati,
  Dhanishtha) plus five beginning Hasta. Do not misread Pūṣan as Pushya.
- 28 clothing_additional_male_nakshatra_match: Pushya, Punarvasu and
  four fixed stars; separate explicit historical source scope,
  not automatic sex inference or change to the common clothing set.

## Padavī: new independently labelled evidence

https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html
The 1955 quoted verse and Tagare's note explicitly unpack three Moon
houses. moon_house_nityadosha_core uses current Lagna whole-sign
reconstruction [6,8,12]. Source evidence ID tagare_1955_quote.

https://gpura.org/items/1952-muhurthapadavi/
https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf#page=15
New field visible_eclipse_three_day_core, evidence ID
vasudeva_sharma_1952_indexed_commentary. Indexed Malayalam commentary
on uparaga says a visible eclipse's day and the following two days,
and defines savana day by sunrise succession. Explicit caller policy
visible_eclipse_day_and_next_two_sunrise_days; input padaviEclipse
requires kind solar/lunar, visible:true, complete exact event and four
ordered consecutive sunrise times, axis and source. The supplied
eclipse time must be in the first half-open sunrise day. Window
[start of day 1,start of day 4), not a fixed 72-hour duration, including
the pre-event portion of the eclipse day. Missing, uncertain or
out-of-scope evidence unavailable; no inferred eclipse/visibility or
whole nityadosha judgment. Shared sunrise context checked for the
enclosed day. 1952 and 1955 source identities kept distinct. The
bibliography identifies the 1952 print as Purushottama's edition;
full page image and root/annotation collation unverified. Not a
transcription of either independent EAP witness.

## Outstanding acquisition and collation

- Padavī 1952 print: 154 pages, Granthappura catalog and indexed
  page excerpts accessible; download/full PDF/page screenshot failed.
  EAP1320 and EAP908 image viewers failed again; images are located,
  identity, independent Malayalam transcription and collation needed.
- Kalpadruma: Pramāṇa identifies 1935 scan and partial text. Direct
  transcription unavailable; BL IO SAN 2528a is an additional
  independent physically orderable lead. No complete text extracted.
- Mālā: both DLI OCR endpoints failed retrieval during this run.
  Previously retrieved evidence remains in its own records; no
  fabricated new fields or conflation with 1892 edition.
- Darpaṇa: exact archive item
  https://archive.org/details/MuhurtaDarpanamLalmani849GhaAlm4Shlf5DevanagariJyotish
  identified via Source Library catalogue. Page, read, quote/search and
  original archive retrieval failed. Anonymous 70-scan Darpaṇa is
  not assumed equivalent. No numerical activation.
- Dīpaka/Mārtaṇḍa: full passage inventory, complete conditions and
  printed collation still outstanding.

## Verification

Tested commit f5c4eb1f264cea476e106fa8c6e0021acbc49814.
All 21 selected suites passed using 107 retrieved repository files
in the isolated JS/CommonJS harness (actual compiler/interpreter,
simulated filesystem/module loading, checked SHA-256). New suite
tests/muhurta-extraction-closure.cjs: 16,283 assertions:
vedha 13,824; rite stars 196; rite tithis/months 192; study months
1,444; Moon houses 580; eclipse 40; integration 7.
Existing corpus-continuation dynamic opt-in checks +2 (8,930),
architecture +58 (580). Total 119,036 + 16,283 + 2 + 58 = 135,379.
All earlier suites pass; audit returned complete:false.
Native Node 22.16.0 available but GitHub DNS checkout failed on this
run; native cold-loading, production CI and printed collation not
claimed. No new SVM opcodes, model, versioning or pipeline. SS,
Aryabhatiya and Mahabharata remain parked.

    make muhurta-extraction-closure-test
    make classical-completion
    make muhurta-completion-check

## Follow-up provenance and scope clarification

The two additional Puruṣottama-profile fields are new registrations,
not promotions; Padavī remains 7 executable, 2 metadata, 12 pending,
21 registered across four runtime witnesses. The source tiers are
now explicitly distinct:
- moon_house_nityadosha_core: secondary_quote_provisional, evidence
  tagare_1955_quote (editorial unpacking of the quoted verse).
- visible_eclipse_three_day_core: digital_transcription_provisional,
  evidence vasudeva_sharma_1952_indexed_commentary (indexed Malayalam
  excerpt, full page uninspected).
Both retain source_based_reconstruction in interpretation_tier. These
are evidence-tier corrections, not stronger claims of textual
authentication. No numeric tables or runtime operators changed.

Eclipse visibility is caller-attested local visibility (visible:true),
not computed by the engine. Missing event/time or absent/non-four
sunrise boundary array, non-true visibility, incomplete events and
nonzero declared uncertainty return unavailable. Malformed numeric
values, negative errors, nonascending/contradictory boundaries and
mismatched shared sunrise are rejected. Zero uncertainty is a declared
input assumption (omitted bounds default to zero), not physical proof
of exact times. No rescaling or fixed 72-hour assumption. Existing
regression includes nonuniform days and guards.

Mars and Saturn each use ALL THREE mutual pairs (3,12), (11,5), (6,9)
in the provisional 10.2–3 malefic-other-than-Sun subset; the pairs are
not divided between the planets. The Saturn/Sun exemption remains
separate. No new full vedha or cancellation interpretation.

The four 9.2 Anadhyāya (Vedic study restriction) raw predicates use
whole angular tithi membership, not a fractional-tithi interval or
whole sunrise-day prohibition. The current committed masks are:
| Lunar month | Śukla ordinals | Kṛṣṇa ordinals |
|---|---|---|
| Pausha | 11 | 2,7,9 |
| Phalguna | none in this subset | 2,7,9 |
| Magha | 2,4,7,12 | 2,7,9 |
| Kartika | 2,9,11,12 | 2,12,13 |
All four are digital_transcription_provisional, with source verse
9.2 and numeric masks in the witness-local profile. These are
implemented subsets, not newly collated Sanskrit readings. The
9.3 day-ownership extensions and other exceptions remain unresolved.

Both new Dīpaka fields remain digital_transcription_provisional.
Darpaṇa remains zero executable. The 21st suite is
tests/muhurta-extraction-closure.cjs, invoked by make
muhurta-extraction-closure-test. The 135,379 assertion total is
the earlier tested runtime baseline f5c4eb1; this follow-up
changes source metadata and documentation only. No fresh full
regression, native cold-loading, production CI or printed collation
claimed. Completion remains false.
