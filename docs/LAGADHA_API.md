# Lagadha sky API v0.3 — three layers

One public call: `L.chart(request)` (alias `L.birth(request)`).

```js
const L = require('./runtime/lagadha.cjs')
L.chart({ day: '915/62' })
L.chart({ longitude: '90', body: 'sun', cycle: 0 })
L.birth({ frame: 'sidereal', longitudes: { sun: '10', moon: '90', lagna: '30' } })
```

## Input

- `day`: exact elapsed civil days from Lagadha's ideal conjunction, not a Gregorian or historical timestamp.
- `longitude`: a celestial Sun or Moon anchor in degrees, not geographic longitude. Default body is Moon. A scalar argument is shorthand for a lunar anchor. The default input frame is `epoch` (zero at Dhanishtha); `sidereal` is an explicit conventional Aries-based equal-sector frame. Signed and wrapped angles are accepted. Decimal/fraction strings preserve exact input.
- `cycle`: optional zero-based occurrence within one yuga: 0–4 for the Sun, 0–66 for the Moon. If omitted, the API returns all candidates, each with exact model day, tithi, lunar nakshatra and month. An additional exact Sun/Moon longitude in `longitudes` can filter them. A unique candidate yields the full chart; no match is explicit. No absolute historical date is inferred.
- `longitudes`: object of supplied Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu, Lagna degrees (lowercase keys). Without a day or anchor, these are projected directly; no calendar date is invented. When a model day is also supplied, supplied Sun/Moon positions must agree exactly with Lagadha; other positions are clearly labeled supplied.
- `earth`: optional `{longitude,latitude}`, geographic degrees east/north with signed range checks. Returns local mean-time offset relative to zero longitude, not an automatically determined local birth time or ascendant.
- `stars`: optional mapping of star names to supplied longitudes in the selected input frame.

## Output

`layers.earth`: location, model day, lunar month, year/yuga, ayana, rtu, schematic daylight/night, sunrise anomaly flags when a model day is known. No physical horizon solution.

`layers.planets`: nine graha slots plus ascendant, exact positions for Sun/Moon from Lagadha or caller-provided positions, source and status on each, tithi and elongation. Missing bodies are null/not_computed; no modern ephemeris fallback.

`layers.stars`: 27 equal nakshatra sectors, pada and sector occupancy, optionally supplied stellar catalog. Individual stellar coordinates are not reconstructed.

`panchanga`: tithi, lunar nakshatra and month/season when known; weekday is null because there is no historical weekday epoch. Yoga and named karana are not implemented.

`charts`: D1, D2, D3, D4, D7, D9, D10, D12, D16, D20, D24, D27, D30, D40, D45, D60. Each includes twelve sign bins, occupants, ascendant sign (if supplied), and unknown positions. Classifications are Khagola's existing V16 point conventions; these later chart projections are not represented as original Lagadha algorithms. D1 is a sign chart, not a physical house solver. All output positions use the conventional 880/3 degree Dhanishtha-to-Aries offset; original epoch-relative longitude is retained on each body. Exact rational strings are returned for degrees.

The core sky arithmetic is compiled from src/svm/sky.kha and executed on the existing generic SVM. The host uses exact rational input/frame conversion, labels, orchestration and JSON formatting. No new VM instructions. The 64-bit VM limits still apply; overflow is explicit.

## Local HTTP API

```sh
make lagadha-api
curl http://127.0.0.1:8080/health
curl -s http://127.0.0.1:8080/chart -H 'Content-Type: application/json' \
  -d '{"day":"915/62"}'
curl -s http://127.0.0.1:8080/birth -H 'Content-Type: application/json' \
  -d '{"longitude":"90","body":"sun","cycle":0}'
```

POST /chart and /birth use the same API; GET /health returns status. The server binds only to localhost, has a 64 KiB body limit, and does not use external services. PORT overrides 8080. It is a local development API, not a deployed or authenticated public service.

## Validation

`make sky-test`: 64,838 assertions passed in the JavaScript execution harness, including all 1,800 V16 union boundary points and their immediately preceding grid ticks (3,600 cases) against the actual original V16 Khagola source, exact anchor resolution, Sun–Moon phase boundaries, unavailable-body behavior and mock HTTP request handling. Actual socket listening and existing native C/WASM suites were not run in this environment.

Lagadha does not supply planetary true longitudes, lunar nodes, star point coordinates, geographical ascendant, historical birth-time conversion, or modern observational astronomy. A future Sūrya Siddhānta model can feed the same sky projection interface without changing the SVM core.

## v0.4 civil birth-time input

The original day/longitude API remains unchanged. See [civil birth-time API](LAGADHA_BIRTH.md) for the new date/time/location entry point, configured epoch, independent clocks and dynamically derived lunation boundaries. Civil weekday is available for this mode; it is not sunrise-based vara. Physical horizon and unsupported grahas remain unknown.
