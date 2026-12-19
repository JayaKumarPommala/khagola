#include <stdint.h>
#include <string.h>
typedef uint8_t byte;
#ifdef TABLE
#define LUT
#include "../bench/implement.c"
static inline void table_sel(unsigned p, unsigned m, byte *o) {
    if (p < 1800) {
        if (m == 65535) {
            memcpy(o, table[p], 16);
            return;
        }
        if (!(m & (m - 1))) {
            *o = table[p][__builtin_ctz(m)];
            return;
        }
        if (m == 37) {
            o[0] = table[p][0];
            o[1] = table[p][2];
            o[2] = table[p][5];
            return;
        }
    }
    if (p < 1800) {
        while (m) {
            *o++ = table[p][__builtin_ctz(m)];
            m &= m - 1;
        }
        return;
    }
    if (p == 65535) {
        memset(o, 15, __builtin_popcount(m));
        return;
    }
    unsigned h = p - 32768, id = h >> 4, s = id / 150, left = inverse(id % 150);
    int cut = change(s, left, h & 15);
    if (m == 65535) {
        decode(p, o);
        return;
    }
    while (m) {
        unsigned k = __builtin_ctz(m);
        *o++ = change(s, left, k) <= cut ? 15 : table[id][k];
        m &= m - 1;
    }
}
void client(const byte *in, unsigned n, unsigned m, byte *o) {
    unsigned w = __builtin_popcount(m);
    if (w == 1) {
        unsigned col = __builtin_ctz(m);
        for (unsigned i = 0; i < n; i++) {
            unsigned p = in[2 * i] + 256 * in[2 * i + 1];
            if (p < 1800)
                o[i] = table[p][col];
            else
                table_sel(p, m, o + i);
        }
    } else if (m == 65535) {
        for (unsigned i = 0; i < n; i++) {
            unsigned p = in[2 * i] + 256 * in[2 * i + 1];
            if (p < 1800)
                memcpy(o + 16 * i, table[p], 16);
            else
                decode(p, o + 16 * i);
        }
    } else
        for (unsigned i = 0; i < n; i++)
            table_sel(in[2 * i] + 256 * in[2 * i + 1], m, o + w * i);
}
#else
#include "../runtime/v16_fast.h"
#include "../runtime/client.h"
void client(const byte *in, unsigned n, unsigned m, byte *o) {
    v16_batch_trusted(in, n, m, o);
}
#endif
