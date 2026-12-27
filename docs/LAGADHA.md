# Lagadha on Khagola/SVM — reference engine port v0.2

## Scope

The original Lagadha engine's exact mean-motion calendar and the accessible Sastry–Sarma rule implementation are now available in Khagola. This is a computational port, not a claim that every recension or disputed verse has been resolved. The generic SVM runtime and instruction set are unchanged. All time, phase, event, metrology, and rule calculations execute as Khagola code; the JavaScript facade handles parsing, presentation, labels, fixed reference registers and query orchestration.

Reference sources:
- [Calendar engine](https://github.com/JayaKumarPommala/lagada-engine/blob/research/lagadha-engine-v1/src/lagadha.py), blob 219f247d2bdce4c16c8eabc36b3d31d1bb3abee3.
- [Rule engine](https://github.com/JayaKumarPommala/lagada-engine/blob/research/lagadha-engine-v1/src/lagadha_rules.py), blob a68eee6477d34f2ed9d64162ed79269e3f8e6cbf.
- [Methodology and limits](https://github.com/JayaKumarPommala/lagada-engine/blob/research/lagadha-engine-v1/research/methodology.md).

Epoch: ideal conjunction at Dhanishtha, winter solstice, reference sunrise. No historical civil date is assigned. Four yugas are a test window, not an attested supercycle. Month labeling follows the reference engine's explicitly conventional two-intercalation schedule, not modern solar ingress. Exact rules, mnemonic shortcuts, optional reset days, and supplied horizon observations must not be merged.

## Run

Node.js 20+, from repository root:

```sh
make lagadha-test
make svm-test
node runtime/lagadha.cjs state 915/62
node runtime/lagadha.cjs event half_tithi 1
node runtime/lagadha.cjs positions 1 1
node runtime/lagadha.cjs metrology 12 half_tithi civil_day
node runtime/lagadha.cjs interval -1 7320
node runtime/lagadha.cjs correctedClock 1830 true
node runtime/lagadha.cjs daylightExample 54
```

Named JavaScript API:
```js
const L = require('./runtime/lagadha.cjs')
L.state('-1/2')
L.scan(4758)
L.specialDays()
L.auditData()
L.upavasathaObservation(29, null)
```

Input values are exact integers or rational/decimal strings. Fractions return reduced strings. Integer fields in the facade are JS safe integers; use raw SVM words for larger results. The source Python engine uses unbounded Fraction; SVM uses checked signed 64-bit words and wide nonnegative products, so some representable Python inputs trap here. Invalid denominators, integer range and execution-budget failures are explicit. Raw rule results have 128 slots; unused slots are zero. The host exposes no partial result on trap.

## Implemented groups

| Group | API |
| --- | --- |
| Complete mean-motion state and sunrise anomalies | state, anomalies, daylight |
| Ten exact event grids | event |
| 27 metrological units and proportional rule | metrology, proportional |
| Parvan enumeration, ending, angular parts | parvarasi, adhikaParvarasi, parvanEnd, bhamsa |
| Navaka and Javadi | navaka, javadi, mnemonicRegister |
| Exact and mnemonic nakshatra positions and entry | positions, tithiNak, bhadanakala, dailyBhadana, nakEntryClassification, parvanEntryAudit |
| Tithi ending and solar entry | tithiEndParts, solarNakStart, solarSectorRule, solarEntryShortcut |
| Seasonal, lunar-season and visuva rules | season, specialDays, lunarSeason, visuva, seasonalRemainder, seasonalShortcut, rtusesa, quarterAsterism, y14QuarterTable |
| Sidereal correction and daylight comparison | sidereal, siderealRounding, daylightExample |
| Ritual and observational interfaces | ritual, nextRitualOmission, syzygyOmission, observation, upavasatha, upavasathaObservation |
| Optional intercalary-day clock | correctedClock |
| Intercalation interval queries and scan | interval, extras, completeExtraMonths, scan |
| Reference registers and audit grid | yearName, yugaConstants, y30Relations, clepsydra, auditData |

Exact and shortcut outputs remain distinct. Corrected clock returns null during an inserted non-reckoned day. Unknown moonrise relation remains null, never fabricated. Ritual omission is not a sunrise anomaly. Twelve half-tithis are 183/31 civil days, not six civil days.

## ABI

The old mean-state slots 0–7 remain unchanged. New state slots:
- 8 yuga, 9 year, 10–11 day within yuga, 12 ayana parity, 13 season index;
- 14 lunar month index, 15 month name index, 16 intercalary flag;
- 17 tithi (1–30), 18 paksha parity, 19 tithi (1–15), 20–21 tithi fraction, 22 absolute half-tithi index;
- 23 lunar nakshatra index, 24–25 lunar fraction, 26 solar nakshatra index, 27–28 solar fraction;
- 29–30 daylight, 31–32 night (muhurta), 33 civil day floor;
- 34 skipped tithi count, 35 skipped candidate label (use only when count=1), 36 repeated tithi, 37 repeated nakshatra;
- 38–39 Sun degrees, 40–41 Moon degrees, 42–43 elongation degrees, 44–45 canonical input day.

All angles are epoch-relative. Rule dispatch has 17 modes listed in src/svm/lagadha-catalog.json. Input word 0 is mode; 1–6 are mode arguments. Named API is preferred over raw slots. Position/tithi-offset rules accept offsets 0–14. The original standalone solar_sector_rule can extrapolate beyond that range; the named port intentionally uses the bounded positions interface.

## Validation

- All 7,320 committed daily CSV records were compared field-for-field with the new facade in the JavaScript execution harness; all matched.
- Persistent tests/lagadha.cjs independently checks 7,321 civil grid states (including final closure), 1,860 parvan/tithi states and signed fractional samples.
- 31,877 Lagadha assertions and 11,301 existing SVM assertions passed in the harness using committed source.
- One yuga: 30 skipped tithi labels, 21 repeated lunar nakshatras, zero repeated tithis.
- Interval benchmark 4758 days: 2167 rows, 761 with three strictly internal yuga boundaries.
- Interval benchmark 4764 days: 2149 rows, 755 with three strictly internal yuga boundaries.
- The generic VM source did not change. Native C/WebAssembly regression suites and an independent RTL/Python SVM backend have not been executed here.

## Remaining boundary

This port covers the accessible arithmetic reference engine, not the separately discussed LMVM v2.0.0 ISA or its entire 40-unit textual ledger: those files were not located on the accessible Lagadha branches. Recension-specific unresolved rules, historical reset policy, observed moonrise, physical sky, true motion, planets and eclipses are outside this mean-motion model. No unsupported rule is silently implemented. Native Sūrya Siddhānta remains unchanged in this release.

## v0.3 three-layer sky interface

See [Lagadha sky API](LAGADHA_API.md) for the simple longitude/day request, Earth/planets/stars response, V16 chart projections and local HTTP service.
