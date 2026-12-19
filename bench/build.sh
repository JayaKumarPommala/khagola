#!/bin/sh
set -eu
. bench/flags.sh
mkdir -p build results
for t in KH LUT REF BASE VREF SCALAR ${EXTRA_WORKER:-}; do
 extra=""; if [ "$t" = BASE ]; then extra="-DKH"; fi
 if [ "$t" = SCALAR ]; then extra="-DKH -DKH_SCALAR_ONLY"; fi
 gcc $flags $extra -D$t -c bench/implement.c -o build/$t.o
 gcc $flags $extra -D$t -DNAME=\"$t\" bench/measure.c build/$t.o -o build/$t
done
