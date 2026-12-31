# Second consolidated Muhūrta source batch

Prior active baseline 8928379422b30d295869d2e4836365abd925a68d: 291 executable / 332 registered fields,
34 judgments, 200 distinct activity-role fields, 46 plans, 31 suites,
292,564 assertions.

Runtime/test candidate 67c3b82547124d54f871d71bf9f748ff7000f681: 20 additional executable fields
(one pending tithi field promoted, 19 new executable fields, one new
pending civil-day field), two named judgments and twenty new distinct
activity roles. All 31 suites passed: 307,961 assertions, 156 pinned
Git blobs verified, zero failures. Isolated reconstructed CommonJS/SVM
harness using actual retrieved compiler/runtime/interpreter, simulated
filesystem/assert/crypto; no native Node or production CI execution.

## Evidence and scope

### mala_2_19_21_independent_ghata_vectors

mala_deccan_025268; 2.19–21 root and commentary, printed pages
32 / PDF pages 63.

Mala's Ghata-candra sequence differs from the active Dipaka vector. The Mala root/gloss Shata=Shatataraka gives Shatabhishaj for Libra natal sign, whereas the active Dipaka star table gives Purvashada. These are independently stored witness readings, not harmonized. Weekday and tithi vectors agree with the active Dipaka tables but retain separate identity and weekday convention. 2.21 identifies journey etc.; raw subsets only, not universal prohibition.

Fields/judgments:
- ghata_candra
- ghata_vara
- ghata_nakshatra
- ghata_tithi

### mala_2_14_18_24_shunya_and_contextual_pairs

mala_deccan_025268; 2.14–18, 2.24 root and commentary, printed pages
30, 31, 33, 34 / PDF pages 61, 62, 64, 65.

Month Rashi designation is categorical only, not an assumed Lagna or natal rule. Both-paksha and distinct-paksha month tithis retained; Ashvina one Shunya star and Pausha three preserved. 2.24 lists odd tithis 1 through 13 in both pakshas; no restriction inferred for unlisted tithis. 2.18 maps Saturday/Rohini to travel, Thursday/Pushya to marriage, Tuesday/Ashvini to house entry. Other activity ids not silently aliased. No lunar-month ownership inferred or automatic Krakaca relief.

Fields/judgments:
- shunya_month_rashi
- shunya_month_tithi_exclusion
- shunya_month_nakshatra_exclusion
- shunya_tithi_lagna_exclusion
- activity_weekday_star_exclusion

### martanda_tyajya_1_dark_terminal_tithi_core

martanda_1897; Tyajya 1 root and commentary (digital 1.2), printed pages
2, 3 / PDF pages 8, 9.

Commentary explicitly gives krsnatrayodasyadi-pratipadantam, dark Trayodashi through following bright Pratipad. Promoted existing dark_terminal_tithi_exclusion as opt-in instantaneous tithi core {0,27,28,29}, not earlier erroneous {26,27,28,29}. Civil-day ownership remains separately pending in dark_terminal_civil_day_exclusion. This is not complete civil-day timing.

Fields/judgments:
- dark_terminal_tithi_exclusion
- dark_terminal_civil_day_exclusion

### martanda_4_32_shuddhi_and_geometric_hora

martanda_1897; Marriage 32 root and commentary, printed pages
64, 65 / PDF pages 70, 71.

Own sign/D9 lord contact OR reciprocal occupancy OR reciprocal aspects; repeat same lord uses one position. Asta uses seventh of D1 and D9, separate support. Full/nonzero sign aspect is explicitly selected, not silently settled by verse. Positive traditional support labels only; no adverse outcome inferred from failure of this selected subset. Horā computed by 15-degree sectors of wrapped Lagna minus Sun, weekday lord sequence, not a fixed civil-time division; Hora valence and complete Bala unresolved.

Fields/judgments:
- marriage_udaya_shuddhi_support
- marriage_asta_shuddhi_support
- marriage_geometric_hora_lord
- marriage_udaya_shuddhi_view
- marriage_asta_shuddhi_view

### dipaka_26_57_rite_placements

dipaka_1937; Continuous 26, 57 root and commentary; 27 selected study collation, printed pages
29, 30, 57 / PDF pages 29, 30, 57.

26 gloss gives Sun/Mars/Saturn/Rahu/Moon in Lagna and all grahas in eighth; current selected subset adds five classical missing subjects and Rahu, while Moon/Venus prior fields remain. Ketu extension and strong benefic Navamsa not inferred. 57 commentary names Annaprashana and Sun Dhanu/Mina or southern course and Jupiter Simha; only two sign restrictions activated, other state/region clauses remain. 27 current tithi core corroborated; purvatithiyuta does not establish a previous civil-day interval.

Fields/judgments:
- upanayana_sun_house_exclusion
- upanayana_mars_house_exclusion
- upanayana_saturn_house_exclusion
- upanayana_mercury_house_exclusion
- upanayana_jupiter_house_exclusion
- upanayana_rahu_house_exclusion
- annaprashana_solar_dhanu_mina_exclusion
- annaprashana_jupiter_leo_exclusion


The uploaded 1892 Deccan Mālā copy (accession 025268), 1897
Mārtaṇḍa and 1937 Dīpaka print were inspected at the specified
pages. No source outside its witness supplies the textual judgment.
No claim that all chapters have been extracted or fully collated.
No new SVM opcode, no SS changes.

## Important Mālā Ghāta differences

Aries-first zero-based vectors:

Mala Candra: 0,5,10,4,9,2,8,1,11,4,8,10
Active Dipaka Candra: 0,4,8,1,5,9,2,6,3,7,10,11
Mala Vara: 0,6,1,3,6,6,4,5,5,2,4,5
Mala Nakshatra: 9,12,14,16,18,21,23,26,1,3,5,8

The two current provider tables are not silently harmonized.
Mala's 2.21 gloss identifies Shata as Shatataraka. Current
Dipaka's Libra row is Purvashada; separate comparison evidence,
not a correction of that witness. Mālā uses enclosing sunrise
weekday; Dīpaka retains its own shifted weekday and explicit
Ghāta candidate policy. Mala 2.20 Ghata tithi is corroborated
by the 1892 print but the earlier DLI evidence identity remains.

## Mālā Śūnya tables

Chaitra-first, same month order as lunarMonth. Tithis use
one-based within each fortnight, internally monthly 0..29.

| Month | Rashi label | Bright tithis | Dark tithis | Nakshatras |
|---|---|---|---|---|
| Chaitra | Kumbha | 8,9 | 8,9 | Rohini, Ashvini |
| Vaishakha | Mina | 12 | 12 | Svati, Citra |
| Jyeshtha | Vrshabha | 13 | 14 | Uttarashada, Pushya |
| Ashadha | Mithuna | 7 | 6 | Purvaphalguni, Dhanishtha |
| Shravana | Mesha | 2,3 | 2,3 | Shravana, Uttarashada |
| Bhadrapada | Kanya | 1,2 | 1,2 | Shatabhishaj, Revati |
| Ashvina | Vrshchika | 10,11 | 10,11 | Purvabhadrapada |
| Kartika | Tula | 14 | 5 | Krittika, Magha |
| Margashirsha | Dhanu | 7,8 | 7,8 | Citra, Vishakha |
| Pausha | Karka | 4,5 | 4,5 | Hasta, Ardra, Ashvini |
| Magha | Makara | 6 | 5 | Mula, Shravana |
| Phalguna | Simha | 3 | 4 | Jyeshtha, Bharani |

Month source must be explicitly declared; this table is not
itself a month-ownership calculation. Rashi is a categorical label
only; no current Lagna, natal sign or Moon interpretation selected.
The generic indexed-set membership operator uses the existing
SVM membership program, not a new opcode. Lagna signs are
witness-scoped exact classifications, not improperly cached as
Moon/Sun signs. 2.24 odd-tithi pairs are as documented in profile.
2.18 contextual raw combinations are exactly three selected
activity ids. Unlisted ids have no listed combination in this
specific field; no complete suitability inferred.

## Marriage 32 policies

```js
martandaMarriage32:{
 policy:'martanda_4_32_sign_lord_relations',
 aspect_policy:'martanda_4_34_full_sign_aspect',
 source:'explicit selected source reconstruction'
},
martandaGeometricHora:{
 policy:'martanda_4_32_lagna_minus_sun_geometric',
 source:'explicit selected source reconstruction'
}
```

Alternatively explicit nonzero aspect policy; no default fraction.
D1/D9 cells preserve geometric joint membership. A repeated lord
has one sign within each admitted branch. Distinct bodies'
admitted signs combined conservatively. Missing relevant lord
position gives unavailable; different admitted outcomes
underdetermined. Support for Lagna versus seventh remains
independent. Optional judgmentInputs:
{marriage_shuddhi32_view:'selected'}. Neither support clears
any other restriction. Positive traditional Phala is a source
label, not an empirical forecast; negative selected support
does not assert a traditional adverse event.

Geometric Hora uses
k=floor(((Lagna-Sun) mod 360)/15), zero-based 0..23,
and rotates the Sun/Venus/Mercury/Moon/Saturn/Jupiter/Mars
sequence starting at the supplied enclosing weekday lord.
Error interval is conservatively the sum of the Sun and Lagna
angular error bounds. No civil-hour computation or Hora valence
inferred. Source permits a separate further study of weekday
and Hora nature. Hora is an activity classification, not a
duplicate restriction. No planetary strength score.

## Verification

Existing tests/muhurta-source-batch.cjs expanded from 7,210 to
22,454 (+15,244):
- Mala full Ghata: 559
- Mala Shunya: 1,757
- Mala contextual weekday-star: 758
- Dark terminal: 33
- Dipaka rite placements: 890
- Martanda Shuddhi: 5,189
- Martanda geometric Hora: 6,051
- integration: 7

Activity knowledge 2,389 -> 2,486 (+97);
architecture 824 -> 880 (+56).
The existing 30-tithi regression fixture now tests the promoted
instantaneous tithi field instead of its old pending status.
The new civil-day pending field is explicitly tested.
The all-false activity test now supplies a categorical Hora label
as well as the previous categorical Panchaka. Existing truth
expectations otherwise unchanged. All other 28 suite counts
unchanged. 292,564 + 15,244 + 97 + 56 = 307,961.

## Inventory

| Work | Executable | Pending umbrella fields |
|---|---:|---:|
| Martanda | 139 | 2 |
| Dipaka | 110 | 2 |
| Mala | 52 | 4 |
| Padavi (four witnesses) | 8 | 12 |
| Kalpadruma | 2 | 4 |
| Darpana | 0 | 7 |
| Total | 311 | 31 |

352 registered (311 executable + 10 metadata + 31 pending).
36 named judgments, 220 distinct activity-role fields, 46 plans,
31 suites. Cintamani 17 reference fields separately.
Completion audit false. The unchanged pending count reflects
one promotion and one separately retained civil-day ownership
gap; pending umbrella fields are not a count of missing rules.

Remaining source bottlenecks: complete extraction/printed
collation of accessible Martanda, Dipaka, Mala; independent
Padavi Malayalam transcription/witness authentication;
full Kalpadruma and authenticated Darpana rule text. Complete
source-specific sufficient strength, remaining Parihara, Nirnaya
and Phala remain open. Native checkout DNS failed in this
environment; native Node/CI and empirical validation remain
distinct gates. SS parked.
