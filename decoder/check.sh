#!/bin/sh
set -eu
mkdir -p build
for flags in '-O3 -march=native' '-O2 -DKH_SCALAR_ONLY' '-O2 -mavx2 -mbmi2 -mno-avx512f' '-O1 -march=native -fsanitize=undefined,address -fno-sanitize-recover=all -fno-omit-frame-pointer';do
 case "$flags" in *-mavx2*) grep -qw avx2 /proc/cpuinfo && grep -qw bmi2 /proc/cpuinfo || continue ;; esac
 echo "$flags"
 gcc -std=c11 $flags decoder/check.c runtime/v16.c runtime/client.c -o build/select-check
 ASAN_OPTIONS=detect_leaks=0 build/select-check
done
node decoder/check.mjs
