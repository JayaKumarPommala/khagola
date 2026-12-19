# How a request reaches the engine

[Project index](../README.md) · [Request formats](requests.md) · [Instruction and record reference](ABI.md)

## Source map

| Location | Responsibility |
| --- | --- |
| [src/kalachakra.kha](../src/kalachakra.kha) | Packed period rows, balance, nested selection, signs, masks, relations and rule neurons |
| [src/01_io.kha](../src/01_io.kha), [02_output](../src/02_output.kha) | Bounded parsing, request directory and direct response writes |
| [03_calendar](../src/03_calendar.kha), [04_motion](../src/04_motion.kha) | Fixed-offset civil timestamps, day counts, mean motion and corrections |
| [05_request](../src/05_request.kha), [06_timing](../src/06_timing.kha) | Translate request options and serialize period results |
| 07, 08 and 09 modules | Domain tables, yogas, natal and selected positions, rule evidence, ring projections and chart synthesis |
| [10_timeline](../src/10_timeline.kha), [11_schema](../src/11_schema.kha), [99_main](../src/99_main.kha) | Temporal views, field checks and final route selection |
| [src/varga.kha](../src/varga.kha) | Point and interval encoding, canonical packet validation, full and selective decoding |
| [compiler](../compiler) | Checked stack parser, C emitter, scalar specialization and direct WebAssembly encoder |
| [runtime](../runtime) | C host, wide integers, wire arena, SIMD helpers and public headers |
| [native/x86_64](../native/x86_64) | Separate assembly compiler and optimized Linux target |
| [web](../web), [khagola.mjs](../khagola.mjs), [clients/chart](../clients/chart) | Chart rendering, WebAssembly host functions and caller-owned output buffers |

## From source to execution

The portable compiler reads the numbered modules in lexical order as one program. The kernel and Varga decoder compile as separate programs. The front end records each operation with its input count, output count and base stack depth. Branch arms must agree at the join. A loop must restore its entry depth. Calls point to earlier definitions.

The C emitter turns stack slots into local variables. The WebAssembly emitter constructs sections and instructions from the same parsed program. It never invokes a C compiler. V16 scalar lowering additionally checks that a named cell belongs to a single procedure. Reviewed instruction replacements are gated by the source digest in [scalar.cjs](../compiler/scalar.cjs). Edited code takes the generic path until the specializations are reviewed.

The main language uses postfix operations. For example, this rule tests whether both anchor masks intersect the current negative-polarity mask.

```text
neuron both_affected
    body negbits and 0 ne soul negbits and 0 ne and
end
```

A neuron returns a checked Boolean word. In this program earlier stages compute the masks and later rules consume them in source order. Named cells can change throughout a request. A rewrite must preserve those reads, stores, conditionals and output writes. This compiler does not assume a pure graph or train a neural network.

## Precision and state

The timing kernel uses checked integers and wide products. It retains exact rational ties through the documented bounds. The motion model uses revolution counters and binary64 corrections. Birth-chart Varga input is the model's nanodegree point. Exact classification of that point does not imply exact astronomical coordinates. The standalone interval API accepts explicit uncertainty.

The C wire host reserves its input from offset 4096 and its output from 200000. Parsing builds a directory of up to 128 fields. The application resets control storage and applies a six-million loop-test budget. The numeric kernel has a separate 10,000-test budget. Treat an error as invalidating the result. The C wire arena is shared, so serialize calls and copy the response before reuse.

| WebAssembly module | Memory | Host contract |
| --- | --- | --- |
| kernel.wasm | 1 page | Fixed binary request and response. No imports. |
| varga.wasm | 1 page | Standalone V16 codec. No imports. |
| kala.wasm | 38 pages | Imports sin, cos, atan2 and sumratio from kh. |

A WebAssembly page is 65,536 bytes. The adapter uses Math for the three transcendental functions and BigInt for exact ratio addition. Use one instance per worker. The exported low-level API exposes mutable module memory. Prefer the checked adapter methods at input boundaries.
