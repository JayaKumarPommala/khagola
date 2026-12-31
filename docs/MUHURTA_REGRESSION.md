# Complete selected Muhūrta regression reconciliation

Tested commit: fa2049947a68b52cc3592155db7806e563a10a66
Previous active baseline: a2f00f5aee5f8d41f071886b2161ab71ab6a3515

All 29 suites listed in tools/classical-completion.cjs passed in
a complete isolated JavaScript/SVM harness: 212,300 assertions,
exactly equal to the previously expected aggregate. 140 retrieved
or reconstructed repository files were checked against their Git
blob SHA-1 identities in the pinned commit tree; zero mismatches.
The reconstruction used contiguous ancestor comparisons with
validated hunk counts and context, and direct retrieval for the
remaining seven files. Actual repository compiler, runtime and
SVM interpreter were executed with a fresh simulated CommonJS
module cache for each suite. Filesystem, node:assert/strict and
node:crypto interfaces were supplied by the isolated harness;
SHA-1 and SHA-256 were checked against the abc test vectors.
This is not a native Node process/OS loader or production CI run.

Initial complete attempt at a2f00f5 passed 28 suites (204,749
assertions). The Bala suite stopped because two added test
fixtures imported ../rule-geometry.cjs instead of
../runtime/rule-geometry.cjs. Corrected only these two import
paths at fa20499; all 29 suites then passed from that candidate.
No assertion expectation, astronomical runtime, mathematical
formula or source interpretation was changed by this fix.

| Suite | Passing assertions |
|---|---:|
| tests/classical-muhurta.cjs | 8,162 |
| tests/solar-dagdha.cjs | 2,936 |
| tests/martanda-intervals.cjs | 221 |
| tests/martanda-house.cjs | 3,191 |
| tests/kalpadruma-year.cjs | 22,512 |
| tests/dipaka-cycles.cjs | 3,095 |
| tests/dipaka-windows.cjs | 25,425 |
| tests/dipaka-ghata-vedha.cjs | 4,633 |
| tests/dipaka-activities.cjs | 1,781 |
| tests/dipaka-temporal.cjs | 5,801 |
| tests/muhurta-consolidated.cjs | 5,415 |
| tests/muhurta-source-recovery.cjs | 1,958 |
| tests/muhurta-corpus-continuation.cjs | 8,933 |
| tests/muhurta-candidate-closure.cjs | 18,449 |
| tests/muhurta-extraction-closure.cjs | 16,283 |
| tests/muhurta-nirnaya.cjs | 27,896 |
| tests/muhurta-activity-knowledge.cjs | 998 |
| tests/muhurta-bala.cjs | 7,551 |
| tests/muhurta-relief.cjs | 248 |
| tests/muhurta-parihara.cjs | 3,605 |
| tests/muhurta-moon-parihara.cjs | 5,093 |
| tests/muhurta-cintamani-gochara.cjs | 20,852 |
| tests/muhurta-cintamani-geometry.cjs | 10,615 |
| tests/muhurta-architecture.cjs | 640 |
| tests/muhurta-engine.cjs | 37 |
| tests/shared-engine.cjs | 40 |
| tests/padavi-quoted.cjs | 1,282 |
| tests/mala-numerals.cjs | 3,599 |
| tests/padavi-chronogram.cjs | 1,049 |
| **Total** | **212,300** |

Previously fully verified aggregate: 171,363.
Accumulated verified increase: 40,937.
Expected aggregate before execution: 212,300.
Observed aggregate: 212,300. Delta: 0.
Architecture: 640 checks; activity knowledge: 998 checks.
No additional suite or assertion count was introduced in this pass.

The completion audit ran successfully and returned complete:false.
Nine active witnesses across six work families: 241 executable
fields + 10 metadata + 31 pending = 282 registered. 22 named
judgments, 153 activity-role fields and 46 plans remain unchanged.
Cintamani separately has 17 registered reference fields; the
combined subtotal 299 is not the entire registry.

Native checkout still fails DNS resolution. The ordinary
make classical-completion / make muhurta-completion-check targets
remain available for native execution. Native cold-loading,
production CI, HTTP/C/WASM verification, full printed collation
and empirical predictive validation are not established by
this harness run. Strict textual completion remains false.
SS remains parked.

## Cintamani comparative Bala and scoped relief follow-up

Runtime/test candidate 3e0e9b0ee2e9f81fa769cb0b090f15bafcf124ee:
29/29 suites passed, 217,016 assertions, zero failures. 140 source
files verified against Git blob identities in the pinned tree.
Only suite count change: cintamani geometry 10,615 -> 15,331
(+4,716 = 4,048 friendship + 436 aspects + 197 midpoint + 35
cited relief). All other prior suite totals unchanged. No new suite
or opcode; one additional named judgment (23); all field and
activity-role counts unchanged. Completion audit false.
This is isolated reconstructed JavaScript/SVM harness verification,
not native Node or production CI, printed collation or empirical
predictive validation. The earlier import defect was detected in
the reconstructed harness; native checkout remains a separate gate.
SS parked.

## Native Mālā lunar Gocara follow-up

Tested f38ffbb5760a3bc4a32f0854d006747ff1d4c45c: all 30 registered suites passed,
224,713 assertions. Previous verified 217,016 + 7,692
muhurta-mala-lunar-gochara.cjs + 5 manifest checks = 224,713.
Architecture 640→645; existing Cintamani geometry 15,331 and
Gocara 20,852 unchanged and rerun. 143 pinned Git blobs verified,
no mismatches. New field 242 executable / 283 registered across
six works, 23 named judgments, 153 role fields, 46 plans.
Full inventory otherwise unchanged. Completion audit false.
See MUHURTA_MALA_LUNAR_GOCHARA.md. Isolated runtime/compiler/SVM
with simulated CommonJS, filesystem and crypto; not native CI.

## Activity-wide target resolution follow-up

Tested 3f8603f257aa6f545de98eb3f3a3d2216d170225: all 30 registered suites passed,
225,830 assertions, 143 pinned Git blobs verified, zero failures.
Activity knowledge 998 -> 2,115 (+1,117 = 573 target opinions +
527 activity resolution scope + 17 facade). All other 29 suite
counts unchanged. No field, judgment, activity role, plan, suite
or opcode count changes. Completion audit false. See
MUHURTA_ACTIVITY_RESOLUTION.md. Isolated reconstructed runtime/
compiler/SVM verification, not native Node, production CI or
printed/empirical validation.

## Associated Moon target resolution follow-up

Tested 7a0708112f6238528db68f0153f129e065a30179: all 30 registered suites passed,
240,166 assertions; 143 pinned Git blobs verified, zero failures.
Moon Parihara 5,093 -> 19,415 (+14,322 = 2,604 contacts +
11,664 geometry/D9 + 33 guards + 9 activity + 12 facade).
Activity knowledge 2,115 -> 2,123 (+8), architecture 645 -> 651 (+6).
225,830 + 14,322 + 8 + 6 = 240,166. Other 27 suites unchanged.
Two new fields, one named judgment, two activity roles. Six-work
244 executable / 285 registered, 24 judgments, 155 role fields,
46 plans; Cintamani 17 reference fields. Completion audit false.
See MUHURTA_MOON_PARIHARA.md. Fresh selected printed p.56 source
review, not full collation. Isolated runtime/compiler/SVM verification,
not native Node, production CI or empirical validation.

## Mahāpāta luminary-strength target follow-up

Tested 13909a82df7d60f82a9810d5205f5ca95c12f3ae: all 30 registered suites passed,
240,641 assertions; 143 pinned Git blobs verified, zero failures.
Moon Parihara 19,415 -> 19,877 (+462 = 365 interval +
79 strength/guards + 18 activity/facade/identity).
Activity knowledge 2,123 -> 2,131 (+8), architecture 651 -> 656 (+5).
240,166 + 462 + 8 + 5 = 240,641. Other 27 suites unchanged.
Two new fields, one named judgment, two roles. Six-work 246
executable / 287 registered, 25 judgments, 157 role fields,
46 plans; Cintamani 17 reference fields. Completion audit false.
See MUHURTA_MAHAPATA_PARIHARA.md. Selected printed source review,
not full collation. Isolated runtime/compiler/SVM verification,
not native Node, production CI or empirical validation.

## Viṣaghaṭikā five-alternative target follow-up

Tested 3b597a22d2ddcff87851f30089f84fc54a578b95: all 30 registered suites passed,
243,891 assertions, 144 pinned Git blobs verified, zero failures.
Moon Parihara 19,877 -> 23,110 (+3,233 = 2,336 intervals +
869 alternatives + 12 guards + 16 activity/facade/identities).
Activity knowledge 2,131 -> 2,139 (+8), architecture 656 -> 665 (+9).
240,641 + 3,233 + 8 + 9 = 243,891. Other 27 suites unchanged.
Two new fields, one judgment, two activity roles. Six-work
248 executable / 289 registered, 26 judgments, 159 roles,
46 plans; Cintamani 17 reference fields. Completion audit false.
See MUHURTA_VISHA_PARIHARA.md. Selected printed passage review,
not full collation. Isolated runtime/compiler/SVM verification,
not native Node, production CI or empirical validation.

## Mārtaṇḍa graha nature, friendship and aspect follow-up

Tested d572d36e30234be7d6a089b147a453991acc9c23: all 30 registered suites passed,
251,981 assertions, 145 pinned Git blobs verified, zero failures.
Moon Parihara 23,110 -> 31,200 (+8,090 = 4,951 nature + 3,079
friendship/aspects + 38 Visha + 17 aspect reuse + 5 facade).
243,891 + 8,090 = 251,981. Other 29 suites unchanged.
No new fields, judgments, roles, plans, suites or SVM opcodes.
Completion audit false. See MUHURTA_MARTANDA_GRAHA.md.
Selected printed source review; not full collation, native Node,
production CI or empirical validation.

## Mārtaṇḍa six-varga Lagna qualification follow-up

Tested 6577dd366190c1a9732e7b0971263b53dced3e78: all 30 registered suites passed,
255,465 assertions, 147 pinned Git blobs verified, zero failures.
Moon Parihara 31,200 -> 34,675 (+3,475 = 1,378 projection +
2,061 qualification + 24 uncertainty + 12 facade).
Activity knowledge 2,139 -> 2,143 (+4); architecture 665 -> 670 (+5).
251,981 + 3,475 + 4 + 5 = 255,465. Other 27 suite totals unchanged.
One new field and restriction role; six-work 249 executable /
290 registered, 26 judgments, 160 role fields, 46 plans.
Cintamani 17 reference fields. No new suite or SVM opcode.
Completion audit false. See MUHURTA_MARTANDA_SHADVARGA.md.
Selected printed passage review, not full collation, native Node,
production CI or empirical validation.

## Mārtaṇḍa individual dignity and Jupiter natal exception

Tested fc58177be6e43adbb61128b86f6924025706950e: all 30 registered suites passed,
257,048 assertions, 148 pinned Git blobs verified, zero failures.
Moon Parihara 34,675 -> 36,240 (+1,565 = 672 dignity + 864
Jupiter natal pairs + 16 guards + 13 facade). Activity knowledge
2,143 -> 2,151 (+8); architecture 670 -> 680 (+10).
255,465 + 1,565 + 8 + 10 = 257,048. Other 27 suites unchanged.
Three fields, one judgment, two roles. Six-work 252 executable /
293 registered, 27 judgments, 162 roles, 46 plans.
Cintamani 17 reference fields. Completion false. No new suite
or opcode. See MUHURTA_MARTANDA_DIGNITY.md. Selected printed
passage review, not full collation, native Node, production CI
or empirical validation.

## Mārtaṇḍa activity-specific dignity follow-up

Tested d645b1e8a8dec6ce0c44ff823cae7209577df6e9: all 30 registered suites passed,
269,969 assertions, 149 pinned Git blobs verified, zero failures.
Moon Parihara 36,240 -> 49,106 (+12,866 = 7,783 Upanayana +
1,305 travel + 3,766 Jāmitra + 12 facade).
Activity knowledge 2,151 -> 2,173 (+22); architecture 680 -> 713 (+33).
257,048 + 12,866 + 22 + 33 = 269,969. Other 27 suites unchanged.
Initial fixture error corrected (Mars Cancer friend-sign/debilitation
intersection); no production rule changed for the fixture repair.
Six fields, two judgments, six roles. Six-work 258 executable /
299 registered, 29 judgments, 168 role fields, 46 plans.
Cintamani 17 reference fields. No new suite/opcode. Completion false.
See MUHURTA_MARTANDA_ACTIVITY_DIGNITY.md. Selected printed source
review, not full collation, native Node, CI or empirical validation.

## Mārtaṇḍa Kartarī and Mahākartarī follow-up

Tested 82058e3a679d4ff2f83dfd8d3d94963c357ed5dd: all 30 registered suites passed,
273,501 assertions; 150 pinned Git blobs verified, zero failures.
Moon Parihara 49,106 -> 52,576 (+3,470 = 3,395 pairs/motion +
46 relief + 14 guards + 15 facade). Activity knowledge 2,173 ->
2,199 (+26); architecture 713 -> 749 (+36).
269,969 + 3,470 + 26 + 36 = 273,501. Other 27 suites unchanged.
Initial activity fixture corrected to distinguish determined severity
classifications from Boolean predicates; no production change for repair.
Six fields, two judgments, six roles. Six-work 264 executable /
305 registered, 31 judgments, 174 roles, 46 plans. Cintamani 17
reference fields. Completion false; no new suite or opcode.
See MUHURTA_MARTANDA_KARTARI.md. Selected printed passage review,
not full collation, native Node, CI or empirical validation.

## Mārtaṇḍa Pañcaka context and Lagna qualification

Tested 6b26473ef82cb2791a27625f95f301d80369d7ad: all 30 registered suites passed,
285,215 assertions; 151 pinned Git blobs verified, zero failures.
Moon Parihara 52,576 -> 64,164 (+11,588 = 1,445 arithmetic +
10,080 context + 31 uncertainty + 32 facade).
Activity knowledge 2,199 -> 2,310 (+111); architecture 749 -> 764
(+15). 273,501 + 11,588 + 111 + 15 = 285,215. Other 27 suites unchanged.
Three fields, one judgment, three roles. Six-work 267 executable /
308 registered, 32 judgments, 177 roles, 46 plans. Cintamani 17
reference fields. Completion false; no new suite or opcode.
See MUHURTA_MARTANDA_PANCAKA.md. Selected printed passage review,
not full collation, native Node, CI or empirical validation.

## Consolidated multi-witness source batch

Tested e2709c217a768904087a386ac35c16b3baaa2c99: all 31 registered suites passed,
292,564 assertions, 155 verified Git blobs, zero failures.
New source batch suite 7,210; activity knowledge +79 (2,389),
architecture +60 (824). 285,215 + 7,349 = 292,564.
24 fields, 2 judgments, 23 roles; 291 executable / 332 registered,
34 judgments, 200 roles, 46 plans. Completion false.
See MUHURTA_SOURCE_BATCH.md. Selected printed passages only;
not full collation, native Node, CI or empirical validation.

## Second consolidated multi-witness source batch

Tested 67c3b82547124d54f871d71bf9f748ff7000f681: 31 registered suites passed,
307,961 assertions, 156 pinned Git blobs verified, zero failures.
Source batch 7,210 -> 22,454 (+15,244); activity knowledge
2,389 -> 2,486 (+97); architecture 824 -> 880 (+56).
292,564 + 15,244 + 97 + 56 = 307,961. Other 28 counts unchanged.
20 executable additions (one promotion, 19 new fields), one new
pending civil-day ownership field, two judgments, twenty roles.
311 executable / 352 registered, 36 judgments, 220 roles, 46 plans.
Completion false. See MUHURTA_SOURCE_BATCH_2.md. Selected printed
pages only, not full collation, native Node, CI or empirical validation.

## Third consolidated multi-witness source batch

Tested f26bbf0e726aed88049557b72f9ad4a2bd01abb0: all 31 registered suites passed,
331,557 assertions, 158 pinned Git blobs verified, zero failures.
Source batch 22,454 -> 45,370 (+22,916); activity knowledge
2,486 -> 3,081 (+595); architecture 880 -> 965 (+85).
307,961 + 22,916 + 595 + 85 = 331,557. Other 28 counts unchanged.
Initial exact Nirnaya all-judgment inventory fixture expanded;
existing truth expectations unchanged. 37 new fields, ten judgments,
39 roles (two existing Dipaka travel fields), four plans. Six-work
348 executable / 389 registered, 46 judgments, 259 roles, 50 plans.
Completion false. See MUHURTA_SOURCE_BATCH_3.md. Selected passages,
not full collation, native Node, CI or empirical validation.

## Fourth consolidated multi-witness source batch

Tested 39241b3e5a2b017cebe6971df15de3970d6cf014: all 31 suites passed, 334,203 assertions,
160 pinned Git blobs verified, zero failures. Source batch 45,370
-> 47,470 (+2,100); activity knowledge 3,081 -> 3,599 (+518);
architecture 965 -> 993 (+28). 331,557 + 2,100 + 518 + 28 = 334,203.
Other 28 suite counts unchanged. Initial activity inventory
caught omitted Godhuli classification; registered role and
verified it without changing mathematical predicate.
12 fields, 12 roles, four plans, no new judgment or opcode.
360 executable / 401 registered, 46 judgments, 271 roles, 54 plans.
Completion false. See MUHURTA_SOURCE_BATCH_4.md. Selected printed
passages only; not full collation, native Node, CI or empirical validation.

## Mālā Agni Vāsa ritual classification and Phala

Tested 990f09b4537667ec0b19b87b3edc20d4b8e9a3d6: all 31 suites passed, 338,997 assertions,
161 pinned Git blobs verified, zero failures. Source batch
47,470 -> 52,119 (+4,649); activity knowledge 3,599 -> 3,731
(+132); architecture 993 -> 1,006 (+13).
334,203 + 4,649 + 132 + 13 = 338,997. Other 28 counts unchanged.
Four fields, one named judgment, four roles, one plan. Six-work
364 executable / 405 registered; 47 judgments, 275 roles, 55 plans.
Completion false. See MUHURTA_MALA_AGNI_VASA.md. Selected printed
passage, not full collation, native Node, CI or empirical validation.
