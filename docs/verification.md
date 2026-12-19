# Testing, profiling and benchmark interpretation

[Project index](../README.md) · [Fixtures](../tests) · [Recorded Node samples](../bench/client/Khagola-Node-Results.csv)

## Checks to run

On Linux use GNU Make 4.3+, GCC, Node.js 20+ and Python 3.11+. Tests use Python's standard library. Run with assertions enabled.

| Command | Coverage |
| --- | --- |
| `make test` | C11 and Node/WebAssembly corpus, rational reference checks, XML/JSON examples, V16 codec, client selections and DOM stub tests |
| `make verify-native` | Linux x86-64 assembly build and byte comparison against C11 on the same four corpora. Requires GNU binutils. |
| `make client-test` | Scalar and CPU-specific paths, supported AVX2/BMI2 build, address and undefined-behavior sanitizers |
| `make sanitize` | Sanitized CLI against the corpus on supported GCC/Linux hosts |
| `make chart-test` | Every byte pair against the original client, including canonical status and rejection cases |
| `make browser-benchmark` | Generate the offline measurement page and exercise the runner in a simulated document |

The binary suite has 47,496 boundary and randomized records plus 50,000 stress records. The wire suite has 24,242 mixed JSON/XML requests plus 888 extra messages. [Stored digests](../tests/oracle.sha256) come from the earlier Linux implementation. The digest test zeroes undefined payloads for rejected binary records. The direct stream comparison checks every byte, including error payloads.

The [Python comparison](../tests/validate.py) checks 11,000 timings, 1,000 supplied charts and 121 synthetic birth charts. Its numerical tolerances include 1e-8 degrees for longitudes and 1e-9 years for the Vimshottari endpoint comparisons. These limits describe the tested corpus. Platform trigonometric libraries may differ near a classification boundary.

The [V16 tests](../tests/v16check.py) cover 7,200 exact probes, 270,000 arc classes and 20,000 randomized rational inputs. Of 65,536 candidate packets, 18,322 are canonical and 47,214 must be rejected. The [chart test](../tests/charts.py) compares JSON and XML projections for 19,360 signs, including Lagna.

## Measure the client

Run `make benchmark` for Node.js. Results go to `build/Node-Results.csv`. For browser measurements run `make browser-benchmark`, open `bench/client/Khagola-Browser-Benchmark.html` locally, keep the tab visible, select **Run benchmark** and save the raw CSV. An optional offline application test uses `node tests/browser.cjs` after `make offline` with Playwright and a compatible Chromium installed. Set CHROMIUM to a browser executable if required.

The checked-in CSV records a previous run on Node 24.24.0, V8 13.6, Linux x64, AMD EPYC 9V74. The table shows median microseconds per ten-position chart across 15 warm batch averages. The measurements cover decoding, validation, status emission and a small result check. They exclude table construction, the engine request, I/O and rendering.

| Input and requested fields | Original client | Formula | Indexed lookup |
| --- | ---: | ---: | ---: |
| Exact, D9 | 1.586 | 0.990 | 0.155 |
| Exact, D1+D3+D9 | 2.867 | 1.357 | 0.184 |
| Exact, all 16 | 7.920 | 2.821 | 0.358 |
| Intervals, D9 | 5.053 | 4.018 | 3.793 |
| Intervals, D1+D3+D9 | 7.185 | 5.369 | 5.076 |
| Intervals, all 16 | 13.489 | 7.913 | 7.225 |

Each fixture holds 121 groups of ten packets. Exact positions come from synthetic charts. The interval fixture includes 237 known points, 776 partials and 197 other statuses. The benchmark rotates method order and calibrates batch size per workload. A batch average cannot establish a single-call maximum or browser response time. The lookup reader includes its row mapping and formula fallback. Array sizes do not measure total runtime memory.

## Profile native code

On Linux x86-64 run `make profile` for the encoder, decoder, round trip and chart response profiles. Set `TRIALS=1` for a smoke run. The harness checks sign bytes against an exact oracle before recording samples. Its workers include generated code, a handwritten C comparator, a dense table, older baselines and Python. The native dense table uses its own row IDs. Only compare its sign output directly. Use the JS benchmark above for lookup using the identical V16/1 packet layout.

Read `results/profile.csv`, `results/summary.csv`, `results/chart-profile.csv` and `results/environment.json` together. Hardware cycle and instruction counters depend on host permissions. Negative counter values mean unavailable. See `results/counters.log`. The optimized build may issue GCC longjmp clobber warnings. A failure path discards the computation and returns a status.

Run `make decoder-profile` for the separate warmed native selection matrix. Review `decoder/results/confirm/raw.csv` and `summary.csv` in the same directory. Record CPU, compiler, flags, selection mask, input distribution and batch length before comparing runs. Avoid running profiles concurrently, since they share fixture and result directories.
