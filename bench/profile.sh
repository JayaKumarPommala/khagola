#!/bin/sh
set -eu
mkdir -p results build
. bench/flags.sh
gcc $flags -fPIC -shared runtime/v16.c -o build/v16.so
python3 -u tests/v16check.py > results/exact.log
python3 bench/data.py
sh bench/build.sh
python3 -u bench/drive.py > results/run.log
python3 bench/summary.py
cat results/run.log
