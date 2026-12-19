#!/bin/sh
# Cross-check both encodings, including exact 30 degrees and the next sector.
set -eu
for kind in timing birth chart; do
    build/kala < "examples/$kind.json" > "build/$kind.json"
    build/kala < "examples/$kind.xml" > "build/$kind.xml"
    if grep -q '"error"\|<error>' "build/$kind.json" "build/$kind.xml"; then exit 1; fi
done
for ext in json xml; do
    build/kala --vargas-v1 < "examples/birth.$ext" > "build/$ext.bin"
done
test "$(wc -c <build/json.bin)" -eq 20
cmp build/json.bin build/xml.bin
printf '%s\n' '{"moon":30}' | build/kala | grep -q '"birth_pada":10'
