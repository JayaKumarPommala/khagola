# Lagadha v0.4 — birth by civil date, time and location

The UI sends date/time and geographic coordinates. It does not compute Sun/Moon, tithi, nakshatra, month boundaries, intercalation or chart divisions. The UI also supplies a civil UTC offset or IANA timezone: longitude alone cannot identify legal time or daylight saving.

## Configure once

Lagadha's original engine specifies an ideal conjunction at Dhanishtha, winter solstice and reference sunrise, not an established absolute historical timestamp. The engine therefore requires a configured epoch for civil-date requests; it never silently assumes one.

```js
const Lagadha = require('../runtime/lagadha.cjs')
const api = Lagadha.create({ epoch: '2000-01-01T06:00:00Z' })
// The date above is a synthetic demonstration, NOT an authenticated Lagadha epoch.
const result = api.birth({
  birth: { dateTime: '2026-12-26T14:30:00', timeZone: 'Asia/Kolkata' },
  earth: { latitude: 23.18, longitude: 75.78 }
})
```

Equivalent request: `{date:'2026-12-26',time:'14:30:00+05:30',earth:{latitude:23.18,longitude:75.78}}`. A birth ISO string with an explicit UTC offset is accepted. Epoch may be a dateTime string or object with calendar/clock/zone fields. For local mean solar time use `clock:'local_mean'` without a timezone or offset; epoch using this clock must supply its own earth.longitude. UTC-like time here is a uniform civil timescale, with no leap-second, TT/UT1 or Delta-T corrections.

## REST

```sh
LAGADHA_EPOCH='2000-01-01T06:00:00Z' make lagadha-api
curl -s http://127.0.0.1:8080/birth -H 'Content-Type: application/json' \
  -d '{"birth":{"dateTime":"2026-12-26T14:30:00","timeZone":"Asia/Kolkata"},"earth":{"latitude":23.18,"longitude":75.78}}'
```

The epoch is configured once, not repeated by the UI. A per-request epoch can override it for research. API responds 400 on missing epoch or invalid request. The demo origin is not a historical or observational claim. Use `make birth-test` to reproduce.

## Time handling

- Proleptic Gregorian (default) or Julian calendar; astronomical year 0 = 1 BCE, -1 = 2 BCE; signed extended years accepted.
- Exact fractions from integer milliseconds, explicit offsets and civil-day conversion; dates outside the checked SVM arithmetic range trap.
- Named IANA zones for Gregorian 1900–2099 using the host's timezone database. A DST fold requires explicit matching offset; gaps are rejected. Use explicit offset or local_mean for other dates. Host timezone database version is not pinned.
- Geographic latitude and longitude are range checked. Longitude provides local mean time; latitude is carried as observer metadata. This Lagadha model does not solve local horizon, physical sunrise, or ascendant.
- Calendar weekday is the supplied civil-date weekday, not sunrise-based vara. The existing day-transition anomaly flags and daylight are schematic reference-grid quantities, not observed local sunrise calculations.

## Independent clocks and intercalation

For elapsed model days d, solar months S = 2d/61, lunar months L = 31d/915, surplus L-S=d/915. At lunar month index i=floor(L), its boundaries are i*915/31 and (i+1)*915/31. The solar boundary count on the interval [start,end) is ceil(30(i+1)/31)-ceil(30i/31). Zero means adhika under this explicitly selected schematic policy. This calculation replaces hardcoded month-30 and month-61 flags; for the aligned ideal origin it reproduces those indices. Coincident solar/lunar boundary belongs to the new lunation. These are equal mean solar month sectors from the configured epoch, not a physical or modern sankranti reconstruction. Month labels follow the existing reference naming convention.

Response at layers.earth.calendar.intercalation includes solar and lunar clocks, surplus, number of solar boundaries, exact lunation start and end in model days, and (for birth date input) Julian dates of start, end, and enclosed solar boundaries. The SVM also supports signed dates and continuous counts across yugas; the phase pattern repeats but absolute elapsed day and yuga index do not reset.

## Output and limitations

The three layers, tithi/paksha, nakshatra/pada, calendar and sixteen V16 chart projections use the prior API. The date-time bridge adds layers.earth.time with birth and epoch metadata, exact UTC-like JD, local mean JD, elapsed model days and civil weekday. The V16 point classifications are later chart projections, not claimed as original Lagadha rules. Unknown planets, nodes, physical ascendant and stellar coordinates remain explicitly unavailable unless supplied. Yoga and named karana remain unimplemented.

## Validation

2014 new assertions passed in the isolated JavaScript harness against committed code: Gregorian/Julian equivalence, BCE dates, fractional and signed time, named zone and DST folds/gaps, boundary JD, 496 lunations spanning eight yugas and two intercalations per cycle. Existing suites also passed: 31877 Lagadha reference, 11301 SVM, 64838 sky assertions. No new SVM opcodes. The generic execution core was unchanged. Native C/WASM, actual socket service and independent physical ephemeris comparison are not validated by these tests.

## Shared engine v0.5

The civil birth API now evaluates the Lagadha model only once per request. The [shared snapshot architecture](SHARED_ENGINE.md) is the common entry point for additional Siddhantas. Existing request forms and intercalation results are preserved.
