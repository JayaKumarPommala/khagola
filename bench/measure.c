#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
#include <inttypes.h>
#include <time.h>
#include <unistd.h>
#include "api.h"
#include "counters.c"
#ifndef NAME
#error NAME
#endif
enum { N = 8192, REPS = 32 };
static Input data[N];
static u16 codes[N];
static u64 times[N];
static volatile u64 sink;
static u64 now(int id) {
    struct timespec t;
    clock_gettime(id, &t);
    return (u64)t.tv_sec * 1000000000 + t.tv_nsec;
}
static long mem(const char *fn, const char *key) {
    FILE *f = fopen(fn, "r");
    if (!f)
        return -1;
    char b[256];
    long r = -1;
    while (fgets(b, sizeof b, f))
        if (!strncmp(b, key, strlen(key))) {
            sscanf(b + strlen(key), "%ld", &r);
            break;
        }
    fclose(f);
    return r;
}
static int cmp(const void *a, const void *b) {
    u64 x = *(const u64 *)a, y = *(const u64 *)b;
    return (x > y) - (x < y);
}
static u64 trial(unsigned phase, int reps, int sample) {
    u64 sum = 0;
    u8 out[16] = {0};
    for (int r = 0; r < reps; r++)
        for (unsigned i = 0; i < N; i++) {
            u64 st = sample ? now(CLOCK_MONOTONIC_RAW) : 0;
            switch (phase) {
            case 0:
                sum += encode(data[i]);
                break;
            case 1:
                decode(codes[i], out);
                break;
            case 2:
                pipeline(data[i], out);
                break;
#ifdef REF
            case 3:
                direct(data[i], out);
                break;
#endif
            default:
                break;
            }
            if (sample)
                times[i] = now(CLOCK_MONOTONIC_RAW) - st;
            if (phase)
                sum += out[i & 15];
        }
    sink = sum;
    return sum;
}
int main(int argc, char **argv) {
    if (argc != 4 || fread(data, sizeof(Input), N, stdin) != N)
        return 1;
    for (int i = 0; i < N; i++)
        codes[i] = encode(data[i]);
    if (!strcmp(argv[1], "verify")) {
        for (int i = 0; i < N; i++) {
            u8 a[16], b[16];
            decode(codes[i], a);
            pipeline(data[i], b);
            if (memcmp(a, b, 16))
                return 3;
#ifdef REF
            direct(data[i], b);
            if (memcmp(a, b, 16))
                return 4;
#endif
            fwrite(codes + i, 2, 1, stdout);
            fwrite(a, 1, 16, stdout);
        }
        return 0;
    }
    int cc = counter_open(0, 0), ci = counter_open(0, 1);
    if (cc < 0 || ci < 0)
        fprintf(stderr, "perf_event_open %s: %s\n", NAME, strerror(errno));
    const char *names[] = {"encode", "decode", "roundtrip", "direct", "timer"};
    for (unsigned p = 0; p < 5; p++) {
#ifndef REF
        if (p == 3)
            continue;
#endif
        trial(p, 3, 0);
        trial(p, 1, 1);
        if (cc >= 0)
            counter_begin(cc);
        if (ci >= 0)
            counter_begin(ci);
        u64 cpu = now(CLOCK_PROCESS_CPUTIME_ID), start = now(CLOCK_MONOTONIC_RAW);
        u64 checksum = trial(p, REPS, 0);
        u64 duration = now(CLOCK_MONOTONIC_RAW) - start,
            cpuns = now(CLOCK_PROCESS_CPUTIME_ID) - cpu;
        int64_t cycles = cc >= 0 ? counter_end(cc) : -1, inst = ci >= 0 ? counter_end(ci) : -1;
        long rss = mem("/proc/self/smaps_rollup", "Rss:"), hwm = mem("/proc/self/status", "VmHWM:");
        qsort(times, N, sizeof(u64), cmp);
        printf("%s,%s,%s,%s,%s,%u,%lu,%lu,%.4f,%.4f,%.2f,%ld,%ld,%ld,%ld,%lu\n", argv[1], argv[2],
               NAME, argv[3], names[p], N * REPS, (unsigned long)times[N / 2],
               (unsigned long)times[(N * 99 + 99) / 100 - 1], duration / (double)(N * REPS),
               cpuns / (double)(N * REPS), N * REPS * 1e9 / duration, rss, hwm, (long)cycles,
               (long)inst, (unsigned long)checksum);
    }
}
