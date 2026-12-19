#define _GNU_SOURCE
#include "../runtime/khagola.h"
#include <time.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
static uint64_t ns(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC_RAW, &t);
    return (uint64_t)t.tv_sec * 1000000000 + t.tv_nsec;
}
static int cmp(const void *a, const void *b) {
    uint64_t x = *(uint64_t *)a, y = *(uint64_t *)b;
    return (x > y) - (x < y);
}
static long peak(void) {
    FILE *f = fopen("/proc/self/status", "r");
    char b[120];
    long v = -1;
    if (f) {
        while (fgets(b, sizeof b, f))
            if (sscanf(b, "VmHWM: %ld", &v) == 1)
                break;
        fclose(f);
    }
    return v;
}
int main(int argc, char **argv) {
    if (argc != 4)
        return 1;
    unsigned char buf[121][512], payload[20];
    size_t n[121];
    uint64_t lat[1210];
    for (int i = 0; i < 121; i++) {
        if (!fgets((char *)buf[i], 512, stdin))
            return 2;
        n[i] = strlen((char *)buf[i]);
        if (buf[i][n[i] - 1] != '\n')
            return 3;
    }
    int small = !strcmp(argv[2], "compact");
    uint64_t begin = 0, total = 0;
    for (int k = -121; k < 1210; k++) {
        int j = (k + 121) % 121;
        const unsigned char *p;
        size_t length;
        if (!k)
            begin = ns();
        uint64_t a = ns();
        if (small) {
            if (kh_chart20(buf[j], n[j], payload))
                return 4;
            length = 20;
        } else if (kh_request(buf[j], n[j], &p, &length))
            return 5;
        if (k >= 0) {
            lat[k] = ns() - a;
            total += length;
        }
    }
    uint64_t dt = ns() - begin;
    long rss = peak();
    qsort(lat, 1210, 8, cmp);
    printf("%s,%s,%s,%lu,%lu,%.3f,%.2f,%ld\n", argv[1], argv[2], argv[3], (unsigned long)lat[605],
           (unsigned long)lat[1197], 1210.0e9 / dt, total / 1210.0, rss);
}
