#!/bin/sh
# Compare the assembly ABI and both text formats with the portable fixtures.
# Run from the root after make test and make native.
set -eu
target=native/x86_64/build
for suite in boundary stress; do
    "$target/kalachakra" <"build/$suite.bin" >"$target/$suite.out"
    build/kala --binary <"build/$suite.bin" | cmp - "$target/$suite.out"
done
for suite in wire extra; do
    "$target/kala" --lines <"build/$suite.txt" >"$target/$suite.out"
    build/kala --lines <"build/$suite.txt" | cmp - "$target/$suite.out"
done
