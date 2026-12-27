# Opt-in diagnostics and calendar boundary audit

## Use

```js
const Khagola = require('./runtime/sky.cjs')
const engine = Khagola.create({
  model: 'lagadha',
  epoch: configuredEpoch,
  logger: record => console.error(JSON.stringify(record))
})
const result = engine.birth({
  birth: birthDetails,
  earth: location,
  chartType: 'D9',
  diagnostics: true
})
```

Logger callback is optional and configured by the host, not the HTTP request. Set diagnostics:true to attach a bounded report to the response (or thrown Error.diagnostics). Either option enables diagnostic invariant checks; neither changes the normal astronomical output. Without either option no reports, invariant checks or VM diagnostic trap-location objects are constructed. The existing instruction counts for Lagadha remain unchanged; host overhead has not been benchmarked.

Run `KHAGOLA_LOG=1 make lagadha-api` to stream JSON records to stderr; add `"diagnostics":true` to the request body for a report in the response. Default HTTP remains localhost. Error responses retain the existing status and trap fields and add diagnostics when requested.

## Records

- stage: request validation, civil time conversion, astronomical snapshot, inverse search, projection.
- model: selected registered provider and chart count.
- vm: program ID, status, executed instruction count and loop count, and (where available) procedure, PC and opcode for a trap. No operand stack or input words.
- invariant: exact snapshot, angle, tithi/half-tithi/fraction and lunation-boundary checks; mismatch fails the diagnostic request.
- calendar: counted solar ingresses and classification under declared boundary policy.
- error: stage and sanitized error category, no raw user text or error message.
- complete: status and aggregate VM work.
- http_complete: HTTP status only, emitted to the configured sink.

Reports retain at most 512 records, preserve terminal error and completion, and count omitted events. A throwing logger sink does not alter the calculation; failures are counted in the report. The logger deliberately does not emit dates of birth, coordinates, input longitudes, arbitrary request IDs, stacks or raw exception messages. Derived classifications are still data; restrict log access as appropriate. No log files are automatically persisted. Diagnostic checks use exact BigInt fractions at the host boundary, not extra astronomical model calculations.

## Correctness changes

1. Unsafe JS integer inputs are rejected instead of accepting already-rounded values. Null longitude objects and sparse chart selections are rejected consistently before evaluating a provider.
2. SS mean chart calls previously ran the full 22-rotor program. A millisecond-level model day 161/86400000 trapped in rotor multiplication while constructing an unused kalpa-period denominator. The original SS program now has optional input[2]=1 for mean chart rotors only; input[2] omitted or 0 retains the full legacy output. Both paths share the original constants. The selective path passes that signed fractional-day regression and matches the full path at shared output slots on representable inputs. Full rotor requests and other high-denominator inputs may still overflow under the 64-bit contract; no unchecked fallback.
3. Exact independent boundary checker `classifyLunation({start,end,ingresses,eventsComplete:true})` counts events in [start,end). It accepts ordered unique canonical rational event times and excludes an event at end. Without explicit completeness it returns unavailable. Zero, one, two or more events produce adhika, ordinary, two_ingress or multiple_ingress. This is a generic event-count classification, not a native SS calendar naming solver. The caller is responsible for event completeness and model provenance. Lagadha's existing snapshot is checked against its returned events in diagnostic mode.

## Audit of the new mathematical proposals

Using the supplied SS revolution counts, mean synodic period = 1577917828/53433336 days, mean solar arc = 64800000/2226389 degrees. For positive monotone solar motion and start-inclusive/end-exclusive ownership, an ingress-free Mīna lunation must open strictly after 330 degrees and close at or before 360 degrees. The inequalities in the proposed start-inclusive/end-exclusive cutoff must reflect that ownership. Opening sign and ingress-based month naming are not universally interchangeable in intercalary and omitted-month cases.

A 29.916111-degree mean arc over true Mīna gives 30.353115 days, slightly shorter than the mean sign transit (~30.43823 days); it is slightly faster than mean across the sign on average, not slower. A hypothetical maximum lunation exceeding a sign-transit duration establishes geometric room for two ingresses only. It does not prove a realizable conjunction pair, omitted month name, recurrence interval, or two immediately flanking adhika months. The provided true-lunation extrema and complete native SS event solver are not validated here. The existing SS profile is mean motion only. No claims about classical text distribution are certified by this audit.

## Validation

Run `make diagnostics-test`, `make svm-test`, `make lagadha-test`, `make sky-test`, `make birth-test` and `make shared-test`. Checks include logger isolation, arithmetic trap location, error buffer saturation, exact signed month boundaries, 60 monthly half-tithi positions, legacy/selective SS output parity, signed millisecond inputs and mocked HTTP responses. No new SVM opcodes, epoch/rate changes, full Atharvana rule provider, true-motion SS calendar, shadow solver, or binary packet are introduced by this patch. Native C/WASM, production wall-clock performance and real HTTP socket transport are outside the isolated JavaScript harness validation.
