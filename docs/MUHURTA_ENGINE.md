# Lagadha + Muhurta Shastra Engine

## Architecture and availability

Lagadha remains the existing astronomical/calendrical foundation. Muhurta
Shastra is an opt-in extension, not another astronomical clock. No changes
to Lagadha native constants, events, metrology or legacy chart API. The
extension explicitly uses the Lagadha chart facade for its default provider,
which in turn uses the existing sky engine. Lagadha.muhurta is only a lazy
namespace entry point. Plain Lagadha.chart loads no Muhurta engine, witness
adapter, or profile. No top-level import from Lagadha to the extension.

Six active work families and seven previously implemented/catalogued witness
profiles, plus one new catalog-only Padavi witness:
- martanda: muhurta-martanda
- padavi: muhurta-padavi-purushottama, muhurta-padavi-subrahmanya,
  muhurta-padavi-eap1320 (reported EAP1320/1/41/1, no rules activated)
- kalpadruma: muhurta-kalpadruma
- mala: muhurta-mala
- dipaka: muhurta-dipaka
- darpana: muhurta-darpana (Lalamani Jammu witness)

Vidyamadhaviya is a separate reference module, not Darapana/Darpana.
Atharvana and Cintamani remain independent legacy reference providers.
Research priority, textual coverage, and computational availability are
separate. No full source coverage is claimed; catalog and research-only
fields are identified. SS astronomical capabilities remain available
through their existing API; further development remains parked.

## Witness-local module contract

runtime/muhurta-modules/<provider>.cjs contains its local profile,
manifest and dedicated adapter. runtime/classical-muhurta.cjs is the lazy
compatibility registry. The old JSON aggregate is a generated compatibility
mirror, not the runtime source. Object.keys(profiles) lists names without
loading witnesses; accessing a named property loads only that witness.
The mirror is intentionally generated only by tools/sync-muhurta-profiles.cjs.
Do not edit both copies by hand. Dedicated adapter implementations are
loaded on use; the older specialized dispatcher is a compatibility facade.

Manifest schema khagola.muhurta.manifest/1:
- id, module family, witness, role, version, edition, sources, source tier,
  availability, allowed provider-local options.
- inputs: semantic ID, unit, coordinate frame requirements, versioned
  convention, uncertainty model, scope, provenance tier, reuse permission,
  and witness ID for witness-scoped inputs.
- outputs: semantic and optional comparison semantic IDs, dependency names,
  unit/type, frame requirement, convention, source tier, availability,
  uncertainty model, opt-in flag, reuse permission.
- Every output is currently nonreusable through intermodule dataflow.
  Structured record fields are explicitly identified, not falsely exposed as
  interchangeable scalars. This is a manifest inventory and cache contract,
  not a fully typed serialization/validation schema for every nested output.
  Pipeline is explicitly disabled until those contracts and DAG execution exist.

## Cache contract

One immutable prepared astronomy snapshot per request. The cache is bound
to that exact object and cannot be reused for another snapshot. Inputs are
cached only when their complete declared contract exactly matches a registered
common semantic contract. No custom adapter input is ever cached through
the common path. Unknown classification keys reject, rather than silently
falling back to a lunar day.

Common dimensions: solar_rashi, sun_nakshatra, nakshatra, jupiter_nakshatra,
half_tithi, tithi15, tithi30, tithi_class. Distinct IDs for 27-star, future
28-star and overlay conventions are required; no 28-star or Abhijit
classification is currently implemented. The common 27-star contract
explicitly excludes Abhijit. Weekday, natal inputs and witness-specific
policies do not enter the common cache.

The key uses contract semantics, unit, convention/version, frame, coordinate
origin, provider/source provenance, exact canonical time and angular inputs,
phase and nakshatra status, and declared uncertainty. Witness-scoped
contracts carry witness identity and cannot use common caching. Common
snapshot-only classification keys deliberately omit witness identity only
when the full registered convention is identical; this is what permits
safe code/data reuse. Cached classification arrays are frozen. Textual
rule outputs and judgments are never cached or transferred between witnesses.

The evaluator still uses the existing generic SVM rule-membership operator.
No new opcodes or astronomy calls. Compatibility comparison identity code
remains centralized, and reference providers are not yet migrated to the
new manifests. No arbitrary external adapter registration or typed
pipeline capability is claimed.

## API

```js
const Lagadha = require('./runtime/lagadha.cjs')
const Muhurta = require('./runtime/muhurta-shastra.cjs')

// Astronomy only, without loading witness modules:
Lagadha.chart({day:'915/62'})
Lagadha.muhurta({day:'915/62',modules:[]})

// Discover only one witness's manifest:
const manifest = Muhurta.manifest({id:'padavi',witness:'purushottama'})

// Execute only selected rules from selected works:
const result = Lagadha.muhurta({
  day:'915/62',
  chartType:'D9',
  modules:[
    {id:'dipaka',fields:['solar_dagdha','nakshatra_nature']},
    {id:'martanda',fields:['nakshatra_nature','vishti_avoidance']}
  ],
  ruleContext:{ruleIdentities:true},
  diagnostics:true
})
// Independent results in result.rulesByProvider
// Extension/witness selection in result.muhurta_engine
```

Padavi requires an explicit witness: purushottama, subrahmanya, or
eap1320. Multiple witnesses can be explicitly selected independently.
EAP1320 returns edition_collation_pending for all fields and adds no
VM work. Its registration relies on prior catalog evidence; current
archive retrieval failed and no transcription was performed. Invalid
selectors, duplicate witnesses, mixed legacy and extension selectors,
conflicting astronomical models and pipeline requests reject. The
extension now accepts modules:[] (zero witness selection), returning
astronomy plus extension metadata only. Explicit empty field selections
also add no VM instructions. Existing legacy rules API remains supported.

## Verification

Run make muhurta-engine-test or make muhurta-architecture-test for
the native Node targets; both include legacy mirror verification.

Seven selected suites executed against the actual committed JS/SVM code
at b550e19 in an isolated JS module harness:
- Architecture: 268 assertions
  - Cold loading and zero work: 9
  - Single selection: 5
  - Witness isolation: 21
  - Shared immutable snapshot and isolated inputs: 17
  - Cache contract and incompatible conventions: 33
  - Manifest, profile mirror and legacy parity: 183
- Extension: 35
- Dipaka windows: 25425
- Dipaka cycles: 3095
- Classical Muhurta: 8162
- Solar Dagdha: 2936
- Shared engine: 40
Total: 39961 assertions.

The harness tracks actual module loading through a simulated CommonJS
require.cache, uses actual repo source and SVM compiler/interpreter, and
uses a SHA-256 implementation checked against the abc vector. Native
Node cold-loading tests are committed but have not been run in the
production environment here. No full CI, native C/WASM or HTTP run.
The post-test compatibility dispatcher, build target and mirror
generator do not alter the tested runtime execution path.

Sample day 915/62 D9: 1614 VM instructions astronomy-only, 1738 with
the same two selected module subsets, one Lagadha snapshot, identical
rule outputs and instruction counts as legacy request. Empty module
or empty field selections add zero VM instructions. Instruction counts
are performance checks, not textual fidelity or observational accuracy.

## Remaining work

1. Formal typed reusable output schemas and explicit acyclic dependency
   pipeline, with compatibility checking and dependent-failure isolation.
2. Move remaining comparison identities toward module-declared contracts.
3. Ghata tithi, nakshatra and Candra using accepted corrected fixture
   contract; Ghata vara candidate mode only.
4. Provenance-tiered Pancashalaka, opt-in overlapping Abhijit interval.
5. Continue six-work primary-source coverage. None of the six is complete.
No new textual rules, source extraction or printed collation in this refactor.
