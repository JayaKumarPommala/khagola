# Fourth consolidated Muhūrta source batch

Previous active baseline 857c121a6e4eb70fce0728816fe8e74959b1bd50: 348 executable / 389 registered
fields, 46 judgments, 259 distinct activity-role fields, 50 plans,
31 suites, 331,557 verified harness assertions.

Runtime/test candidate 39241b3e5a2b017cebe6971df15de3970d6cf014: 12 new executable fields, 12 new
distinct activity-role fields and four new Mālā activity plans.
No new named judgment, SVM opcode, astronomical engine or SS work.

## Selected source evidence and implementation

### mala_3_25_reservoir_planetary_support

muhurta-mala, 3.25 root and commentary, printed pp. 66,
PDF pp. 97. Selected printed pages visually checked.

Selected conjunction: Jupiter or Mercury in Lagna, Venus tenth, Moon in Cancer/Scorpio/Pisces under declared water-sign convention. One common Lagna branch used for all relations. Known decisive false or true survives irrelevant missing facts; otherwise missing material positions unavailable and angular alternatives underdetermined. Remaining star list, Abhijit convention and malefic qualification are not inferred.

Fields:
- reservoir_excavation_planetary_support

### mala_3_26_30_31_shaving_scope

muhurta-mala, 3.26, 3.30–31, printed pp. 66, 67,
PDF pp. 97, 98. Selected printed pages visually checked.

Selected Sun/Mars/Saturn weekdays, physical night, attested twilight, after anointing/eating/bathing/adornment or battle commencement/journey, and natal star as a shaving-specific exception to the general natal-star commendation. Circumstances are explicit independently supplied facts, not inferred from astronomy. Unknown facts cannot establish a complete negative. Remaining star, tithi, yoga and regional relief clauses stay unresolved.

Fields:
- shaving_weekday_exclusion
- shaving_night_exclusion
- shaving_twilight_exclusion
- shaving_circumstance_exclusion
- shaving_natal_star_exclusion

### mala_3_40_41_crop_work

muhurta-mala, 3.40–41 root and commentary, printed pp. 70,
PDF pp. 101. Selected printed pages visually checked.

Six named transplanting stars: Rohini, Uttaraphalguni, Vishakha, Mula, Shatabhishaj, Uttarabhadrapada. Interior/exterior groups formed as four then three beginning Krittika in the source's 28-star order, including Abhijit in exterior; only afterward omit Abhijit for canonical 27-star projection. Interior indices 2,3,4,5,9,10,11,12,16,17,18,19,22,23,24,25; remaining eleven exterior. Site label is not a physical-site inference. Other tithi/weekday and exact site application conditions remain open.

Fields:
- crop_transplanting_nakshatra_match
- crop_work_nakshatra_site

### mala_3_49_grain_harvesting

muhurta-mala, 3.49 root and commentary, printed pp. 71, 72,
PDF pp. 102, 103. Selected printed pages visually checked.

Fixed signs Taurus/Leo/Scorpio/Aquarius are selected support; Tuesday/Saturday are excluded. Full star-exclusion list not reconstructed in this pass.

Fields:
- grain_harvesting_fixed_lagna_support
- grain_harvesting_weekday_exclusion

### martanda_4_38_godhuli_window_and_selected_scope

muhurta-martanda, Marriage 38 root and Sanskrit/Marathi commentary, printed pp. 70, 71,
PDF pp. 76, 77. Selected printed pages visually checked.

Marathi commentary specifies 15 palas before and 15 after sunset. Declared fixed 60-ghati day and 60-pala ghati gives sunset ±1/240 day, half-open. The window is a classification, not a restriction; selected support additionally needs independently established scope and Panchanga shuddhi. Does not infer historical social identity, marital eligibility, general twilight duration or automatic relief of other marriage defects. Remaining source placement conditions and sufficient shuddhi definition remain open.

Fields:
- marriage_godhuli_window_match
- marriage_godhuli_selected_scope_support


## Godhuli metrology and scope

The stated total width is thirty palas = half a ghati.
With 60 ghatis per day and 60 palas per ghati, 15 palas =
1/240 day = six minutes for a uniform 24-hour day. Thus

    lower = sunset - 1/240
    upper = sunset + 1/240

Membership is lower inclusive, upper exclusive. No proportional
day/night scaling is used under this explicitly selected policy.
Sunset and enclosing cycle are independently supplied; no physical
event solver, arbitrary twilight duration, or inferred location.

Example input for a synthetic model-day sunset:

```js
martandaGodhuli:{
 policy:'martanda_4_38_fixed_15_pala_each_side',
 axis:'model_day', start:'0', sunset:'1/2', end:'1',
 sunset_error_days:'0', eventsComplete:true,
 source:'independent exact event evidence',
 selected_scope:{day:'1/2',axis:'model_day',status:'determined',
   value:true,source:'independent source-scope interpretation'},
 panchanga_shuddhi:{day:'1/2',axis:'model_day',status:'determined',
   value:true,source:'independent source-specific qualification'}
}
```

The timing classification does not establish scope. Support
requires both independent facts when active. A known negative
is decisive; missing required facts remain unavailable. Outside
the interval the selected support does not match. No ordinary
marriage restriction is cancelled by either field.

## Activity inheritance

Reservoir excavation, shaving, crop transplantation and grain
harvesting explicitly inherit the existing general Mālā plan.
They add only the selected source-specific conditions above.
No duplication of shared calendar calculations or new named
judgment/Phala. A restriction or support is not a comprehensive
recommendation or actual predicted outcome.

Shaving-context example (other facts can be omitted only when
a known positive is sufficient):
```js
malaShavingContext:{
 policy:'mala_3_30_shaving_circumstances',
 axis:'model_day',day:'1/4',source:'independent context',
 twilight:'not_twilight',
 facts:{after_anointing:false,after_eating:false,
   after_bathing:false,after_adornment:false,
   battle_commencement:false,journey:false}
}
```

## Verification

All 31 registered suites passed, zero failures, 160 retrieved
repository blobs verified against the pinned Git tree.
Isolated reconstructed CommonJS/SVM harness using actual
runtime/compiler/interpreter and simulated filesystem, assert
and crypto; not native Node, CI or empirical validation.

Initial run: the 2,099 new source-batch assertions passed,
but activity inventory caught the omitted Godhuli classification.
Registered the timing field as a classification and added
an exact activity integration assertion. No production
mathematical predicate changed in this integration repair.

Final source-batch suite 45,370 -> 47,470 (+2,100):
- reservoir support: 1,156
- shaving: 811
- cultivation and harvest: 73
- Godhuli: 46
- integration: 14

Activity knowledge 3,081 -> 3,599 (+518).
Architecture 965 -> 993 (+28).
Other 28 suite counts unchanged.
331,557 + 2,100 + 518 + 28 = 334,203.

## Inventory

| Work | Executable | Pending |
|---|---:|---:|
| Martanda | 146 | 2 |
| Dipaka | 114 | 2 |
| Mala | 90 | 4 |
| Padavi (four witnesses) | 8 | 12 |
| Kalpadruma | 2 | 4 |
| Darpana | 0 | 7 |
| Total | 360 | 31 |

401 registered = 360 executable + 10 metadata + 31 pending.
46 named judgments, 271 role fields, 54 plans, 31 suites.
Cintamani reference fields 17 separately; Vidyamadhaviya outside
six-work inventory. Completion audit false.

Selected source subsets only. Remaining readable activity rules,
source-specific strength, contextual resolution and Phala, and
complete printed collation remain unfinished; do not relabel
unextracted accessible material as an external source blocker.
Padavi witness transcription/authentication, Kalpadruma full
transcription, Darpaṇa authenticated text, Dipaka closing leaf
and native checkout/CI remain distinct blockers or verification
gates. No empirical predictive validation established. SS parked.
