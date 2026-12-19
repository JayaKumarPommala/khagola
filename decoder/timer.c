#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <time.h>
#include <sys/resource.h>
#include <unistd.h>
typedef uint8_t byte;
extern void client(const byte *, unsigned, unsigned, byte *);
enum { N = 8192 };
static byte in[2 * N], ref[16 * N], out[16 * N];
static uint64_t now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC_RAW, &t);
    return t.tv_sec * 1000000000ull + t.tv_nsec;
}
static unsigned long rss(void) {
    FILE *f = fopen("/proc/self/status", "r");
    char ln[160];
    unsigned long v = 0;
    while (f && fgets(ln, sizeof ln, f))
        if (sscanf(ln, "VmHWM: %lu", &v) == 1)
            break;
    if (f)
        fclose(f);
    return v;
}
static int cmp(const void *a, const void *b) {
    uint64_t x = *(const uint64_t *)a, y = *(const uint64_t *)b;
    return (x > y) - (x < y);
}
static uint64_t times[128];
static volatile uint64_t sink;
int main(int argc, char **argv) {
    if (argc != 5 || fread(in, 1, sizeof in, stdin) != sizeof in ||
        fread(ref, 1, sizeof ref, stdin) != sizeof ref)
        return 2;
    const unsigned shapes[] = {8192, 10, 1};
    unsigned counts[] = {1,   2,    4,    8,    16,   32,    64,    128, 256,
                         512, 1024, 2048, 4096, 8192, 16384, 32768, 37,  65535};
    for (unsigned a = 0; a < 18; a++) {
        unsigned m = counts[a], w = __builtin_popcount(m);
        for (unsigned j = 0; j < 3; j++) {
#ifndef ALL_SHAPES
            if (j && m != 1 && m != 4 && m != 32 && m != 37 && m != 65535 && m != 4096 &&
                m != 32768)
                continue;
#endif
            unsigned len = shapes[j], n = N / len * len;
            for (unsigned i = 0; i < n; i += len)
                client(in + 2 * i, len, m, out + i * w);
            unsigned z = 0;
            for (unsigned i = 0; i < n; i++)
                for (unsigned k = 0; k < 16; k++)
                    if ((m >> k) & 1) {
                        if (out[z++] != ref[i * 16 + k]) {
                            fprintf(stderr, "Mismatch %s %u %u at %u,%u\n", argv[1], len, m, i, k);
                            return 3;
                        }
                    }
            unsigned reps = atoi(argv[4]);
            for (unsigned r = 0; r < 128; r++) {
                unsigned i = (r * 271u % (N / len)) * len;
                uint64_t t = now();
                client(in + 2 * i, len, m, out);
                times[r] = now() - t;
            }
            uint64_t t = now();
            for (unsigned r = 0; r < reps; r++) {
                for (unsigned i = 0; i < n; i += len)
                    client(in + 2 * i, len, m, out + i * w);
                sink += out[r % z];
            }
            uint64_t dt = now() - t;
            qsort(times, 128, sizeof(uint64_t), cmp);
            printf("%s,%s,%s,%u,%u,%u,%.6f,%lu,%lu,%lu\n", argv[1], argv[2], argv[3], m, len,
                   n * reps, dt / (double)(n * reps), (unsigned long)times[64],
                   (unsigned long)times[126], rss());
        }
    }
}
