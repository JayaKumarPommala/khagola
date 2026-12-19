#!/bin/sh
set -eu
mkdir -p build results
make test
make native
make -C native/x86_64 check
export ASAN_OPTIONS=detect_leaks=0
for flags in '-DKH_SCALAR_ONLY' '-march=native' '-mavx2 -mbmi2 -mno-avx512f'; do
 case "$flags" in *-mavx2*) grep -qw avx2 /proc/cpuinfo && grep -qw bmi2 /proc/cpuinfo || continue ;; esac
 echo "Testing $flags"
 gcc -std=c11 -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=all $flags tests/sanitize.c runtime/v16.c -o build/san
 build/san
 gcc -std=c11 -O3 $flags tests/old-wire.c tests/wire.c -o build/old-wire
 build/old-wire
done
make sanitize
