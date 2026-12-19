# Legacy no-libc target. Keep the six pre-V16 application modules separated.
.DELETE_ON_ERROR:
.PHONY: all clean check
all: build/kala build/kalachakra
INPUTS := $(filter-out ../../src/varga.kha,$(wildcard ../../src/*.kha))
ASSETS := $(wildcard ../../web/*.* ../../web/icons/*.svg web/*.*)
build/ready: $(INPUTS) $(wildcard overrides/*.kha) Makefile
	mkdir -p build src
	cp $(INPUTS) src/
	cp overrides/*.kha src/
	touch $@
build/khc: compiler/khc.s | build/ready
	as --64 $< -o build/compiler.o
	ld -z noexecstack -o $@ build/compiler.o
build/checked: build/khc build/ready
	build/khc <src/kalachakra.kha > build/engine.bin
	cat src/[0-9]*.kha | build/khc > build/app.bin
	touch $@
build/assets.inc: $(ASSETS) Makefile | build/ready
	mkdir -p build/web
	cp -r ../../web/. build/web/
	cp web/*.* build/web/
	: >$@
	for f in build/web/*.* build/web/icons/*.svg; do name=$${f#build/web/}; mime=$${name##*.}; if [ "$$mime" = txt ]; then mime=plain; fi; echo "asset $$name,$$mime,$$name" >>$@; done
build/%.s: build/checked $(wildcard opt/*.cjs opt/*.kha)
	node opt/backend.cjs 12 $* $@
build/main.o: build/app.s build/assets.inc $(wildcard opt/*.s compiler/*.s)
	as --64 --defsym FAST_RATIO=1 opt/main.s -o $@
build/core.o: build/core.s $(wildcard opt/*.s)
	as --64 opt/runtime.s -o $@
build/kala: build/main.o build/core.o
	ld -z noexecstack -o $@ $^
build/kalachakra: compiler/stream.s build/core.o
	as --64 $< -o build/stream.o
	ld -z noexecstack -o $@ build/stream.o build/core.o
check: all
	build/kala <../../examples/timing.json | grep -q '"birth_pada"'
clean:
	rm -rf build src
