#!/bin/sh
set -eu
python3 tests/charts.py >results/chart-validation.log
. bench/flags.sh
gcc $flags runtime/kernel.c runtime/application.c bench/charts.c -lm -o build/chart-worker
cpu=$(python3 -c 'import os;print(min(os.sched_getaffinity(0)))')
{
echo format,mode,trial,p50_ns,p99_ns,charts_per_second,mean_bytes,peak_KiB
for i in 1 2 3 4 5;do
 for ext in jsonl xml;do
   for mode in compact full;do
    taskset -c "$cpu" build/chart-worker "$ext" "$mode" "$i" <build/births.$ext
   done
 done
done
} >results/chart-profile.csv
