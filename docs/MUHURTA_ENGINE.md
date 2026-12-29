# Lagadha + Muhurta Shastra Engine

## Architecture

Lagadha remains the existing astronomical/calendrical foundation. The
Muhurta Shastra engine is an opt-in extension, not another astronomical
clock or a replacement for Vedanga Jyotisha. Existing Lagadha native
constants, events, metrology, classifications, and legacy chart API are
unchanged. The engine consumes the same immutable prepared rule context
used by the existing rule dispatcher. It may also be used with other
existing astronomical providers via its generic API, with no implication
that their development resumes.

Six active module names:
- martanda (muhurta-martanda)
- padavi (explicit purushottama or subrahmanya witness; no silent merge)
- kalpadruma (muhurta-kalpadruma)
- mala (muhurta-mala)
- dipaka (muhurta-dipaka)
- darpana (muhurta-darpana)

Existing reference providers Atharvana, Cintamani and Vidyamadhaviya
remain accessible through legacy rules API; not part of the active six.
Darapana and Vidyamadhaviya remain distinct. No new Padavi witness or
unverified source rule has been added.

The shared evaluator runtime/muhurta-engine.cjs owns common classification,
activity gating, membership, category lookup, relative cycles, and
solar-sign/tithi combinations, with existing rational arithmetic,
certainty and geometry libraries. It uses existing rule-membership
SVM (15 mask pairs per invocation). Dedicated hooks own Dīpaka weekday
and windows, Mārtaṇḍa interval and house calculations, selected
Kalpadruma and Mala research procedures, Padavi commentary chronogram,
and Vidyamadhaviya's triple-predicate semantics. The legacy
classical-muhurta.cjs API is now a compatibility facade.

Within one request, the rule orchestrator passes a fresh Map to selected
classical evaluators; snapshot-dependent common dimensions can be cached
and reused: solar_rashi, sun_nakshatra, nakshatra, jupiter_nakshatra,
half_tithi, tithi15 and tithi30. No cross-request cache. Weekday policies,
natal references and any custom adapter input are not shared through
this cache. Identical source-table data stays separately attributed;
classification reuse does not transfer rule results. Missing source
inputs remain unavailable. No new astronomical calls or SVM opcodes.

## API

```js
const Lagadha = require('./runtime/lagadha.cjs')
const result = Lagadha.muhurta({
  day: '915/62',
  chartType: 'D9',
  modules: [
    {id: 'dipaka', fields: ['solar_dagdha','nakshatra_nature']},
    {id: 'martanda', fields: ['nakshatra_nature','vishti_avoidance']}
  ],
  ruleContext: {ruleIdentities: true},
  diagnostics: true
})
// result.rulesByProvider holds independent outputs.
// result.muhurta_engine identifies the extension and selected witnesses.
```

For configured civil epoch use Lagadha.createMuhurta({epoch: ...})
and .calculate({birth:...,earth:...,modules:...}). For Padavi:
modules:[{id:'padavi',witness:'purushottama'}].
The second supported witness is 'subrahmanya'. Both can be requested
explicitly in the same run. Unknown modules, repeated witnesses,
mixed new and legacy selectors, conflicting astronomy_model values,
and unsupported pipelines reject rather than silently choosing behavior.
Lagadha.muhurta always uses Lagadha. The generic muhurta-shastra.cjs
calculate/create entrypoints accept astronomy_model and existing
astronomy options. No automatic execution of all six. An explicit
empty field selection adds zero VM work.

This is an initial refactor, not the complete modular manifest/DAG
architecture. Existing source definitions remain in the legacy shared
JSON registry, specialized hooks other than Dipaka share a dispatcher
file (their implementations are loaded on use), and legacy comparison
identity declarations remain centralized. The generic interface
currently supports independent execution, not inter-module typed
dataflow. Pipeline requests explicitly reject. New Ghata, Pancashalaka,
Abhijit and additional source extraction remain pending. Dedicated
native Lagadha astronomical rules are preserved, not reclassified as
later Muhurta rules.

## Verification

Run make muhurta-engine-test for the new extension suite.
Isolated JS module harness on committed code a67a173:
- Extension: 36 assertions
- Dipaka windows: 25425
- Dipaka cycles: 3095
- Classical Muhurta: 8162
- Solar Dagdha: 2936
- Shared engine: 40
Total: 39694 assertions. Sample model day 915/62 D9: 1614 VM
instructions astronomy-only, 1738 with two selected module subsets,
one Lagadha snapshot, same results and step counts as legacy rule
request. All six with explicit empty fields add zero VM instructions.
Tests used actual repository JS/SVM code with a module/FS harness and
SHA-256 implementation checked against the abc known vector.
Full production CI, native C/WASM and real HTTP not run.
SS astronomical code untouched and development remains parked.
