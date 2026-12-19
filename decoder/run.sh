#!/bin/sh
set -eu
. bench/flags.sh
for mode in KH LUT;do
 flag=''
 if [ "$mode" = LUT ];then flag=-DTABLE;fi
 gcc $flags $flag -c decoder/worker.c -o build/c$mode.o
 gcc $flags ${SHAPES:-} decoder/timer.c build/c$mode.o -o build/c$mode
done
python3 decoder/measure.py "$@"
size build/cKH.o build/cLUT.o | tee decoder/results/$1/size.txt
