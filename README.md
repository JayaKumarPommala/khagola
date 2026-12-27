# Khagola · Astro-Kalachakra

Calculate Kālachakra Daśā periods, inspect a nine-graha chart, or decode sixteen divisional charts from a 20-byte response. The calculations and request rules live in [Khagola source](src). The offline application runs locally.

[Quick start](#quick-start) · [Engine design](docs/architecture.md) · [Requests](docs/requests.md) · [Binary ABI](docs/ABI.md) · [V16/1](docs/v16.md) · [Testing and benchmarks](docs/verification.md) · [Development](CONTRIBUTING.md)

[Live application](https://vedicastronomy.github.io/) · [Project mirror](https://jayakumarpommala.github.io/khagola/) · [Linux API and hosting](docs/server.md) · [Automatic deployment and recovery](docs/pages.md)

## Quick start

Use a Unix-like shell with GNU Make 4.3+, Node.js 20+ and a hosted C11 compiler. The regular build has no npm dependencies. Run from the repository root.

```sh
git clone --branch engine/astro-kalachakra --single-branch https://github.com/JayaKumarPommala/khagola.git
cd khagola
make
printf '%s\n' '{"moon":30}' | build/kala
build/kala < examples/birth.xml
```

The first response includes `"birth_pada":10`. The timing API displays one-based pādas. The corresponding zero-based absolute index in the compact protocol is 9.

### Linux HTTP server

Install libmicrohttpd development headers and run `make server-test`, then `build/khagola-server`. Open http://127.0.0.1:8080/ for the embedded UI. The same Linux process serves the page and computes each chart. The browser receives no WebAssembly engine on this URL. See the [HTTP API, Docker, systemd and optional Pages connection](docs/server.md). Browser calculation stays local by default.

### Offline chart

```sh
make offline
```

Open **Khagola-Offline.html** in a browser with WebAssembly and BigInt support. The bundle embeds the chart, WebAssembly module, city list and icons. The sample loads locally. References to external publications open only when followed. For development, serve the repository root on a local HTTP server and open `/web/` after `make generate`.

### Compact chart client

```sh
build/kala --vargas-v1 < examples/birth.json > build/chart.bin
wc -c < build/chart.bin
node examples/chart-client.mjs
node examples/select.mjs
```

A successful chart contains 20 bytes. The default client computes only the requested fields from the packet. An optional lookup reader shares one index across all twelve signs. See [the encoding and status rules](docs/v16.md).

## Choose a build

| Target | Command | Output and dependencies |
| --- | --- | --- |
| Hosted CLI | `make` | `build/kala` uses the C runtime and math library. |
| Direct WebAssembly | `make generate` | `generated/kernel.wasm`, `kala.wasm` and `varga.wasm`. Only Node.js is needed during generation. |
| Native V16 library | `make client` | `build/libv16.so` on Linux. See [v16.h](runtime/v16.h). |
| Offline app | `make offline` | One generated HTML file with the full WebAssembly engine. |
| Linux x86-64 | `make native` | Static syscall executables for the pre-V16 application. See [native profile](native/x86_64/README.md). |

Python is used for tests, fixture generation and comparison benchmarks. No production calculation requires Python. The portable compiler is implemented in JavaScript. It supports the language subset used here.

For a CMake build with Node.js and CMake 3.16+ installed, run the following commands in a writable checkout.

```sh
cmake -S . -B out -DCMAKE_BUILD_TYPE=Release
cmake --build out --config Release
```

CMake builds a static library and, on desktop targets, a CLI. The verified host is Linux x86-64. Cross-platform builds require their own SDK and target validation.

## Verify a change

```sh
make test
make verify-native
make benchmark
```

The first command needs Python 3.11+ and Linux shared-library support. The second also requires Linux x86-64 and GNU binutils. The third measures the JS/WebAssembly client under Node.js. [Verification notes](docs/verification.md) explain the datasets, numerical tolerances, browser runner and profiling tools.

## Scope and provenance

This branch ports the [Astro-kalachakra project](https://github.com/JayaKumarPommala/Astro-kalachakra/tree/35e0b4c0462c659b4257946b32763fc9c23a01c6) into Khagola. The chart interface and Python comparison code derive from that project. [Data and icon credits](web/credits.txt) accompany the offline app. The rules implement a particular set of conventions. Agreement with the included reference establishes implementation compatibility. It does not authenticate a historical edition or measure physical ephemeris accuracy.

## Experimental Siddhāntic Virtual Machine (SVM)

This branch adds an independent integer execution target for the existing Khagola language. See [SVM architecture, model interfaces and current limits](docs/SVM.md). Run `make svm-test` and `make svm-demo` using Node.js; the existing native and WebAssembly targets remain separate. Lagadha now has the full accessible reference calendar and source-rule port; see [Lagadha on SVM](docs/LAGADHA.md) and run `make lagadha-test`. Sūrya Siddhānta remains mean-motion only.

### Lagadha sky API

Use `require('./runtime/lagadha.cjs').chart({day:'915/62'})` or `make lagadha-api` for a local JSON service. The response contains Earth, planets, stars and all sixteen supported V16 charts, with unavailable positions explicitly marked. See [simple chart API](docs/LAGADHA_API.md); run `make sky-test`.

### Date and time of birth (v0.4)

Configure a Lagadha epoch once with `L.create({epoch: ...})` or set `LAGADHA_EPOCH` before starting `make lagadha-api`. Send birth date/time, UTC offset or IANA timezone, and Earth latitude/longitude. The engine derives model time, intercalation boundaries, Sun/Moon, nakshatras, tithi and chart projections. See [birth API](docs/LAGADHA_BIRTH.md). Run `make birth-test`.

### Shared model engine (v0.5)

Use `require('./runtime/sky.cjs').create({model:'lagadha',epoch: ...})` to configure once, then call `birth(request)`. Earth, planets and stars share one model snapshot. The same interface accepts the experimental `surya-siddhanta-mean` profile. See [shared engine architecture and work measurements](docs/SHARED_ENGINE.md); run `make shared-test`.

### Opt-in diagnostics

Set `diagnostics: true` on a chart request for VM work, invariant checks and sanitized trap information. Configure a host `logger` callback for streamed records, or set `KHAGOLA_LOG=1` for the localhost server. See [diagnostics and calendar-boundary audit](docs/DIAGNOSTICS.md); run `make diagnostics-test`.
