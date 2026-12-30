.DELETE_ON_ERROR:
CC ?= cc
CFLAGS ?= -std=c11 -O2 -Wall -Wextra -pedantic-errors -fno-fast-math -ffp-contract=off
PYTHON ?= python3
APP := runtime/kernel.c runtime/application.c runtime/cli.c
HEADERS := $(wildcard runtime/*.h)
SOURCES := $(wildcard src/*.kha compiler/*.cjs)
OUTPUTS := generated/application.inc generated/kernel.inc generated/varga.h \
           generated/kala.wasm generated/kernel.wasm generated/varga.wasm
.PHONY: all generate regenerate offline test codec client client-test chart-test \
        benchmark browser-benchmark profile decoder-profile native sanitize clean

all: build/kala
generate: $(OUTPUTS)
# One compiler invocation emits all six artifacts, even under a parallel build.
$(OUTPUTS) &: $(SOURCES)
	node compiler/verify-grid.cjs
	node compiler/wasm.cjs
regenerate:
	$(MAKE) -B generate
	$(MAKE) offline
build:
	mkdir -p $@
build/kala: $(APP) $(HEADERS) $(OUTPUTS) | build
	$(CC) $(CFLAGS) $(APP) -lm -o $@
offline: Khagola-Offline.html
Khagola-Offline.html: $(OUTPUTS) khagola.mjs tools/bundle.cjs $(wildcard web/*.* web/icons/*.svg)
	node tools/bundle.cjs
client: build/libv16.so
build/libv16.so: runtime/client.c runtime/v16.c $(HEADERS) $(OUTPUTS) | build
	$(CC) $(CFLAGS) -fPIC -shared runtime/client.c runtime/v16.c -o $@
codec: all
	$(CC) $(CFLAGS) -fPIC -shared runtime/v16.c -o build/v16.so
	$(PYTHON) tests/v16check.py
	node tests/v16wasm.mjs
	$(PYTHON) tests/charts.py
chart-test: generate
	cd bench/client && node validate.mjs
client-test: all
	sh decoder/check.sh
test: all offline codec chart-test
	sh tests/cli.sh
	node examples/chart-client.mjs
	$(PYTHON) tests/corpus.py
	$(PYTHON) tests/verify.py build/kala
	$(PYTHON) tests/verify.py tests/runner.mjs
	node tests/offline.cjs
	node decoder/check.mjs
	KALA_BIN=build/kala $(PYTHON) tests/validate.py
	$(CC) $(CFLAGS) examples/select.c runtime/client.c runtime/v16.c -o build/select
	build/select
sanitize: all
	$(PYTHON) tests/corpus.py
	$(CC) $(CFLAGS) -O1 -g -fno-omit-frame-pointer -fsanitize=address,undefined -fno-sanitize-recover=all $(APP) -lm -o build/checked
	ASAN_OPTIONS=detect_leaks=0 $(PYTHON) tests/verify.py build/checked
benchmark: chart-test | build
	cd bench/client && node node.mjs
browser-benchmark: generate
	cd bench/client && node generate.cjs && node smoke.cjs
profile: all
	sh bench/profile.sh
	sh bench/charts.sh
decoder-profile: codec
	$(PYTHON) bench/data.py
	sh bench/build.sh
	$(PYTHON) decoder/inputs.py
	SHAPES=-DALL_SHAPES sh decoder/run.sh confirm 15
	node decoder/node-cost.mjs > decoder/results/node.csv
	$(PYTHON) decoder/checkmask.py
native:
	$(MAKE) -C native/x86_64
clean:
	rm -rf build generated Khagola-Offline.html bench/client/Khagola-Browser-Benchmark.html
	$(MAKE) -C native/x86_64 clean

.PHONY: verify-native
verify-native: all native
	$(PYTHON) tests/corpus.py
	sh native/x86_64/check-corpus.sh

.PHONY: pages
pages: generate
	node tools/pages.mjs $(if $(REVISION),"$(REVISION)")

# Linux HTTP transport. Only the server gives each worker its own engine state.
.PHONY: server server-test
server: build/khagola-server
build/renderer.inc build/renderer.bin &: server/pack.mjs $(wildcard web/*.* web/icons/*.svg) | build
	node server/pack.mjs
build/khagola-server: server/main.c server/renderer.S build/renderer.inc build/renderer.bin runtime/kernel.c runtime/application.c $(HEADERS) $(OUTPUTS) | build
	$(CC) $(CPPFLAGS) $(CFLAGS) -DKH_SERVER -pthread $(filter %.c %.S,$^) $(LDFLAGS) -lmicrohttpd -lm -o $@
server-test: server all
	node tests/server.mjs

# Experimental generic integer SVM target (no C compiler required).
.PHONY: svm-test svm-demo
svm-test:
	node tests/svm.cjs
svm-demo:
	node compiler/svm.cjs lagadha 915 62
	node compiler/svm.cjs surya-siddhanta -1 2

.PHONY: lagadha-test
lagadha-test:
	node tests/lagadha.cjs

.PHONY: sky-test lagadha-api
sky-test:
	node tests/sky.cjs
lagadha-api:
	node runtime/lagadha-server.cjs

.PHONY: birth-test
birth-test:
	node tests/birth-time.cjs

.PHONY: shared-test
shared-test:
	node tests/shared-engine.cjs

.PHONY: diagnostics-test
diagnostics-test:
	node tests/diagnostics.cjs

.PHONY: events-test ss-event-scan
events-test:
	node tests/events.cjs
ss-event-scan:
	node tools/ss-event-scan.cjs 1900 2100 GRETIL_NUMBER_WORDS

.PHONY: atharvana-test
atharvana-test:
	node tests/atharvana.cjs
	node tests/atharvana-integration.cjs

.PHONY: synchronization-test
synchronization-test:
	node tests/synchronization.cjs
	node tests/synchronization-study.cjs

.PHONY: multi-rules-test
multi-rules-test:
	node tests/multi-rules.cjs
	node tests/multi-rules-chart.cjs
	node tests/multi-rules-study.cjs

.PHONY: pending-geometry-test
pending-geometry-test:
	node tests/pending-geometry.cjs
	node tests/ss-manda.cjs

.PHONY: ss-planets-test
ss-planets-test:
	node tests/ss-planets.cjs
	node tests/ss-planets-chart.cjs

.PHONY: continuous-observer-test
continuous-observer-test:
	node tests/continuous-observer.cjs

.PHONY: classical-muhurta-test
classical-muhurta-test:
	node tests/classical-muhurta.cjs
	node tests/solar-dagdha.cjs

.PHONY: classical-completion
classical-completion:
	node tools/classical-completion.cjs --test

.PHONY: dipaka-windows-test
dipaka-windows-test:
	node tests/dipaka-windows.cjs
	node tests/dipaka-cycles.cjs

.PHONY: muhurta-engine-test
muhurta-engine-test:
	node tests/muhurta-engine.cjs
	node tests/muhurta-architecture.cjs
	node tools/sync-muhurta-profiles.cjs --check

.PHONY: muhurta-architecture-test
muhurta-architecture-test:
	node tests/muhurta-architecture.cjs
	node tools/sync-muhurta-profiles.cjs --check

.PHONY: dipaka-ghata-test
dipaka-ghata-test:
	node tests/dipaka-ghata-vedha.cjs

.PHONY: dipaka-activities-test
dipaka-activities-test:
	node tests/dipaka-activities.cjs

.PHONY: dipaka-temporal-test
dipaka-temporal-test:
	node tests/dipaka-temporal.cjs

.PHONY: muhurta-consolidated-test muhurta-completion-check
muhurta-consolidated-test:
	node tests/muhurta-consolidated.cjs
muhurta-completion-check:
	node tools/classical-completion.cjs --require-complete

.PHONY: muhurta-source-recovery-test
muhurta-source-recovery-test:
	node tests/muhurta-source-recovery.cjs

.PHONY: muhurta-corpus-continuation-test
muhurta-corpus-continuation-test:
	node tests/muhurta-corpus-continuation.cjs

.PHONY: muhurta-candidate-closure-test
muhurta-candidate-closure-test:
	node tests/muhurta-candidate-closure.cjs

.PHONY: muhurta-extraction-closure-test
muhurta-extraction-closure-test:
	node tests/muhurta-extraction-closure.cjs

.PHONY: muhurta-nirnaya-test
muhurta-nirnaya-test:
	node tests/muhurta-nirnaya.cjs

.PHONY: muhurta-activity-knowledge-test
muhurta-activity-knowledge-test:
	node tests/muhurta-activity-knowledge.cjs

.PHONY: muhurta-bala-test
muhurta-bala-test:
	node tests/muhurta-bala.cjs

.PHONY: muhurta-relief-test
muhurta-relief-test:
	node tests/muhurta-relief.cjs

.PHONY: muhurta-parihara-test
muhurta-parihara-test:
	node tests/muhurta-parihara.cjs

.PHONY: muhurta-moon-parihara-test
muhurta-moon-parihara-test:
	node tests/muhurta-moon-parihara.cjs

.PHONY: muhurta-cintamani-gochara-test
muhurta-cintamani-gochara-test:
	node tests/muhurta-cintamani-gochara.cjs

.PHONY: muhurta-cintamani-geometry-test
muhurta-cintamani-geometry-test:
	node tests/muhurta-cintamani-geometry.cjs

.PHONY: muhurta-mala-lunar-gochara-test
muhurta-mala-lunar-gochara-test:
	node tests/muhurta-mala-lunar-gochara.cjs
