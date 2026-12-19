#include "../runtime/client.h"
#include "../runtime/v16.h"
#include <stdio.h>
#include <assert.h>
#include <string.h>
static uint8_t input[2 * 18322];
static uint64_t ref[18322];
static unsigned count;
static void check(unsigned start, unsigned n, unsigned mask) {
    uint8_t dst[16 * 65 + 2];
    memset(dst, 254, sizeof dst);
    assert(n <= 65);
    v16_batch_trusted(input + 2 * start, n, mask, dst + 1);
    unsigned z = 1;
    for (unsigned j = 0; j < n; j++) {
        for (unsigned k = 0; k < 16; k++)
            if (mask & (1u << k)) {
                unsigned want = ref[j + start] >> (4 * k) & 15;
                if (dst[z] != want) {
                    fprintf(stderr, "mismatch n=%u mask=%x code=%u lane=%u got=%u expected=%u\n", n,
                            mask, input[2 * (j + start)] + input[2 * (j + start) + 1] * 256, k,
                            dst[z], want);
                    assert(0);
                }
                z++;
            }
    }
    assert(dst[0] == 254 && dst[z] == 254);
}
int main(void) {
    for (unsigned p = 0; p < 65536; p++) {
        uint8_t pair[2] = {(uint8_t)p, (uint8_t)(p >> 8)}, out[16];
        uint64_t bits = 0;
        int st = v16_decode(pair, &bits);
        assert(v16_select(pair, 37, out, 3) == st);
        if (st < 0)
            continue;
        for (unsigned k = 0; k < 16; k++) {
            assert(v16_select(pair, 1u << k, out, 1) == st);
            assert(out[0] == ((bits >> (k * 4)) & 15));
            assert(kh_vxone(p, k) == out[0]);
        }
        unsigned ix = count++;
        assert(ix < 18322);
        input[2 * ix] = pair[0];
        input[2 * ix + 1] = pair[1];
        ref[ix] = bits;
    }
    assert(count == 18322);
    for (unsigned state = 0; state < 2; state++) {
        if (state) {
            unsigned a = 0;
            for (unsigned i = 0; i < count; i++)
                if (input[2 * i] < 108) {
                    uint8_t pair[2];
                    memcpy(pair, input + 2 * i, 2);
                    memcpy(input + 2 * i, input + 2 * a, 2);
                    memcpy(input + 2 * a, pair, 2);
                    uint64_t u = ref[i];
                    ref[i] = ref[a];
                    ref[a++] = u;
                }
            assert(a == 1800);
        }
        for (unsigned base = 0; base < count; base += 32) {
            unsigned n = count - base < 32 ? count - base : 32;
            for (unsigned k = 0; k < 16; k++)
                check(base, n, 1u << k);
            check(base, n, 37);
            check(base, n, 65535);
            check(base, n, 0x9515);
        }
    }
    for (unsigned n = 1; n <= 65; n++)
        for (unsigned t = 0; t < 3; t++) {
            unsigned a = t == 0 ? 0 : t == 1 ? 1784 : count - n;
            for (unsigned k = 0; k < 16; k++)
                check(a, n, 1u << k);
            check(a, n, 37);
            check(a, n, 65535);
        }
    for (unsigned mask = 1; mask <= 65535; mask++) {
        check(500, 1, mask);
        check(7000, 1, mask);
    }
    uint8_t out[32] = {0}, bad[4] = {0, 0, 127, 0};
    assert(v16_select_batch(input, 20, 37, out, 30) == 0);
    memset(out, 99, 32);
    assert(v16_select_batch(bad, 4, 37, out, 6) == -1 && out[0] == 99);
    assert(v16_select_batch(input, 3, 37, out, 6) == -1);
    assert(v16_select_batch(input, 20, 37, out, 29) == -1);
    assert(v16_select_batch(input, 20, 0, out, 32) == -1);
    assert(v16_select_batch(NULL, 0, 37, NULL, 0) == 0);
    puts("All 65536 packet codes, 18322 valid packets, 16 fields, mixed and known blocks, lengths "
         "1..65, 65535 masks on two samples and bounds checks passed.");
}
