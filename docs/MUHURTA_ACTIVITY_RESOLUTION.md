# Activity-wide Nirṇaya: explicit target opinions and scoped Phala

## Status

Prior controlling baseline b2d2e185fdcd45feaee339b1b3d2dd58ee4a1fdd: 242 executable fields / 283
registered across six work families, 23 named judgments, 153 activity
role fields, 46 plans, 30 suites. Cintamani 17 registered reference
fields outside the six-work inventory.

This change adds no executable field, named judgment, activity role,
astronomy engine or SVM instruction. It extends five existing Mālā
judgments with explicit target dispositions and the existing Nirnaya
activity assessment with a provider-local resolution_summary.
No new printed collation is claimed: this is wiring of the existing
source-evidence records. The completion audit remains false.

## Explicit Mālā target relationships

All following opinions concern krakacha_tithi_match only. The original
named judgment values, predicates, selected context, authorities and
alternative readings are retained. The existing Cintamani 1.41 cited
relief is the sixth target-specific opinion. Its independently computed
lunar evidence retains the declared reconstruction and provisional
digital reference tier.

| Judgment | Existing source | Positive disposition | Negative disposition |
|---|---|---|---|
| yoga_precedence | Mālā 2.42, 2.45 with 2.6 and 2.83–84 | superseded_under_selected_precedence; not_applicable_under_selected_region | adverse_indication_under_selected_opinion |
| krakaca_lunar_strength_view | Mālā 2.44 | relieved_by_listed_exception | not_relieved_by_listed_exception |
| krakaca_lagna_shuddhi_view | Mālā 2.42 alternate | relieved_by_listed_exception | not_relieved_by_listed_exception |
| krakaca_daytime_prahara_view | Mālā 2.44 cited Rājamārtaṇḍa | relieved_by_listed_exception | not_relieved_by_listed_exception |
| krakaca_journey_battle_view | Mālā 2.44 cited Lalla | relieved_by_listed_exception | not_relieved_by_listed_exception |
| krakaca_cintamani_141_relief_view | Mālā 2.44 explicit Cintāmaṇi 1.41 citation | relieved_by_listed_exception | not_relieved_by_listed_exception |

An absent raw target maps to target_absent when the selected
judgment reaches its absent-target case. Unknown evidence can leave
a selected opinion unresolved. A target's raw absence is nevertheless
visible even when some opinion's other inputs are missing.
An established exception is distinct from a favorable yoga prevailing,
or a regional restriction not applying. Failure of an exception's
conditions is NOT proof of a prohibition under every other authority.
The separate Tuesday-necessity and citation-reference-only judgments
are not implicitly converted into Krakaca cancellation. The original
strong-Moon and performer-Gocara conditions remain independently
attested; the native Mālā current-sign Gocara field is not silently
substituted. Existing Mārtaṇḍa marriage target rules are unchanged.

The generic evaluator validates that the chosen target disposition
agrees with the determined raw Boolean target; otherwise it rejects
an inconsistent declaration. Activity evaluation validates the
target is a registered restriction role in that provider's plan.

## API

Existing judgments:'activity' calls now additionally return
nirnayaByProvider[provider].activity_assessment.resolution_summary.
No new selector or extra astronomical computation is required.
Unregistered plans return resolution_summary:null. Individual named
judgments retain their raw results and target_resolution where defined.
The activity summary is additive; prior status, indications,
judgment_relations, target_resolutions, explicit_relation_scope and
unresolved input/source records remain.

For each registered restriction:
- target_absent: raw target determined false.
- raw_unresolved: raw target unavailable/underdetermined.
- matched_without_selected_resolution: raw target true, no selected
  target-specific opinion. A matched waiver candidate alone cannot clear it.
- mixed_selected_opinions: at least one selected positive disposition
  and one adverse/nonrelief disposition. This labels different evaluated
  outcomes; it does not assert logically contradictory authorities.
- partial_selected_resolution: some selected opinions determined,
  others unresolved, with no determined mixed outcome.
- resolution_unresolved: all selected target opinions unresolved.
- resolved_under_selected_opinions: active raw target, all selected
  target opinions determined with positive disposition.
- not_relieved_under_selected_opinions: active raw target, all selected
  target opinions determined adverse/nonrelief.

Every row retains field, raw_state, raw_reason, selected_opinions
(each with status, disposition, value, scope and source references),
unselected_opinions, positive_dispositions, negative_dispositions,
and unresolved_selected_opinions. The raw predicate never changes.
Nonapplication and precedence remain separately labelled in the
positive dispositions. A positive state applies only to the
selected opinions, not every authority. Unselected opinion IDs and
unresolved source conditions remain visible.

The summary separates remaining_listed_restrictions (known active
without selected resolution or with only negative outcomes),
unresolved_restrictions (raw unresolved, mixed, partial or unresolved
target judgment), resolved_under_selected_opinions and absent_targets.
Matched support and waiver candidates stay separate; unresolved
nonrestriction inputs and unselected named judgments also remain.
restriction_status distinguishes no_registered_restrictions,
mixed_or_unresolved_selected_subset, listed_restrictions_remain and
no_remaining_restrictions_under_selected_opinions. This is a status
of the registered restriction subset only. It does not certify
complete activity suitability. Full_activity_suitability remains
not_evaluated and empirical_prediction_status not_established.

Traditional Phala is collected only from determined selected named
judgments which actually supply it. Each record includes judgment,
target_field/disposition when applicable, target_resolution_state
(including mixed opinions), scope, source references and original
traditional indications. Independent named indications such as
Pushkara recurrence have no target. A missing exception or unresolved
judgment does not manufacture a Phala. Differing opinions' indications
are retained individually; no aggregate score, vote, precedence
between unranked authorities or combined empirical forecast.

### Illustrative synthetic examples

Mālā general undertaking: Krakaca true; no Siddhi; Huna scope;
independent strong Moon and favorable performer Gocara. The selected
regional/precedence opinion reports an adverse indication and the
selected strength opinion reports noncensure. Summary:
mixed_selected_opinions. A favorable cited result does not erase
the regional opinion or an independent solar Dagdha restriction.

Mārtaṇḍa marriage: actual Venus-sixth restriction true and specific
v.25 relief true under selected marriage opinion; old whole-sign
Moon-house restriction true. Summary: Venus target resolved under
selected opinions; Moon whole-sign restriction remains listed.
If Mars relief requires missing combustion evidence, its target
remains unresolved. No overall marriage verdict follows.

## Verification

Tested 3f8603f257aa6f545de98eb3f3a3d2216d170225. All 30 suites passed on 143
Git-blob-verified repository files in the reconstructed isolated
JavaScript/CommonJS harness with the actual compiler, runtime and
SVM; simulated filesystem, assert and crypto. No production Node
or CI run, empirical forecast verification or new textual collation.
Existing tests/muhurta-activity-knowledge.cjs expanded:
998 + 573 target-opinion checks + 527 activity-resolution-scope
checks + 17 facade checks = 2,115. All other 29 suite totals unchanged.
224,713 + 1,117 = 225,830 actual passing assertions, zero failures.
All previous inventory counts unchanged; no new suite.
Completion audit false. Native cold-loading, production CI,
complete source extraction and collation, remaining target-specific
Parihara, full performer/planetary Bala and comprehensive Phala
remain outstanding. SS parked.
