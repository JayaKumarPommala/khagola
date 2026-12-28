# Classical Muhurta providers, initial source audit

## Scope

This change expands the rule layer without modifying the astronomical
providers, SS geometry, or SVM ISA. Three independent computational
subsets are implemented, not complete editions. Digital Sanskrit
transcriptions have been inspected; no printed-page or manuscript
collation is claimed. All executable classical fields carry
digital_transcription_provisional and verse/passage metadata.
Catalog-only witnesses return edition_collation_pending, and execute
no VM program. No auspiciousness, medical, causal or predictive claim
is established by these traditional classifications.

## Provider profiles

- muhurta-martanda: Narayana Daivajna, digital Sanskrit ch. 1–2.
  2.1 nakshatra_deity; 2.2–3 nakshatra_nature and weekday_nature;
  2.3 activity_nakshatra_match; 1.2 vishti_avoidance. The 28-star
  textual sequence includes Abhijit (Vidhi deity, quick nature).
  This implementation projects the other 27 identities to the existing
  equal-sector model; it does not invent an angular interval for Abhijit.
  Vishti membership uses the explicit conventional half-tithi mapping
  H=7,14,...,56. Solar-relative avoidance, initial yoga ghatis, cancellation
  rules and day/night muhurta remain pending.
- muhurta-dipaka: Mahadeva Bhatta, partial digital transcription.
  Digital passage 2.30 coronation_rikta_exclusion is one raw condition,
  not full coronation eligibility. 3.5 jupiter_magha_marriage_exclusion
  is a raw condition within the Simha Jupiter discussion, not an
  assessment of geographical exceptions or overall marriage suitability.
  Jupiter must have a supplied or identified non-mean longitude in the
  common sidereal frame; missing/mean-only planet input is unavailable.
  Solar dagdha is now implemented from 1.3 and Mahadeva's explicit gloss;
  see [SOLAR_DAGDHA.md](SOLAR_DAGDHA.md). Siddha and comprehensive activity
  rules remain pending.
- vidyamadhaviya: Vidyamadhava with the commentary of Vishnubhatta,
  Shama Sastry edition partial digital transcription. 2.21 visa_triple
  uses weekday, tithi and nakshatra jointly. Sunday Panchami/Krittika;
  Monday Dvitiya/Chitra; Tuesday full moon/Rohini; Wednesday
  Saptami/Bharani; Thursday Trayodashi/Anuradha; Friday Shashthi/Shravana;
  Saturday Ashtami/Revati. Tuesday raka is bright full moon only,
  not Amavasya; other ordinals use an explicitly paksha-independent
  reading. This is not Cintamani's two-input visa. The six yoga families
  listed in the passage after 2.15 are retained as metadata; the
  attribution of adjacent commentary and exact meanings require
  printed collation. This does not resolve Atharvana's yoga.
- muhurta-kalpadruma: Vitthalanatha, catalogued 1935 print.
  The digital text page could not be retrieved beyond the catalog in
  this audit. All requested rule slots remain pending.
- muhurta-mala: Raghunatha, manuscript MS_00000322, 40 folios.
  Catalog only.
- muhurta-padavi-purushottama and muhurta-padavi-subrahmanya:
  Separate named works from Kerala, catalog only. Do not alias them
  to a generic Padavi rule set or presume a solar-month ownership policy
  for either until a verse/edition establishes it.

The Darpaṇa title is ambiguous; vidyamadhaviya identifies the selected
witness, not a universal alias for Darpaṇa. Source profiles are deeply
frozen, data-driven and independent of Cintamani and Atharvana.

## API

```js
const result = engine.birth({
  birth: birthDetails,
  earth: location,
  chartType: 'D9',
  rules: ['atharvana','muhurta-cintamani','muhurta-martanda',
    'muhurta-dipaka','vidyamadhaviya'],
  ruleFields: {
    atharvana: ['tithi','karana','vara'],
    'muhurta-cintamani': ['siddha_tithi','visa'],
    'muhurta-martanda': 'all',
    'muhurta-dipaka': 'all',
    vidyamadhaviya: 'all'
  },
  ruleContext: {
    sunrise: suppliedEnclosingSunrise,
    ruleIdentities: true,
    activity: {id:'study',nature:'soft'},
    coordinate_origin: 'geocentric',
    calendar_policy: 'caller_declared_policy_id'
  },
  diagnostics: true
})
```

Activity is an explicit shared string ID with optional traditional
nature fixed/fierce/moving/quick/soft/mixed/sharp. No historical mapping
of generic study/marriage/etc to a nature is inferred. There is no
authenticated shared numeric 1..15 activity taxonomy in this revision.
Coronation and marriage are recognized only by the corresponding
Dīpaka field. Activity and nature metadata are not applied to unrelated
raw rules. Calendar policy and coordinate origin are comparison
metadata; this version does not calculate a Kerala solar calendar
or infer historical regional identities. Missing sunrise never falls
back to civil midnight. Missing Jupiter never falls back to a mean
rotor. Existing requests, field selection and single-provider output
remain compatible.

## Rule identity layer

Enable ruleContext.ruleIdentities. Each supported scalar classification
is returned under ruleIdentitiesByProvider[id][field], with:
semantic_id, rule_id, edition_id, source_tier, context_key, input_key
(alias rule_input_key), snapshot_input_key, dependencies,
inputs_complete, status and value. Compare records with existing
compareRecords. The snapshot hash includes normalized legacy time,
angles, observer and known planet longitude/error fields; the
rule-input hash uses only its admitted input sets and necessary
activity values. Different raw positions within the same sector can
produce the same rule key. A new context hash includes only relevant
frame, coordinate-origin, phase or weekday/calendar conventions.
Unknown declarations are explicitly unspecified; equality of hashes
does not independently authenticate their source provenance.
Hashes are not included in diagnostic events.

Implemented scalar dependency sets:
- Atharvana karana/deity: half_tithi (0..59).
- Atharvana tithi: tithi30 (0..29).
- Atharvana tithi.siddhartha_match and Cintamani siddha_tithi:
  tithi_class (0..4) and sunrise vara (0..6).
- Atharvana vara: vara; tara: current and natal nakshatra.
- Cintamani visa/dagdha/hutasana: tithi15 and vara.
- Cintamani yamaghanta/sarvarthasiddhi/utpata/mrtyu/kana/siddhi/group:
  nakshatra and vara. Tithi deity: tithi15.
- Ordinary nitya yoga index: admitted yoga indices, read only from
  requested provider result (no SS modification).
- Martanda nature/deity: nakshatra; weekday nature: vara; Vishti:
  half_tithi; activity nature match: nakshatra and activity_nature.
- Dipaka coronation exclusion: tithi15 and activity_id.
  Jupiter Magha restriction: jupiter_nakshatra and activity_id.
  Solar Dagdha: solar_rashi and tithi15 (see the separate source audit).
- Vidyamadhaviya visa_triple: vara, tithi30, nakshatra.
  Non-Tuesday readings reduce modulo 15 for evaluation; identity
  retains monthly tithi sets for the single conditional operator.

No records are emitted for unresolved fields, static metadata, or
unsupported complex metrology, gnomon, muhurta interval and effective
cancellation comparisons. Cintamani raw_match remains separate from
effective_match. Context comparison precedes input comparison, which
precedes same-rule edition comparison. Different semantic IDs (such as
the two Viṣa definitions) never become rule disagreements. A record
compares a classification, not every ancillary field in the provider
response. Uncertain admitted sets are preserved; no false certainty
from one nominal index. Cross-run comparison requires caller to
declare a common coordinate/calendar convention where relevant.

## Execution and validation

New generic rule-membership program: up to 15 mask pairs per invocation
(31 inputs), uses existing bitwise operations, no ISA growth.
60-bit half-tithi sets fit in signed 64-bit positive words. Categories
are collapsed on the host; mask membership emits all/none/mixed using
one SVM invocation per selected classical provider with evaluable raw
predicates. Triple conjunction uses the Cartesian product of marginal
admissible sets (safe overapproximation; correlated uncertainties may
remain underdetermined). No additional astronomy calls. Raw match
does not imply a complete activity judgement. No universal score
or weights imposed.

Run make classical-muhurta-test.
Final execution against committed JS/SVM sources in isolated harness:
6078 new assertions, including all 7*30*27 Viṣa combinations,
all 60 half-tithis, 27 nakshatras, seven weekdays, set-valued boundary
cases, source gating, per-rule comparisons, and shared Lagadha chart
reuse. Selected regressions: multi-rules 12956, multi-rule chart 51,
Atharvana 5499, Atharvana integration 19, shared-engine 40, birth-time
2014. Total 26657. Sample day 915/62, D9, nine selected provider IDs:
7 VM calls / 2467 instructions. Catalog-only and empty selections add
zero VM work. Host work not included in VM counts. SHA-256 harness
checked against standard abc vector; production uses node:crypto.
No production Node HTTP, native C/WASM, or full CI run.

## Source links

- https://vedicpupil.in/library/books/muhurta-martanda/chapter-1
- https://vedicpupil.in/library/books/muhurta-martanda/chapter-2
- https://indike.org/pramana/in.astro.muhurta.nibandha.laghu.muhurtadipaka-mahadeva
- https://indike.org/pramana/in.astro.muhurta.nibandha.pracina.vidyamadhaviya
- https://indike.org/pramana/in.astro.muhurta.nibandha.madhya.pascima.muhurtakalpadruma
- https://granthsanjeevani.com/jspui/handle/123456789/16456
- K.V. Sarma, Kerala School of Astronomy, bibliography p.153 and
  discussion of the distinct Padavi works (catalog evidence, not a
  computational reading).

## Six-work adapter expansion (28 December 2026)

Existing independent Mārtaṇḍa, Dīpaka, Kalpadruma, Mālā and two Padavī profiles are retained. `muhurta-darpana` is an explicit catalog-only research provider, not an alias of Vidyāmādhavīya. Its source pointer is a bibliographical comparison lead only; independent witness identity remains unresolved. The six named titles thus have seven selectable provider IDs because the Padavī witnesses remain separate. Pending fields execute no VM work.

Mārtaṇḍa 9.1/9.3 (https://vedicpupil.in/library/books/muhurta-martanda/chapter-9) adds `vedic_study_core_tithi`, a raw within-pakṣa membership test for ordinals 1, 8, 14, 15, activity `vedic_study` only. This is not a civil-day prohibition, a general study rule, or a complete anadhyāya decision; month-specific and adjacent-day conditions remain open. It uses the existing mask operator and automatic rule identity dependencies `tithi15`, `activity_id`.

Dīpaka 1.2/1.7 Siddha, Vārapravṛtti, Vāravelā, and day/night Kulika are explicitly pending with research notes; the source array is not replaced by a derived formula and the weekday policy is not silently switched. Existing solar Dagdha remains executable with explicit index basis. No new opcodes, astronomy provider changes, or SS changes. New test fixtures are added; execution of the suite is not claimed by this commit.

## Source extraction increment: Mārtaṇḍa and Dīpaka

Mārtaṇḍa adds 1.5 relative solar/lunar star exclusion (explicit 27-sector reconstruction), 3.5 naming tithi and weekday, 3.6 cradle star set, 3.7 ear-rite weekday, 8.5 ploughing tithi and weekday, and 8.7 dancing stars. These are raw historical classifications, not complete activity determinations. Relative angular uncertainty uses a conservative Cartesian product. VM jobs are chunked at 15 pairs.

Dīpaka adds independent 1.5 nakshatra grouping, 1.2 Siddha, 1.6–1.6-2 Krakaca, and 1.7 weekday boundary and raw Vāravelā/Kulika slot ordinals. The latter fields require explicit `ruleInputs.dipakaVara` (provider-scoped in multi mode): `{policy:'dipaka_vara_pravritti_1_7_scaled_span',axis:'model_day',source:'...',cycles:[{sunrise:'...',sunset:'...',next_sunrise:'...',weekday:0}, ...]}`. Two to eight contiguous observed cycles, rational times, weekday Sunday zero. Both spans and shifted-boundary monotonicity checked; physical interval identity checked if supplied. No extrapolation. The policy is provisional, not automatically selected. Shifted boundary offset = 19S/80−N/2; raw slot ordinals do not themselves assert physical interval ownership. Rule identity includes the distinct policy. No changes to SS or ISA.

Kalpadruma NAK 4/985 fol. 1v opening verse 3 is a new manuscript excerpt lead; uncertain reading stays pending. Mālā 1892 edition and Darpaṇa title ambiguity (Vidyāmādhava and Lālamaṇi) documented. Both Padavī versions still lack inspected full Sanskrit witnesses. No claim of complete verse coverage. New regression fixtures must be executed before release.

## Travel and activity extraction increment

Mārtaṇḍa 7.1/7.3 adds independent raw travel star match/exclusion sets, a core tithi exclusion, Śukla Pratipadā exclusion and the four necessary-journey exception stars. No direction or natal-star decision and no effective cancellation inferred. 1.2 adds the terminal four dark-fortnight instant indices as a provisional reading; 8.1–2 adds coronation weekday and clothing star/weekday subsets. See chapter 7 and 8 digital witnesses. The Lālamaṇi Darpaṇa 60-scan Jammu witness is now selected independently (Source Library catalog); no Sanskrit verse data yet activated. Full coverage remains outstanding. New fixtures appended to classical-muhurta tests.

## Completion loop and interval extraction

`make classical-completion` audits each selected witness, checks rule provenance and pending results, and runs the classical, solar Dagdha and new Mārtaṇḍa interval tests. `node tools/classical-completion.cjs --require-complete` exits nonzero until the source coverage ledger and pending fields meet the completion definition. This is a finite repeatable validation loop, not a source scraper or a background agent. The ledger does not assign invented reviewed-verse counts. The digital Mārtaṇḍa count of 162 differs from 12.2's 160; edition denominator needs collation.

Mārtaṇḍa 4.5 and 4.7–8 supply historical category partitions; 4.14 supplies eleven marriage star identities; 4.17 supplies a raw inclusive solar-relative fourteenth-star condition. 4.22–23 supplies a 27-element table and a 4/60 width of actual nakshatra transit. Supply `martandaNakshatraInterval` in ruleInputs with `start,end,index,frame,axis,source,eventsComplete:true`; no angular fraction is substituted for elapsed time. 11.2 uses the existing complete ingress count via `martandaLunation` with `start,end,axis,source,month_basis:'amanta',boundary_policy:'start_inclusive_end_exclusive',eventsComplete:true,ingresses:[...]`. Complex interval results do not emit scalar rule comparison identities yet. Both are raw provisional traditional classifications. No SS or ISA change.

## Architecture arithmetic and accuracy correction

Mārtaṇḍa 6.2, 6.7, 6.10–12 add source arithmetic on caller-declared `martandaHouse` inputs: two one-based letter-group ordinals, integer dimensions in a common named counting unit, explicit house-star ordinal, four Boolean hall flags, and explicit area/loss/syllable counts. No engineering or predictive interpretation; no automatic name-to-group, measurement conversion, zero-remainder ownership or compass mapping. For the star residue zero, preserve both vyaya candidates (0 for raw zero or 3 for ordinal 27). The house-star partition is [3,2,2,2] repeated three times, and hall code is 1 + a four-bit value. 6.5, 6.6, 6.20 and 5.1 add raw star/weekday/tithi subsets; 5.1 full planetary context remains uncertain. The prior 1.2 terminal-dark-tithi mask is withdrawn: zero-based monthly index 26 is dark Dvādaśī, not Trayodaśī, and four dinas must not be silently equated with four instantaneous tithi sectors. Kalpadruma NAK 4/985 fol. 1v verse 4 now preserves the first ten year names as catalog-excerpt metadata only. Source: https://vedicpupil.in/library/books/muhurta-martanda/chapter-6 and https://vedicpupil.in/library/books/muhurta-martanda/chapter-5 .

## Kalpadruma manuscript quotation and Mālā excerpt

NAK 4/985 fol. 50v3–51r7 contains a post-colophon quotation explicitly attributed to Śrīpati's Ratnamālā (not necessarily Viṭṭhala's authored text). Sewell and Dikshit, Indian Calendar p. 51 transcription, corroborates the current-Śaka arithmetic: q=floor((22Y+4291)/1875); raw=(Y+q) mod 60; one-based Prabhava ordinal=raw or 60 if zero. `quoted_ratnamala_year` requires `ruleInputs.kalpadrumaYear={policy:'ratnamala_quoted_current_saka',current_saka_year:'...',source:'...'}`. No year conversion, current epoch inference, physical Jupiter timing or application to SS. This is a catalog-excerpt provisional attributed rule; the distinct opening regional-year rule remains pending. Derived shifts: 1875 input years advance remainder by 37; 112500 input years preserve it. No claim of historic physical recurrence. Sources: manuscript catalogue and Sewell/Dikshit https://en.wikisource.org/wiki/Page:Sewell_Dikshit_The_Indian_Calendar_(1896)_proc.djvu/51 . Mālā BORI entry 926 preserves a textual four-factor list as metadata only. Kalpadruma BL and 2005 print acquisition leads added. Coverage remains incomplete.

## Dīpaka cyclic extraction increment

1.13 inclusive natal-to-current count: ordinal = ((current−natal+27) mod 27) mod 9 + 1; raw excluded ordinals 3,5,7. Requires caller natalNakshatra in matching sidereal frame. Solar-to-lunar inclusive count modulo 7 exposed as raw remainder for travel; commentary names Bhrama 3/6, Āḍala 0/2, but main verse and commentary differ in qualification, so no auspiciousness flag. 1.14 raw marriage star, Riktā and Viṣṭi predicates; 1.16 raw bridal-entry star, Riktā and weekday subsets. Continuous verse 45 horse diagram: solar-origin partitions 3,3,5,8,4,4; alternate horse-name origin not implemented. Source: Pramāṇa commentary and Sanskrit Wikisource 1937 edition transcription. Explicit 27-sector projection; no physical outcome assertions or full activity rules. Kerala 1952 edition identified as a candidate, not attributed to either Padavī witness yet. New cycle tests added to completion loop.

## Puruṣottama Padavī: attributed quotation increment

K. V. Sarma, *History of the Kerala School of Hindu Astronomy* (1972), p.153, explicitly identifies the 1952 C. K. Vasudeva Sharma edition with the 36-verse Puruṣottama work (IO 8070). The 1955 Kunnamkulam edition quoted by Tagare in Nārada Purāṇa 56.30 n.4 begins with the matching verse incipit; its attribution is provisional, and verse numbering is preserved separately (1955 v.1, Sarma v.2 incipit). Four explicit terms are represented by conventional half-open phase/half-tithi predicates: Riktā (4/9/14), Aṣṭamī (8), Viṣṭi (indices 7,14,...,56), sthira karaṇa (0,57,58,59). These are raw instant classifications with conservative uncertainty, not a claim about day-level ownership or a complete restriction. The 21-factor inventory follows the quoting editor's interpretation, not an independently collated critical reading. No regional boundary inferred. Source tier `secondary_quote_provisional`. Source links: https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=168 ; https://gpura.org/item/1952-muhurthapadavi ; https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html . Subrahmaṇya's 43-verse work is separate and remains catalog-only. Full primary-page extraction remains blocked. New regression suite is part of the completion loop.

## Mālā numeric vocabulary and independent Tārā correspondence

Kane, History of Dharmaśāstra V pp.701–703, quotes Raghunātha Mālā 1.17–26 from the Bhau Daji collection; Senani (2014) section 4 reproduces the passage. The opt-in `malaNumerals` policy `mala_quoted_word_numerals` implements a conservative normalized IAST lexical subset (`word_numeral_value`, input `token`) and explicit units-first decimal digit sequences (`word_digit_sequence`, input `tokens`). A caller literal digit 0–9 is distinguished from a source word; no disputed word-zero, unverified synonym, unsplit compound, or multi-digit lexical packing is inferred. These are source-specific mathematical notation tools, not electional rules. All source tiers remain secondary-quote provisional. Mārtaṇḍa 10.1 independently attests inclusive natal-star count modulo 9 and exclusion ordinals 3,5,7; both fields use supplied matching-frame `natalNakshatra`. No planetary vedha outcomes inferred. Sarma's conflicting 43/44 verse counts for Subrahmaṇya are explicitly unresolved. Peterson's Alwar Darpaṇa extract 544 identifies chapter 13; the Jammu witness remains separate. Sources: https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/ ; https://www.academia.edu/9326159/A_Comparison_of_Puranic_and_Other_Number_Representation_Systes ; https://vedicpupil.in/library/books/muhurta-martanda/chapter-10 ; https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf ; https://www.scribd.com/document/767861965/Catalogue-of-the-Sanskrit-Manuscripts-In . Full source coverage remains incomplete.

## Subrahmaṇya commentary chronogram and Darpaṇa acquisition queue

Sarma (1972) pp.61–62 gives the anonymous commentary's opening chronogram and interprets it as Kali day 1691994 (1531 CE). The independently attested Kaṭapayādi scheme applied to manually segmented vowel-bearing consonants v, dh, dh, y, dh, t, y returns units-first digits 4,9,9,1,9,6,1. The new `commentary_chronogram` is research-only: opt in through `ruleInputs.padaviChronogram={policy:'padavi_commentary_katapayadi',reading:'composition',source:'...'}`. The alternative `reading:'proposed_count'` decodes Sarma's proposed restoration vagha as 44; it is not an attested reading or a resolution of the conflicting 43/44 verse counts. No era conversion, automatic Sanskrit parsing, or electional predicates. The coverage gate now distinguishes explicitly tagged research-only fields and rejects unknown/nonpositive verse denominators even if a status is manually changed to complete. Darpaṇa's modern trade preview is retained only as translation-preview metadata, with new Jodhpur/Kota/Allahabad acquisition leads. Sources: https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=76 ; https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=169 ; https://historyofmaths.in/explainers/katapayadi/ ; https://sourcelibrary.org/book/muhurta-darpanam-lalmani-lalmani/chapter/10-chapter-on-auspicious-timing-for-trade-and-commerce?lang=nl ; https://jainqq.org/booktext/Catalogue_Of_Sanskrit_And_Prakrit_Manuscripts_Part_15_Romanized/018088 ; https://vmlt.in/ncc/26?page=101 . Full Sanskrit access remains blocked for the selected Darpaṇa and Subrahmaṇya witnesses.
