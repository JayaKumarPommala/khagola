# Khagola shared engine — v0.5

One API, one model snapshot per dated request, one shared chart projector. Earth/planets/stars are views of one snapshot, not independent calculation pipelines. The generic SVM ISA/runtime is unchanged.

```js
const Khagola = require('./runtime/sky.cjs')
const engine = Khagola.create({
  model: 'lagadha',
  epoch: '2000-01-01T06:00:00Z' // synthetic demo origin; NOT a certified epoch
})
const result = engine.birth({
  birth: { dateTime: '2026-12-26T14:30:00+05:30' },
  earth: { latitude: 23.18, longitude: 75.78 },
  chartType: ['D1', 'D9']
})
```

Existing Lagadha.chart/birth/create, raw model-day inputs, and localhost HTTP endpoints remain available. Supply an explicit UTC offset for the shortest civil-time path; named zones are still supported. Chart generation is opt-in (v0.6). Pass chartType: 'D9' for one chart, chartType: ['D1','D9'] for multiple, or chartType: 'all' explicitly for all sixteen. Omission returns no chart containers and skips all divisional computations. Legacy charts: [1,9] remains accepted; do not combine both selectors. The per-body vargas object contains only requested divisions.

## Three execution responsibilities

1. Time input: normalize civil date, time and observer into exact signed days from the selected model's configured epoch.
2. Model snapshot: evaluate model-specific time, coordinates, calendar and intercalation policy once.
3. Shared projection: classify native longitudes in the declared frame, generate tithi if the model has not already provided it, nakshatra/pada, Earth/planets/stars views and requested chart divisions.

No model-specific opcodes. No service-to-service requests. No background astronomical clocks. One synchronous calculation per request. Do not recompute a model state when formatting Earth, intercalation or chart results.

## Model contract

Add a profile to runtime/models.cjs with id, native-to-conventional sidereal origin (degrees), epoch designation, capability/limitation metadata, and snapshot(day, observer). The result contains:
- day: canonical rational elapsed-day string;
- positions: body ID -> {longitude, source}, native epoch-frame degrees as exact rational strings;
- calendar: model-specific calendar record or null (including intercalation if supported);
- phase: exact Sun–Moon result or null, in which case the shared engine derives it;
- solarIngressDays: optional model-relative boundary list for the calendar;
- inverse: optional model-level rate/period capability, with candidate metadata as needed.

The current projector supports a constant longitude-origin offset. More complex frames, true-position corrections, horizon and model-specific calendars belong in the model implementation, not in SVM or the UI. Future profiles should normalize their coordinates to the shared projection contract before exposing them. There is no requirement that a model inherit Lagadha's five-year cycle or intercalation rule.

The registry includes Lagadha and an explicit surya-siddhanta-mean profile, reusing the existing SS rotor program. The latter is an integration proof, not the full SS engine: its native Kali origin needs separate configuration for civil dates, mean Mercury/Venus rotors are not true planet positions, and SS calendar, physical ascendant and true motion are not implemented. Unknown fields remain unknown.

```js
const ss = Khagola.create({model:'surya-siddhanta-mean'})
ss.chart({day:'1/2',charts:[1,9]})
```

## Work reduction

Measured in the isolated JavaScript harness by instrumenting SVM.run on the same explicit-offset date/location and demo epoch in the example above (v0.5 historical benchmark: all 16 charts, no supplied grahas). Baseline commit 26bdc417a3133e44e182aac0e2e616a094535ded.

| Metric | Before | After |
| --- | ---: | ---: |
| Lagadha state evaluations | 3 | 1 |
| Phase rotor evaluations per state | 6 | 3 |
| Total VM invocations | 8 | 3 |
| Executed VM instructions | 5602 | 1931 |

Calendar, planets, stars, panchanga, charts and completion status were identical for this request. VM invocation count fell 62.5%; instruction count fell about 65.5%. Neither is a measured end-to-end latency or throughput improvement.

Run make shared-test for the deterministic work regression and second-model contract. Existing Lagadha, SVM, sky and birth-time tests were rerun: 110030 assertions passed, plus 27 shared-engine assertions. Real Node socket/network and native C/WASM performance have not been benchmarked. The original astronomical assumptions and checked word limits remain; no historical calibration was introduced.

## v0.6 opt-in projection

For the same benchmark request, the new selected-divisions path executes 2,137 instructions with explicit all charts, 1,621 for D9, 1,629 for D1+D9, and 1,449 when omitted (three VM calls each). The full mask adds selection checks; single-chart and calendar-only requests avoid unnecessary divisional arithmetic. These are deterministic work counts, not wall-clock latency. Low-level mode 0 retains its full V16 output; mode 3 accepts a 16-bit division mask. No SVM core or astronomical model changes.
