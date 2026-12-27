# Synchronization and boundary audit

This is a separate opt-in research adapter. Existing native chart/birth requests, UI, astronomical constants and SVM instruction set are unchanged.

## Reproduce the December 27 study

```js
const {study}=require('./runtime/synchronization-study.cjs')
const input=require('./data/synchronization-reference-2026-12.json')
const r=study(input,{diagnostics:true,logger:e=>console.error(JSON.stringify(e))})
console.log(JSON.stringify(r,null,2))
```

Run `make synchronization-test` for boundary and study regressions.

The fixture records Sun/Moon values independently reproduced with Swiss Ephemeris 2.10.03, Moshier mode, Lahiri sidereal, geocentric, calc_ut, rounded to nine decimal places. Its error bounds represent rounding only, not accuracy relative to the physical sky. Anchor: 2026-12-09 00:52 UT, JD 886098073/360. Target: 2026-12-27 07:32:40 UT, JD 5316627919/2160. The historical SS nominal Ujjain mean midnight JD 1176930579/2000 is an explicit research convention; Lagadha uses the anchor date as a temporary model-day origin, not an authenticated ancient epoch.

Inputs require a common julian_date_ut axis, geocentric origin, frame and source, exact rational or decimal strings, and explicit model epochs. The caller supplies reference data; there is no automatic ephemeris service. No native calendar fields are reinterpreted as synchronized ones. The two independent constant longitude offsets are calibration parameters, not a universal coordinate rotation or a new native epoch. Native Sun/Moon dynamics are unchanged, including the true SS apsidal and manda calculations. No target data are used to fit the calibration.

## Output semantics

- reference/reference_rules: shared classifications of the supplied target modern positions.
- rows[].predicted/rules: independent calibrated historical predictions; all discrete indices are derived afresh from these angles.
- rows[].authoritative_classification/authoritative_rules: explicitly the shared modern target, not the historical prediction.
- residual_deg: signed circular prediction minus reference residuals in [-180,180).
- half_tithi, tithi, nakshatra and pada: exact cell indices, distance from previous and next boundary, and numerical certainty status. Pada.index is 1..4 and global_index is 0..107.
- matches: nominal angular classification agreement; certainty indicates whether both intervals have stable cells.
- rule_matches: determinate classification agreement; null when one rule is not determinate.
- Optional angular_error_deg for sun and moon represents a declared bound, not a measured residual masquerading as an uncertainty bound. Anchor rounding propagates to predictions. Optional provider angular_error_deg is an additional prediction bound. Without bounds, arithmetic is exact relative to the supplied point values, not a claim of observational exactness.

The generic research classification uses host BigInt rational arithmetic, including SS true-motion denominators beyond 64-bit projection capacity; traditional Atharvana classifications run on existing SVM. Native chart projection stays on SVM.

## Actual defect fixes

1. Previously an uncertain 6-degree half-tithi caused tithi to become uncertain even when the uncertainty interval was contained in a single 12-degree tithi. The two cells now have independent certainty states. In particular, 222 degrees ±0.05 degrees has uncertain karana/deity but determinate Krishna Caturthi.
2. Tara now respects an explicitly underdetermined current nakshatra rather than treating its nominal index as known.
3. Diagnostic chart projection now independently checks nakshatra index, pada index, nakshatra fraction, and D9 sign when requested against exact normalized longitude. Phase is checked against the projected Sun/Moon even if the provider supplied a precomputed phase. Mismatches in internal arithmetic fail the diagnostic request; differences from the external reference do not.
4. The study rejects mixed time/coordinate axes, mismatched frames/instants, duplicate providers and negative uncertainty bounds. Angular residuals use circular differences, including across zero.

## Results

| Model | Moon degrees | Elongation degrees | Pada | Karana |
| --- | ---: | ---: | ---: | --- |
| Reference | 116.958763844 | 225.649945071 | 4 | Balava |
| Lagadha synchronized | 113.625038859 | 222.935713924 | 3 | Balava |
| SS mean synchronized | 113.552369649 | 222.826559569 | 3 | Balava |
| SS true synchronized, both witnesses | 113.348611054 | 221.958258334 | 3 | Bava |

Aslesha pada 4 starts at exactly 350/3 degrees (116 degrees 40 minutes). The three model predictions are approximately 3.04, 3.11 and 3.32 degrees short of that boundary. The true SS prediction is about 0.041742 degrees short of the 222-degree Balava boundary, whereas modern elongation is 3.649945 degrees past it. These are genuine model residuals, not an off-by-one error. A shared modern-reference result gives pada 4, Balava, Prajapati and Rikta for every row without rewriting the native predictions. No claim of simultaneous agreement of independent native clocks is made.

## Logging

synchronization_provider, synchronization_comparison and synchronization_rule_comparison record execution basis, agreement flags, near-boundary flags (within 0.1 degree, diagnostic only), and uncertain field counts. Exact residuals and distances are returned to the authorized caller, not streamed to the logger. No raw birth dates, location, operand stacks or input longitudes are emitted. Existing bounded logger behavior is preserved.

Validation in isolated JS harness: 3509 synchronization and angular-boundary assertions including actual SVM results at all 108 pada and 60 half-tithi boundaries and their adjacent samples; 50 full study integration assertions; 5499 Atharvana, 484 diagnostics, 40 shared engine, 2014 birth-time assertions. Production Node socket transport, native C/WASM and wall-clock performance not tested. No automated physical ephemeris lookup or historical-calendar synchronization is added.
