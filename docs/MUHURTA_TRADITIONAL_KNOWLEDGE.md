# Coordinated traditional knowledge within Muhurta Shastra

## Scope

The existing Khagola/Lagadha -> immutable astronomical snapshot ->
common classification/operators -> selected witness raw evaluation ->
Nirnaya/Phala sequence remains unchanged. This pass extends the
existing runtime/muhurta-nirnaya.cjs and runtime/muhurta-shastra.cjs.
There is no new engine, SVM opcode, astronomy model, numerical score,
or inter-tradition borrowing. The original rule profiles are unchanged.

Baseline 72daea5: 219 executable fields, 10 metadata, 31 pending,
260 registered, nine runtime witnesses, six work families, five named
judgments and 163,292 reported isolated-harness assertions.
New coordinated mode connects 140 distinct existing provider-field
role references via 44 activity-specific plans and two general
electional plans. Named judgment inventory becomes six (one new
Mala alternate opinion). These are plan/relationship counts, NOT
additional raw executable fields or complete verse counts.

## Public API

Opt in per selected module with judgments:'activity'. The existing
shared ruleContext.activity (id and optional nature) is authoritative.
No need to list each mathematical field manually. Fields explicitly
requested are unioned with the planned raw dependencies, without
duplicates. Module-specific inputs remain on inputs; judgment facts
remain on judgmentInputs. Every selected module receives the same
astronomical snapshot as before. No judgments => existing behavior.

Example (synthetic time; caller must supply compatible event,
ascendant, lunar month, planetary and natal evidence when required):

```js
const L=require('./runtime/lagadha.cjs');
const result=L.muhurta({
  day:'915/62',
  modules:[
    {id:'dipaka',judgments:'activity'},
    {id:'martanda',judgments:'activity'},
    {id:'mala',judgments:'activity',
     judgmentInputs:{region:'huna',region_source:'explicit historical convention'}},
    {id:'padavi',witness:'purushottama',judgments:'activity'}
  ],
  ruleContext:{activity:{id:'marriage'},ruleIdentities:true}
});
console.log(result.nirnayaByProvider);
```

Use require('./runtime/muhurta-shastra.cjs').activityManifest(selection)
to inspect the witness-local catalogue, role lists, named judgments
and unresolved source conditions. The existing judgmentManifest
continues to describe individual named judgments. Activity selection
does not implicitly select another witness.

Result: nirnayaByProvider[id].activity_assessment has:
- activity, scope, status (evaluated_subset/partial/unavailable);
- indications (field, explicit role, state, original raw result and
  its evidence; no modification of the raw match);
- judgment_relations (named judgments and their determined or
  unresolved values, scopes, sources, traditional phala and alternatives);
- explicit_relation_scope (e.g. only the Mala Siddhi/Krakaca pair);
- unresolved_inputs, unresolved_judgments, unresolved_source_conditions;
- full_activity_suitability:not_evaluated and
  empirical_prediction_status:not_established.

The existing named results, astronomy snapshot identity and optional
per-rule input identities are retained alongside this assessment.
A fully evaluated registered subset is NOT full suitability.
Raw true does not imply effective prohibition, raw false does not
prove permission, a favorable match is not a complete recommendation.
A waiver candidate is not an applied cancellation.

## Independent plan catalogues

Five lazy witness-local *-activities.json files declare the roles.
The role is explicitly curated, not guessed from the field name.
Every referenced field is validated against that witness's manifest.
Research-only, metadata, pending, wrong-activity or non-boolean
indication dependencies are rejected (classification may be structured).

- Dipaka: 25 plans (all 23 existing explicit activity scopes plus
  service and vow from Pancaka); marriage, study, rites, construction,
  travel, farming, ornaments etc. Pancaka judgment only for the five
  declared activities. Direction and cakra labels remain classifications.
- Martanda: 18 plans (all existing explicit activity scopes).
  Marriage location-waiver candidates and travel exception star are
  preserved as candidates without applying them to an arbitrary
  restriction. Ear_rite and ear_piercing not silently aliased.
- Mala: one general electional plan, with existing yoga_precedence
  and pushkara_phala judgments. This is not a specific prescription
  for every possible undertaking.
- Padavi Purushottama profile: one general nityadosha plan with six
  existing lunar/house/eclipse raw restrictions, and the scoped
  existing two-core judgment. The 1952/1955 evidence IDs stay distinct.
- Kalpadruma: one door_installation plan, attributed classification
  only, no primary-source phala.
- Other Padavi witnesses and Darpana have no registered activity
  judgment. Explicit selection returns unavailable, zero required
  raw fields, and no borrowed interpretations.

Unscoped general rules are not silently activated as activity-specific
prescriptions. Coverage beyond the registered role lists is outstanding.

## Printed Mala 2.44 alternate opinion

Uploaded Deccan College accession 025268, 1892, printed pp.38–39 /
PDF pp.69–70, 2.44 root and Saundaryabodhini commentary visually checked.
The commentary reports that one group of authorities does not censure
the listed defects when the Moon is strong and the performer's transit
is favorable. It also reports separate first-muhurta and journey/battle
opinions; 2.43 discusses specified necessary acts. Those scopes
and opinions are not merged or extended by inference.

New named judgment krakaca_lunar_strength_view is the narrow
Krakaca-only interpretation of that reported authority. The existing
Krakaca predicate is its only mathematical dependency. Require
lunar_bala:'strong'|'not_strong', lunar_bala_source,
performer_gochara:'favorable'|'not_favorable', performer_gochara_source.
Each supplied fact must carry nonblank independent provenance.
No facts are derived from Moon house, tithi, Sun transit or another
tradition's outputs by default; the actual source-specific bala and
performer gochara assessment remain to be extracted/connected.
In activity mode supplying these facts explicitly selects the alternate
opinion in addition to the two default named judgments.
The named 'all' selection includes all three Mala judgments; a missing
required fact remains unavailable. An inactive Krakaca condition can
be determined absent without the exception inputs. A known failed
condition establishes only that this opinion does not supply relief.
The 2.42 precedence and 2.45 regional interpretation remain separate.
If one opinion indicates restriction and another relief, both
are returned with their trace; there is no invented global winner.
No alternate opinion alters the raw indication or implies actual
future success. This does not reopen SS or claim a complete Bala engine.

## Verification

Tested candidate 4e79f6cdd44699686bca3808f5d02627f11e417a.
All 23 selected suites pass in the isolated JS/SVM harness using 120
retrieved repository files. New suite tests/muhurta-activity-knowledge.cjs:
947 assertions (activity inventory 787, roles/conflicts 19,
printed alternate 58, shared snapshot 83).
163,292 + 947 = 164,239 total; other suite counts unchanged.
Tests exercise every registered plan, all role field references,
same snapshot, explicit field union, source separation, unsupported
witnesses, alternate fact/uncertainty combinations and retained
legacy/no-module behavior. Existing named-all inventory fixture
updated only for the added named opinion. Actual numerical
compiler/interpreter used in simulated CommonJS/FS, not native Node.
Native checkout retry failed DNS; native cold-load/production CI,
printed full collation and predictive accuracy not established.

    make muhurta-activity-knowledge-test
    make classical-completion
    make muhurta-completion-check

The strict source gate remains false. Primary Kalpadruma/Darpana
sources absent, complete transcription and collation pending for
uploaded editions, untranscribed Padavi EAP witnesses, strength,
exceptions, activity-wide precedence and phala extraction incomplete.
SS, Aryabhatiya and Mahabharata remain parked.

Subsequent printed review of Mālā 2.44 corrected the earlier first-muhūrta description: the passage refers to the first daytime prahara. See MUHURTA_RELIEF.md for the separate time and undertaking opinions.
