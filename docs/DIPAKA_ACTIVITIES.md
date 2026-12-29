# Dīpaka activity subsets and seed-sowing cakra

Extend the existing Muhurta Shastra engine using fourteen opt-in
witness-local fields. No new astronomy, SVM opcodes, contract
versioning or shared evaluator changes. Independent raw predicates
and labels only; no aggregate auspiciousness or outcome prediction.

## Sources and scope

Digital chapter 1 with Mahādeva commentary:
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/

Digital chapter 2, retrieved through indexed passages (direct page open
failed):
https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/

Continuous 1937 OCR transcription, independently inspected for 26, 27,
and 35:
https://sa.wikisource.org/wiki/मुहूर्तदीपकः

The 1937 61-page scan was located and PDF opened, but page screenshots
failed. No printed-edition collation claimed. New fields are
digital_transcription_provisional. Digital passage numbering and root
verse numbering are not automatically identical; the Bījopti passage
is identified by heading immediately before 2.46, not by an invented
root verse number. Source quotations, commentary interpretations,
and root clauses are kept distinct.

## Extracted mathematics

1. Marriage 1.14:
   - marriage_solar_pisces_exclusion: solar rāśi 11 in the declared
     equal-sidereal projection, based on the explicit Mīna gloss.
     Does not implement the full ayana/season requirement.
   - marriage_new_moon_adjacent_exclusion: monthly tithi 29,30,1
     from the commentary and its quoted adjacent-tithi restriction.
     Angular monthly membership only, not a civil-day ownership
     solution or a universal Pratipadā rule.
2. Vidyārambha 2.27 (initial education, not all study):
   - fourteen stars: zero-based [0,4,5,6,7,8,10,12,13,14,18,19,21,24].
   - Sunday, Wednesday, Thursday, Friday: [0,3,4,5].
   - core within-pakṣa excluded ordinals 1,4,8,9,13,14,15,
     with both full and new moon. Previous-day anadhyāya,
     age and special instruction clauses are deferred.
3. Mauñjī/Upanayana 2.26:
   - ten stars [0,4,6,7,12,13,14,21,22,26].
   - bright-fortnight tithi 2,3,5,10,11,12; do not apply the
     same list to the dark fortnight.
   - month, lagna and planetary strength requirements remain separate.
4. Naming 1.20–1.20-2:
   - sixteen canonical stars in the four named nature groups.
     Abhijit is an explicit source member of the quick group and
     is omitted from the 27-sector projection; no automatic overlay.
5. House building 2.35:
   - ten stars; Wednesday, Thursday, Friday, Saturday.
   - raw direction classification using the explicit commentary
     groups, not a construction safety or suitability recommendation.
     East [0,7,11], south [2,5,9], west [1,6,10], north [3,4,8].
     Solar-rāśi interpretation and equal sectors explicitly declared.
     Different subsequent vāstu direction rules are not merged.
6. Bījopti (seed sowing):
   - fifteen canonical stars; raw membership only.
   - relative cyclic classification from the occupied solar star,
     inclusive origin as an explicit 27-equal-sector reconstruction.
     For offset d=(MoonStar-SunStar+27) mod 27:
     0..2 head; 3..5 neck; 6..17 belly; 18..21 tail;
     22..26 outside. Source sizes 3+3+12+4+5=27.
   - separate belly-membership predicate (true for 6..17).
     Neither is evidence of agricultural yield or practical suitability.

All weekday-dependent fields require the existing Dīpaka shifted
weekday geometry, not ordinary sunrise/civil weekday. Missing
planet, calendar or geometry inputs are not fabricated. All fourteen
fields have opt_in:true and activity scopes; ordinary defaults remain
unchanged. An explicit fields:'all' includes them, but mismatched
or missing activity is unavailable. Umbrella marriage_rules and
study_rules remain pending, because complete conditions and
exceptions have not been resolved.

## API example

```js
const L=require('./runtime/lagadha.cjs')
const result=L.muhurta({
 day:'915/62',
 modules:[{id:'dipaka',fields:[
   'seed_sowing_nakshatra_match',
   'seed_sowing_serpent_sector',
   'seed_sowing_serpent_belly_match'
 ]}],
 ruleContext:{activity:{id:'seed_sowing'},ruleIdentities:true}
})
```

The same relative-cycle operator already executes the horse cakra.
No duplicate algorithm was added. Use activity IDs marriage,
vidyarambha, upanayana, naming, house_building and seed_sowing
for the corresponding field groups. The activities represent textual
classification scope, not instructions or endorsement.

## Verification

Nine selected suites passed at ffc7818 in the isolated JavaScript/SVM
harness using actual repository sources, simulated CommonJS loading,
FS and SHA-256 checked against the abc vector. New activity tests:
1781 (45 marriage, 124 education, 75 naming/house, 1488 seed-sowing,
49 integration); architecture 311; prior Ghata/Vedha/Abhijit 4633;
extension 37; windows 25425; cycles 3095; classical 8162; solar
Dagdha 2936; shared engine 40. Total 46420 assertions. All 729
solar/lunar star pairs are tested for both seed-sowing outputs.
Additional 30 architecture assertions cover the expanded manifest.
Native Node v22.16.0 installed, but git ls-remote fails DNS resolution.
No native repository cold-loading verification, production CI,
C/WASM, HTTP or printed-page authentication claimed.

The Dīpaka profile now has 46 fields, of which two umbrella fields
remain explicitly pending; this is not a measure of complete root
verse coverage. The total expected 57 root verses remains unmapped.
SS, Aryabhatiya and Mahabharata remain parked.
