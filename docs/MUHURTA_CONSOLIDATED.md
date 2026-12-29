# Consolidated Muhurta Shastra extraction and completion audit

## Scope and result

This pass continues the Lagadha-backed Muhurta Shastra engine and covers
the active six work families. It implements 31 further mathematical fields
and one descriptive quotation field in Dīpaka, and resolves the existing
Mārtaṇḍa day_night_muhurta slot. No new SVM opcode, astronomical model,
contract version management, cross-witness rule borrowing or dependency
pipeline. All new computations are opt-in; previous defaults are preserved.
Mathematical testing is not textual authentication. The corpus audit returns
complete:false. Do not label the corpus or Dīpaka as complete.

## Dīpaka: evidence and new fields

Source A: Mahādeva/Mohanabodhinī, chapter 1, digital witness
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/
Source B: 1937 edition OCR (continuous numbering)
https://sa.wikisource.org/wiki/मुहूर्तदीपकः

The direct chapter 2 digital page and printed PDF file page failed to open
in this pass; the readable continuous OCR and chapter 1 transcription
were used. No printed collation is claimed. Continuous root-verse numbers,
digital passage numbers, commentary and embedded quotations remain separate.

| Passage | Implemented subset | New field count |
|---|---|---:|
| 1.4–2 | nakshatra_deity: 27 canonical labels; Abhijit/Vidhi omitted, not projected | 1 |
| 1.5 | weekday_nature: seven labels, explicit shifted weekday | 1 |
| 1.6 | weekday_star_pair_exclusion: two stars per weekday, Saturday uses the gloss's Asadha pair; damaged three-star table not activated | 1 |
| 1.8 | vishti_karana_raw: eight half-tithi sectors; no body-part timing inferred | 1 |
| 1.14–15 | seven marriage planet-specific house restrictions | 7 |
| continuous 26 | Moon and Venus house predicates; five named months | 3 |
| continuous 47 | well-digging named month set | 1 |
| continuous 24 | ear-piercing month exclusion core and nine-star set | 2 |
| continuous 23 | first-feeding star, weekday and tithi subsets | 3 |
| continuous 27 | independent archery-study star exclusion | 1 |
| continuous 28 | clothing core star, weekday and Riktā subsets | 3 |
| 1.22 | Choula star, weekday and tithi core subsets | 3 |
| continuous 25 | jewellery cakra labels: 3+5+3+2+7+2+1+3+1=27 | 1 |
| continuous 55 | four mandala groups projected to 7+7+6+7=27, omit Abhijit in Indra group | 1 |
| continuous 48 | first two well-cakra groups: center and east, three each | 2 |
| 1.16 commentary | quoted Dipotsava bridal-return waiver factor inventory | 1 metadata |
| Total | 31 executable + 1 metadata | 32 |

All tables live in the Dīpaka witness profile, not the generic engine.
Rule-specific verses, digital provenance and interpretation notes are
recorded there. Candidate projections remain explicitly provisional.
No traditional restriction is an empirically established prediction
of outcomes or practical advice for marriage, education, building,
water or agriculture.

## House and named month input conventions

A new reusable relativeHouses(a,b) operator calculates one-based house
((body_sign - ascendant_sign + 12) mod 12)+1, across admissible sets
of both signs. It is host integer arithmetic and uses the existing
membership SVM for each raw predicate. The Cartesian enclosure is
conservative for correlated angular errors. The rule consumes the
existing immutable snapshot longitudes, including an independently
supplied or supported computed ascendant. No planetary or ascendant
position is manufactured.

Select housePolicy:'whole_sign_relative_from_declared_ascendant'
in the Dipaka module inputs. Sun/Moon use existing framed luminary
longitudes; other planets require known longitude and nonempty source,
with mean/rotor sources refused by the existing style of conservative
source guard. The regex guard does not independently prove physical
ephemeris accuracy. Missing Lagna or body, incompatible frame,
uncertain signs, and policy selection are respected. No global
marriage judgment, Lagna lord, nodes, Kartari, Navamsa or exceptions
inferred from the seven individual masks.

For month rules, lunarMonth:{name:'phalguna',basis:'amanta',source:...}
is an explicit caller-attested lunar month classification. Allowed
bases amanta and purnimanta; names (Chaitra-first, ASCII API spelling):
chaitra, vaishakha, jyeshtha, ashadha, shravana, bhadrapada, ashvina,
kartika, margashirsha, pausha, magha, phalguna. Do not equate named
lunar month to solar sign or Gregorian month; separate adhika/kshaya
and ownership rules remain unresolved. Raw name predicates are not
a complete calendar. No new cross-tradition data flow.

Example:
```js
const L = require('./runtime/lagadha.cjs')
const result = L.muhurta({
 day:'915/62',
 frame:'sidereal',
 longitudes:{lagna:'0',venus:'180'},
 modules:[{id:'dipaka',
  fields:['marriage_venus_house_exclusion','marriage_moon_house_exclusion'],
  inputs:{housePolicy:'whole_sign_relative_from_declared_ascendant'}}],
 ruleContext:{activity:{id:'marriage'},ruleIdentities:true}
})
```
Synthetic example; input longitude evidence is caller supplied.
Rule identities include house convention, relevant admitted house
sets and source diagnostics; month basis and source remain separate.

## Well cakra and marriage/study caveats

Continuous 48 gives groups of three counted from the Sun's star,
starting with center and Indra's/east direction. The source wording
does not independently establish a full ordered 9-group mapping
in the available OCR. Implement only the two partial membership
predicates under inclusive solar-origin reconstruction; no inferred
seven-direction order, no import from the attributed Taḍāga graph.
The earlier 2.47 nine-star core retains Anuradha and excludes the
disputed Magha from that core only.

The Dīpotsava bridal return quotation reports a scoped exception
to Venus/Jupiter doṣa and Tara/Candra strength considerations under
local custom. It is metadata, NOT an automatic cancellation.
Continuous 27 preceding-day anadhyāya clause needs ownership
and quoted-list collation. The archery rule does not resolve it.
Both marriage_rules and study_rules remain pending umbrella fields.
Printed weekday Ghata alignment, Pañcaśalākā plate and Abhijit
temporal/angular interpretation remain unresolved. No claim of
complete coverage of the 57 original verses.

## Mārtaṇḍa 2.4

https://vedicpupil.in/library/books/muhurta-martanda/chapter-2
Sanskrit verse 2.4 enumerates fifteen day and fifteen night fractions
and corresponding deity labels. The existing day_night_muhurta field
is now opt-in executable with two independent 15-element tables.
Reuses rule-geometry.proportional on supplied exact physical
sunrise/sunset/next sunrise, not Dīpaka's shifted weekday. The source's
Abhijit daytime slot is not the angular Abhijit overlay.
Day/night and each interval own [start,end); sunrise cycle bounds and
source are validated, supplied nonzero event errors return unavailable.
Require martandaDayNight:{policy:'proportional_day_night_15',
axis:'model_day',start:'0',sunset:'1/2',end:'1',eventsComplete:true,
source:'caller supplied exact events'}. Return part, ordinal, exact
boundaries and deity label. No local events invented.

## Completion audit by work family

Counts below are the actual selected-profile audit after the new
fields. Includes computational reconstructions and earlier research
operators; not verse counts.

| Work family / witness | Executable | Metadata | Pending | Textual status |
|---|---:|---:|---:|---|
| Dīpaka | 83 | 2 | 2 | partial; 57 root verses not fully mapped/authenticated |
| Mārtaṇḍa | 43 | 0 | 3 | partial; 160/162 count and printed commentary collation |
| Padavī Puruṣottama | 4 | 1 | 3 | secondary quotation; 1952 full scan inaccessible |
| Padavī Subrahmaṇya | 1 | 1 | 3 | research-only chronogram, 43/44 verse identity pending |
| Padavī EAP1320 | 0 | 0 | 3 | catalog only; 35-verse manuscript not transcribed |
| Kalpadruma | 1 | 1 | 4 | attributed quotation; full text inaccessible |
| Mālā | 2 | 2 | 4 | secondary numeral extracts, primary electional text unavailable |
| Darpaṇa (Lālamaṇi) | 0 | 3 | 7 | catalog/preview, Sanskrit pages unavailable |

Rechecked access: Padavī 1952 Kerala archive PDF and the Pramana
Kalpadruma page did not open. Mālā catalog manuscript link and
Lālamaṇi's Source Library pages also did not open. Search-indexed
metadata provides acquisition leads, not sufficient numerical
rules. All those profiles remain independently scoped; no invented
rules added. Required to close: readable source copies and explicit
verse-to-field/quotation mapping, printed collation of the disputed
passages, and native regression execution. No second architectural
redesign needed. Comparative reference providers remain separate;
SS and the other parked research remain parked.

## Regression and accounting

Commit d2d3168: 17 selected suites passed in the isolated JS/CommonJS
harness, using 99 retrieved repository source files, real repository
compiler and SVM interpreter, simulated filesystem/module loading,
and SHA-256 checked against the known abc vector. Actual Node
v22.16.0 is present, but git ls-remote again failed DNS resolution;
no native checkout, native cold-loading, C/WASM, HTTP or production
CI claim. The completion audit itself executed and returned false.

New consolidated tests 5,415: 313 classifications, 1,305 houses,
84 months, 246 activity tables, 2,189 cycles, 1,204 Martanda
physical slots, 74 integration. Expanded architecture checks 405
(previously 330, +75).
Prior suites: temporal 5,801; activities 1,781; Ghata/Vedha/Abhijit
4,633; extension 37; windows 25,425; cycles 3,095; classical
8,162; solar Dagdha 2,936; shared engine 40.
Additional corpus suites in this broader run: Martanda intervals
221, Martanda house 3,191, Kalpadruma quoted arithmetic 22,512,
Padavi quoted lunar rules 1,282, Mala numeral checks 3,599,
Padavi chronogram 1,049. Total 89,584.
Relative to the earlier 52,240 selected-suite baseline: +5,415 new,
+75 manifest checks, +31,854 from the additional corpus suites.
The latter are not all newly authored assertions.
A stale Padavi test expected every Subrahmanya result to be pending,
despite the already present independent metadata and gated
chronogram. It was corrected to assert pending calendar/activity
fields, no borrowed Puruṣottama predicates and the independent
metadata and unavailable-without-input research result. The full
selected rerun passed. No runtime rule changes to Padavi.

Use make muhurta-consolidated-test for the new suite, make
classical-completion for the source inventory and corpus tests,
and make muhurta-completion-check for the strict completion gate.
The strict gate currently intentionally fails until the real source
coverage requirements are satisfied.
