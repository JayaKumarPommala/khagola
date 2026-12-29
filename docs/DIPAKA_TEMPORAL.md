# Dīpaka temporal, Pañcaka and additional cyclic subsets

Nine opt-in fields extend the existing Lagadha-backed Muhurta Shastra
engine. No changes to astronomy, SVM instructions, shared evaluator
arithmetic or contract versioning. The dedicated temporal adapter uses
existing exact rational functions and the Dīpaka weekday adapter;
mask and relative-cycle fields use existing generic operators.

## Digital evidence

Chapter 1 (Mahādeva's commentary):
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/
Chapter 2 (search-indexed 2.47, 2.48, 2.48.p1; direct chapter open failed):
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/
No new printed-edition collation. Treat digital passage numbering,
commentary, embedded attributed quotes and root verses separately.

## Horā (1.7)

The commentary specifies 2.5 ghaṭikās and 24 horās from weekday
commencement, and quotes Śrīpati Ratnamālā 3.23 for the planet order:
Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars.
The first is the weekday lord. With zero-based weekday w (Sunday=0)
and slot h (0..23), the index in that order is (3*w+h) mod 7.
24 mod 7=3 gives the next weekday lord after 24 slots.

With a normalized 60-ghaṭikā day, width=1/24 day. The explicit
horaPolicy is 'fixed_60_ghati_day_from_dipaka_vara'. The existing
dipakaVara events and shifted-weekday policy are required.
If consecutive shifted boundaries are not exactly one normalized
day apart, return unavailable; no unequal hours, silent rescaling
or extra slot. Half-open interval ownership. The source distinguishes
Moon/Mercury/Jupiter/Venus as preferred and the remaining three as
ordinary; these are traditional labels, not predictions.

## Pañcaka (1.10, 1.10-2)

Mahādeva's gloss uses elapsed lunar days from the start of the month
plus the ascendant number, divided by nine. Do not import the distinct
four-factor tithi/weekday/nakshatra/lagna formula.

R=(completed_tithis + lagna_ordinal) mod 9.
0,3,5,7 none; 1 mrtyu; 2 vahni; 4 raja; 6 chora; 8 roga.
The gloss explicitly gives six for chora. Indexing and month-start
ownership are explicit caller conventions, not separately printed
collated. Input dipakaPancaka requires policy
'completed_month_tithis_plus_one_based_lagna', month_basis amanta or
purnimanta, completed_tithis 0..29, lagna_ordinal 1..12, matching
sidereal frame, independent tithi_source and lagna_source. If a
canonical phase is present, verify the count against its unique
monthly tithi index (add 15 modulo 30 for the declared dark-start
purnimanta convention). If phase is absent, count is caller-attested.
Uncertain phase does not yield a forced count. No independent
ascendant computation or month conversion claimed.

Separate category and activity exclusion fields. The source gives
specific activity assignments: marriage 1, house_building 2,
service 4, travel 6, vow 8. Unknown or missing activity returns
unavailable for the activity predicate, not a universal false.
Category labels carry no predictions of death, illness or theft.

## Nakshatra Gaṇḍānta (1.20)

The commentary gives the last two ghaṭikās of Āśleṣā, Jyeṣṭhā, Revatī
and first two of Maghā, Mūla, Aśvinī. Using an explicitly normalized
60-ghaṭikā day, each side is 1/30 day (48 minutes); the joined window
is 1/15 day (96 minutes) if consecutive exact events meet. This is
time relative to a transit, not a fixed angular window.

Input dipakaGandanta requires policy
'fixed_60_ghati_day_exact_star_transit', same snapshot axis and
frame, convention 'equal_sidereal_27_no_abhijit_v1', index, start/end,
nonempty source, eventsComplete:true, and zero supplied event-error
bounds. Enclosing interval is half-open. Current canonical star must
be unique and match the supplied transit. No event is manufactured.
At an ending star use [end-1/30,end); at a starting star use
[start,start+1/30). In a nonjunction star the raw predicate is false.
Nonzero event error, missing or non-enclosing transit, unresolvable
current star or insufficient transit duration returns unavailable.
The separate quoted tithi/rashi Gaṇḍānta in 1.20-2 is unresolved.

## Other raw classifications

2.47 well digging: within-pakṣa exclusions 4,8,9,12,14;
Monday, Wednesday, Thursday; nine unambiguous stars (Hasta, four
fixed, Puṣya, Anurādhā, Dhaniṣṭhā and Śatabhiṣaj). The first root
Maitra versus commentary Paitra/Maghā is inconsistent in the digital
reading; Maghā is not in the core table. A false core match does not
resolve the disputed entry. Other calendrical/planetary conditions
and well direction cakra remain pending.

2.48 tree planting: Puṣya, four soft stars, four fixed stars,
Aśvinī, Śatabhiṣaj, Viśākhā, Mūla, Hasta (14 total).
Traditional star membership only, not practical construction,
water or agriculture advice.

2.48.p1 supplementary passage attributes a Taḍāga cakra to
Brahmayāmala. Counts: eight directions of two each, five central,
six channel = 27. The opt-in quoted_tadaga_sector is explicitly a
candidate reconstruction of inclusive solar-origin counting in the
east-first direction order of the outcome list, then center and
channel. It is NOT asserted as Mahādeva's root rule or as evidence
of the separate well cakra's order. No water predictions or inferred
geographical locations. Its source tier is source_based_reconstruction.

## API

Use the existing Lagadha.muhurta selector with id:'dipaka', explicit
fields and the options described above. The remaining star/weekday/
tithi rules use ruleContext.activity (well_digging, tree_planting,
pond_rite). All nine fields are opt_in:true; fields:'all' includes
them with ordinary availability guards. Existing default selections
are unchanged. Comparison identities scope the elapsed count and
lagna, activity, weekday and horā slot, or exact relative transit
position; source-specific policy and provenance remain separate.

## Verification and remaining work

Ten selected suites passed at 5e754f2 in the isolated JS/CommonJS/SVM
harness using actual retrieved repository source and simulated FS,
module loading and SHA-256 (checked against the abc vector).
New temporal suite: 5801 assertions (1018 horā, 2557 Pañcaka,
653 Gaṇḍānta, 91 well/tree, 1458 quoted pond cycle, 24 integration).
Architecture suite 330 (19 extra manifest assertions); existing
activity 1781, Ghata/Vedha/Abhijit 4633, extension 37, windows 25425,
cycles 3095, classical 8162, solar Dagdha 2936, shared engine 40.
Total 52240. Native Node v22.16.0 exists; git ls-remote again
failed DNS resolution. Native repository tests, CI, HTTP, C/WASM
and printed-page collation not claimed.

Dīpaka profile 55 fields, two pending umbrella fields. This is not
57-root-verse coverage or a complete electional judgement. Still
pending: full verse mapping and printed collation, well-cakra
order, quoted tithi/rashi Gaṇḍānta, comprehensive marriage/study
and planetary/month conditions. SS and other parked work unchanged.

## Accounting and source clarification (follow-up audit)

The 44,609-assertion baseline preceded the activity extraction round.
Commit e6c398b added 1,781 activity assertions and 30 manifest checks,
giving 46,420. This temporal round adds 5,801 and 19 manifest checks:
46,420 + 5,801 + 19 = 52,240. These are previously reported isolated
harness results, not a fresh test run. The field history is 26 initial
+ 6 Ghata/Vedha/Abhijit + 14 activity + 9 temporal = 55: 52 executable
fields, 1 metadata field (travel_bhrama_adala_labels) and 2 pending
umbrellas (marriage_rules, study_rules). Executable includes candidate
and opt-in reconstructions, not authenticated verse coverage.

Reopened chapter 1, 1.10 root and Mahadeva commentary. The root
transcription is damaged, but the commentary explicitly enumerates
the four non-Pancaka remainders 0,3,5,7 and the five categories
1,2,4,6,8, including an explicit six for Cora. Ordinary modulo nine
with zero remainder is correct. The month-start expression specifies
elapsed tithis from month commencement, without independently resolving
the month convention: amanta is bright-start after new moon, purnimanta
is dark-start after full moon. Neither is a solar-sign month in this
adapter. One-based Lagna ordinal and completed-tithi ownership are
declared computational interpretations, not printed-collated facts.

Reopened chapter 2 digital passage 2.47, root and commentary, and 2.48
root via indexed Sanskrit. All four well/tree fields are already
tagged digital_transcription_provisional in the witness-local profile.
The 2.47 tithi and weekday subsets are directly supported by root and
gloss; the root's repeated Maitra (Anuradha) contrasts with the
commentary's first Paitra (Magha), then Maitra. The nine-star core
retains only unambiguous shared membership; Magha is not adjudicated.
The 2.48 tree-star list is present in the root, with group expansion
in the adapter. Neither comes from 2.48.p1's supplementary Brahmayamala
quotation. That quote's pond partition is eight separate groups of
two stars each (east-first direction order reconstructed from its
outcome list), then five center and six channel:
[2,2,2,2,2,2,2,2,5,6]. It is not [8,8,5,6] as a sector sequence.
The order and mapping remain reconstruction, not a collated diagram.

Horā anchors on DV.resolve using the exact same
dipaka_vara_pravritti_1_7_scaled_span policy as Ghata vara. Lagadha's
native metrology (lagadha-catalog.json, unit nadika, and
lagadha-rules.kha mode 1) defines a nadika as 1/60 civil day. This
matches the normalized Dīpaka ghaṭikā interpretation; 5/2 units =
1/24 day. The Dīpaka adapter uses that exact rational directly, not
a runtime call to Lagadha.metrology. Equating these units for this
calculation is a declared convention, not proof of universal historical
metrological identity. The current exact guard checks the duration
between successive *shifted weekday commencement* boundaries equals
one day. It does not independently require the physical sunrise-to-
sunrise interval to equal one day. A nonunit physical cycle can in
principle have a unit shifted interval. No Horā duration is silently
rescaled. The normalized day is model time, not certification of a
physical ephemeris. A separate physical-span guard would be an additional
policy, not a claim about current behavior.

Gaṇḍānta returns star_index, side and the exact window; those identify
the corresponding junction unambiguously within this profile. An
additional explicit junction name would be a convenience, not a
different mathematical rule. No code, profile, SVM, or test changes
made in this follow-up; printed collation and native test execution
remain outstanding.
