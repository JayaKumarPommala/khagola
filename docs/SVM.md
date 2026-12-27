# Khagola on SVM — experimental target 0.1

Khagola is the source language; SVM is its model-independent integer execution target. C/WebAssembly remain available. The existing checked frontend is shared, rather than replaced.

Run from repository root (Node.js 20+):
```sh
node compiler/svm.cjs lagadha 915 62
node compiler/svm.cjs surya-siddhanta -1 2 --trace
node tests/svm.cjs
```
Inputs are signed exact elapsed civil-day numerator and positive denominator relative to the selected model's native epoch. No implicit cross-epoch conversion. Output is decimal strings, not binary64. Status 0 success, 1 input/assertion, 2 arithmetic limit, 3 resource limit; failures expose no partial output.

The compiled IR resolves branches and cells; the runtime uses checked signed 64-bit words, positive-divisor Euclidean division, logical shifts, wide nonnegative product with checked quotient, exact ratio comparison, calls, bounded loops, 256 scratch words, 32 input and 128 output words. Every run starts zeroed. The interface accepts compiler-produced IR, not arbitrary untrusted bytecode. Trace limited to 10000 entries. Wide products use BigInt internally; no silent observable widening.

Each rotor emits a reduced numerator/denominator of a turn in [0,1). Lagadha outputs Sun at 0–1, Moon 2–3, elongation 4–5, tithi 1–30 at 6, half-tithi phase index 0–59 at 7. Epoch is Dhanishtha conjunction, not absolute zodiac longitude. SS outputs 2i and 2i+1 for rotor i; epoch native Kali origin:
- 0: Sun; revolutions 4320000, origin 0/36000 turn
- 1: Moon; revolutions 57753336, origin 0/36000 turn
- 2: Mars; revolutions 2296832, origin 0/36000 turn
- 3: Mercury mean; revolutions 4320000, origin 0/36000 turn
- 4: Mercury sighrocca; revolutions 17937060, origin 0/36000 turn
- 5: Jupiter; revolutions 364220, origin 0/36000 turn
- 6: Venus mean; revolutions 4320000, origin 0/36000 turn
- 7: Venus sighrocca; revolutions 7022376, origin 0/36000 turn
- 8: Saturn; revolutions 146568, origin 0/36000 turn
- 9: Lunar apsis; revolutions 488203, origin 9000/36000 turn
- 10: Rahu; revolutions -232238, origin 18000/36000 turn
- 11: Solar apsis; revolutions 387, origin 7713/36000 turn
- 12: Mars apsis; revolutions 204, origin 12996/36000 turn
- 13: Mercury apsis; revolutions 368, origin 22032/36000 turn
- 14: Jupiter apsis; revolutions 900, origin 17100/36000 turn
- 15: Venus apsis; revolutions 535, origin 7965/36000 turn
- 16: Saturn apsis; revolutions 39, origin 23661/36000 turn
- 17: Mars node; revolutions -214, origin 4014/36000 turn
- 18: Mercury node; revolutions -488, origin 708/36000 turn
- 19: Jupiter node; revolutions -174, origin 7974/36000 turn
- 20: Venus node; revolutions -903, origin 6003/36000 turn
- 21: Saturn node; revolutions -662, origin 10062/36000 turn

Sources: [Lagadha exact engine](https://github.com/JayaKumarPommala/lagada-engine/blob/research/lagadha-engine-v1/src/lagadha.py), blob 219f247d2bdce4c16c8eabc36b3d31d1bb3abee3; [native SS epoch audit](https://github.com/JayaKumarPommala/native-ss/blob/feature/native-ss-engine-optimization/research/ss-accuracy/NATIVE_EPOCH_AUDIT_V1.md), blob dec66d568bab43c2732e3da04f27e242c2aab3ae. SS periods 1577917828 and 1577917828000 civil days. Rational grid overflow traps. No historical/physical accuracy claim.

Scope: two mean-motion model slices only; true motion, jyā, geometry, eclipses, general multiword arithmetic, dimension-typed IR, stable binary encoding, independent Python/RTL backends and complete legacy application port remain open. Third contrasting karaṇa and further models required before ISA freeze. No textual/epistemic semantics in VM. Existing compiler C/Wasm regression suite must run in a real checkout.

## Lagadha v0.2

The initial Lagadha mean-motion slice has been extended with the full accessible reference calendar and source-rule calculations without modifying SVM. See [Lagadha model API, ABI and validation](LAGADHA.md). The original state slots 0–7 are preserved; the extended calendar occupies slots 8–45. Sūrya Siddhānta remains mean-motion only.
