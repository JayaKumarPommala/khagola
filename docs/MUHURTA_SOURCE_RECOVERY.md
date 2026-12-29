# Muhurta source recovery and temporal extraction

## Scope

This pass adds seven executable mathematical fields (six new field IDs
plus one formerly pending field): one in Dīpaka, two in Mārtaṇḍa,
and four in Mālā. Also registers a separate EAP908 commentary profile
with three pending slots and no borrowed rules. Six work families,
nine active-corpus witness profiles; Vidyamadhaviya remains a separate
reference. No new SVM opcodes, contract versioning, astronomy model,
typed pipeline or universal electional judgement.

## Independently attested named-yoga windows

Dīpaka chapter 1, digital 1.11 root and Mahādeva commentary:
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/

Mārtaṇḍa 1.3 root and 1.2 first-half Parigha:
https://vedicpupil.in/library/books/muhurta-martanda/chapter-1

The digital Sanskrit gives different initial durations. In canonical
27-yoga order (zero-based), the six entries are:

| Yoga | Index | Dīpaka nāḍīs | Mārtaṇḍa nāḍīs |
|---|---:|---:|---:|
| Vishkambha | 0 | 3 | 3 |
| Atiganda | 5 | 9 | 6 |
| Shula | 8 | 5 | 5 |
| Ganda | 9 | 6 | 6 |
| Vyaghata | 12 | 9 | 9 |
| Vajra | 14 | 3 | 9 |

Both profiles include first half of Parigha (index 18). Dīpaka 1.11
also explicitly lists entire named Vyatipata and Vaidhriti, interpreted
here under the selected ordinary 27-fold sum convention. Mārtaṇḍa's
1.2 terms are not automatically identified with entire ordinary sectors;
its full_indices are not enabled. False is only nonmembership in the
implemented subset, not an assertion of overall suitability. Physical
declination pāta and SS research are not reopened.

The common muhurta-yoga-window.cjs evaluates the witness table
against a supplied exact enclosing transit. Explicit policy
ordinary_27_sum_fixed_60_ghati_day means a normalized nāḍī is
1/60 model day (consistent numerically with Lagadha native nadika),
fixed durations are n/60 day from start, first-half duration is half
the actual supplied transit. This is a declared reconstruction,
not a printed-collated interpretation or a model-generated event.
Validate index against sum (Sun+Moon) modulo 360 of the compatible
snapshot in 27 half-open sectors of 40/3 degrees. Angular errors
are conservatively summed. Require unique index, exact supplied
event times, same frame and axis, complete stream and source.
Outside transit or shorter transit than fixed window unavailable;
inconsistent unique index rejects. No angular-width substitution
for elapsed nāḍīs. Rule input identities use admitted index,
elapsed and span with policy, frame and event provenance.

Example, using a synthetic direct prepared context (not observed sky):
```js
const M=require('./runtime/classical-muhurta.cjs')
const r=M.create('muhurta-dipaka').evaluate({
 frame:'conventional_equal_sidereal',day:'1/8',day_axis:'model_day',
 longitudes:{sun:'0',moon:'201/3'}
},{
 fields:'yoga_initial_window',
 yogaTransit:{policy:'ordinary_27_sum_fixed_60_ghati_day',
 frame:'conventional_equal_sidereal',axis:'model_day',index:5,
 start:'0',end:'1',eventsComplete:true,source:'synthetic exact transit'}
})
```
Atiganda at 1/8 day matches Dīpaka's 9/60 and not Mārtaṇḍa's
6/60. Use the original Lagadha extension with the same provider-local
yogaTransit input when the events are actually supplied for the
astronomical snapshot. Both fields opt-in and source_based_reconstruction.

## Mārtaṇḍa 4.23 narrow waiver

Source: https://vedicpupil.in/library/books/muhurta-martanda/chapter-4
Moon in trine, setting, sky or fourth house is one of several Visha
cancellation conditions. Implement visha_moon_house_waiver_match,
raw membership [4,5,7,9,10] under the explicit whole-sign relative
house policy and marriage scope. It does not cancel a Visha window
automatically; other clauses, strength and bhava interpretation
remain pending. False is not proof cancellation is impossible.
Reuse the existing framed relativeHouse helper moved from Dipaka
to generic muhurta-operators without changing its computation.
No foreign profile is loaded for a shared house classification.

## Mālā digitized witness breakthrough

Internet Archive DLI item 2015.405996:
https://archive.org/details/in.ernet.dli.2015.405996
OCR:
https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt
The item lists 209 pages and Sanskrit. Header and commentary
colophon in OCR identify Raghunātha and Saundaryabodhini, but
archive author/date metadata and the 1892 catalogue edition are
not automatically equivalent. Direct PDF retrieval failed; no
printed image inspection or full transcription claimed.

Four new provisional fields, all explicitly opt-in and scoped to
the identified OCR reading:
- tithi_class: Tyajyatyajya chapter 2, passage between verses 2
  and 4, OCR lines 2401–2411. Five repeated classes explicitly
  explained.
- paksha_tithi_grade: same passage, groups of five. Bright
  lower/middle/upper, dark upper/middle/lower. Traditional labels.
- karana_nature: 2.48–49, OCR lines 2794–2817. First six movable
  categories preferred; Vishti distinct; fixed Kimstughna, Catuspada,
  Naga restricted, Shakuni conditionally favorable. Explicit
  conventional half-tithi indexing; no exception inferred.
- amritasiddhi_weekday_star: Amritasiddhi passage preceding
  sunya-rasi, OCR lines 2440–2447 (printed numbering to collate).
  Sunday-first canonical 27-star table [12,4,0,16,7,26,3],
  explicitly listed in the gloss. Uses enclosing sunrise convention
  under declared reconstruction, not Dīpaka shifted weekday.
  No automatic cancellation or empirical claim.

The witness-level legacy catalog tier remains for compatibility
with the original catalogue/secondary-quote inventory; the new
fields individually identify digital_transcription_provisional.
The source coverage record now reflects partial accessible OCR.
Default catalog fields still include pending/metadata and prior
research fields, but exclude new explicitly opt-in fields. Existing
numeral rules and their tiers unchanged. Full primary edition
collation and broader electional extraction remain necessary.

## Source acquisition and witness separation

- EAP1320/1/41/1 catalogue now reverified at
  https://searcharchives.bl.uk/catalog/040-004318759 . Images 3–70
  of mixed bundle, 35 verses reported, catalogue explicitly says
  incomplete text and some leaves broken. Set reported_verses:35,
  expected:null until a complete denominator is authenticated.
- EAP908/1/5/19: https://searcharchives.bl.uk/catalog/040-003724918
  and https://eap.bl.uk/archive-file/EAP908-1-5-19 . 179 TIFF images,
  Sanskrit in Malayalam script. Catalogue dates 14th century,
  dating and base text identity unverified. New independent
  padavi witness eap908, all pending, no VM work. Both direct EAP
  image viewer requests failed here; catalogue availability is not
  a claim of actual image transcription.
- Kalpadruma: 1935 print identified by
  https://indike.org/pramana/in.astro.muhurta.nibandha.madhya.pascima.muhurtakalpadruma
  (search index 22 kusumas, 825 passages, 7,926 words). Direct
  page inaccessible. Full scan/transcription and witness comparison
  remain required, not a source-not-located status.
- Mālā: OCR breakthrough above; known physical 1892 collation
  copy at Tokyo University of Foreign Studies Library,
  https://ci.nii.ac.jp/ncid/BB28249119 , call number I6/148/651646.
- Darpaṇa: candidate Jammu manuscript identified, Sanskrit page
  access failed. Witness identity remains pending, not merged
  with Vidyamadhaviya.
- Dīpaka and Mārtaṇḍa: located prints and partial digital readings;
  unresolved marriage/study, geometric order, remaining cancellation
  and dark-terminal civil-day ownership remain pending.

data/classical-completion.json now includes separate source_access,
blockers, next_action and status for each witness. Do not set
complete based on a known scan or successful tests.

## Verification

18 selected suites passed against commit 198a777 in the isolated
JavaScript/CommonJS harness using actual retrieved repository code,
SVM compiler/interpreter, simulated FS/module loading and SHA-256
checked against the known abc vector. 102 retrieved source files.
New suite 1,958 assertions (1,298 named yoga, 319 Mālā, 290 waiver,
51 source status and catalogue guards). Architecture 420 (+15).
All previous 17 suites passed. Total 91,557 = 89,584 + 1,958 + 15.
Source audit executed and returned complete:false. Counts:
141 executable, 10 metadata, 31 pending = 182 registered across
the six families and nine witnesses. 134 + 7 executable; 29 - 1
promoted Mārtaṇḍa pending field + 3 EAP908 pending = 31.
These are not authenticated verse counts.

Native Node v22.16.0 available; git ls-remote to GitHub failed DNS.
Native checkout, cold-loading verification, production CI, HTTP,
C/WASM and printed-edition collation not claimed. Reproduce with
make muhurta-source-recovery-test and make classical-completion
on a real checkout. SS remains parked.

## Follow-up provenance audit

Use only the actual Internet Archive DLI item and full-text OCR link
for the four new Mala electional fields; unrelated visual/search
results are not evidence. The DLI catalogue reports 1806 (calendar
era not established), 209 scan pages, Sanskrit, OCR-detected
Devanagari, and Bharatiya Vidya Bhavan Library Mumbai as source.
The OCR preface suggests Ramachandra but cannot authenticate editor
or edition. Its text ends at printed page 214 in the commentary on
closing verse 67; the OCR is incomplete, and physical scan completeness
is unknown. Do not equate 209 scans with 209 printed pages. The 1892
Nirnaya Sagar edition is independently catalogued at Tokyo (2,218 p.)
and Deccan College Pune (15,218 p., accession 025268, PDF catalogue
record https://virasat.dcpune.ac.in/jspui/handle/123456789/51141).
Neither the DLI PDF nor Pune direct page was retrieved for visual
collation. No confirmed edition equivalence or different recension.

The existing Mala family profile now has distinct source-witness
keys dli_2015_405996, nirnayasagara_1892, mumbai_ms_00000322 and
kane_bhau_daji_excerpt. The four fields individually identify the
DLI key and web OCR line locators. These are distinct evidence
records, not additional independently selectable runtime profiles.
Do not interpret the legacy manifest edition label as a claim
that the four OCR rules belong to the Mumbai manuscript. If an
independently authenticated variant is obtained, give it a separate
runtime witness profile before exposing conflicting rules.

Web OCR lines 2401–2411: repeated Nanda/Bhadra/Jaya/Rikta/Purna
class pattern (T-1) mod 5 and bright/dark five-tithi groups.
Normalized grade vocabulary adhama, madhyama, shreshtha; OCR
root numeral and words damaged. Lines 2794–2801: verse 48
six movable types, Vishti, three restricted fixed types and
conditionally favorable Shakuni; conventional sector placement
is computational reconstruction. Lines 2445–2447: seven Amritasiddhi
pairs; per-edge evidence notes in profile distinguish legible
star names from restored readings. Monday Mrgashirsha and Wednesday
Anuradha especially need print collation. Root's Mrga and Mitra
support these normalizations but are not independent witnesses.
All four remain digital_transcription_provisional.

Mārtaṇḍa 4.23 waiver uses Moon's whole-sign house counted from
current ascendant, never natal sign or nakshatra. The digital
compound names trines, setting, sky and fourth; allocation of
the clause to Moon rather than Lagna lord still requires commentary
collation. Existing field is an opt-in candidate predicate, not
authenticated cancellation. No numerical rule change in this audit.

Field accounting: Dīpaka yoga_initial_window +1 registered/executable;
Mārtaṇḍa yoga_initial_ghati promoted from pending and
visha_moon_house_waiver_match newly registered; Mālā +4; EAP908
+3 pending. Total 182 = 141 executable + 10 metadata + 31 pending.
The 18th suite is tests/muhurta-source-recovery.cjs. Previous
91,557 assertions remain reported harness results; no new runtime
regression or printed collation executed in this provenance-only
follow-up. Strict completion remains false.
