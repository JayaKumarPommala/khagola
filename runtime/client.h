#ifndef KH_CLIENT
#define KH_CLIENT
#include "v16_fast.h"
/* Only for validated V16/1 bytes. Buffer lengths are checked by the public API. */
static inline unsigned kh_ord(unsigned m) {
#if defined(__GNUC__)
    return (unsigned)__builtin_ctz(m);
#else
    unsigned j = 0;
    while (!(m & 1)) {
        j++;
        m >>= 1;
    }
    return j;
#endif
}
static inline unsigned kh_row(unsigned p, unsigned k) {
    unsigned q = p & 255, s = q * 57 >> 9;
    if (k == 0)
        return s;
    if (k == 5)
        return q % 12;
    unsigned u = q - 9 * s;
    if (k == 2)
        return (s + 4 * (u / 3)) % 12;
    unsigned t = (u * 3641 + 15) / 16 + (p >> 8);
    return (unsigned)kh_vxfield((s << 11) | t, k);
}
static inline uint8_t *kh_fragment(unsigned p, unsigned m, uint8_t *o) {
    uint64_t r = kh_vxdecode(p);
    while (m) {
        *o++ = (uint8_t)((r >> (kh_ord(m) * 4)) & 15);
        m &= m - 1;
    }
    return o;
}
#if defined(__GNUC__) && !defined(__clang__)
__attribute__((noinline, optimize("Os")))
#endif
static void kh_small(const uint8_t *in, unsigned n, unsigned m, uint8_t *o) {
    if (m == 65535) {
        for (unsigned i = 0; i < n; i++)
            v16_unpack(in[2 * i] + 256 * in[2 * i + 1], o + 16 * i);
    } else if (m == 37) {
        for (unsigned i = 0; i < n; i++) {
            unsigned q = in[2 * i];
            if (q < 108) {
                o[0] = kh_row(q, 0);
                o[1] = kh_row(q, 2);
                o[2] = kh_row(q, 5);
            } else
                kh_fragment(q + 256 * in[2 * i + 1], 37, o);
            o += 3;
        }
    } else if (!(m & (m - 1))) {
        unsigned k = kh_ord(m);
        for (unsigned i = 0; i < n; i++) {
            unsigned p = in[2 * i] + 256 * in[2 * i + 1];
            if ((p & 255) < 108)
                o[i] = (uint8_t)kh_row(p, k);
            else
                kh_fragment(p, m, o + i);
        }
    } else
        for (unsigned i = 0; i < n; i++) {
            unsigned p = in[2 * i] + 256 * in[2 * i + 1];
            if ((p & 255) < 108) {
                for (unsigned f = m; f; f &= f - 1)
                    *o++ = (uint8_t)kh_row(p, kh_ord(f));
            } else
                o = kh_fragment(p, m, o);
        }
}
#include "blocks.h"
/* Trusted packets only. Validate untrusted chart bytes through v16_select first.
 * Output is dense in increasing mask-bit order, popcount(m) bytes per body. */
static inline void v16_batch_trusted(const uint8_t *in, unsigned n, unsigned m, uint8_t *o) {
    if (!m || !n)
        return;
    if (n == 1) {
        unsigned q = in[0];
        if (q < 108) {
            if (m == 1) {
                *o = (uint8_t)(q * 57 >> 9);
                return;
            }
            if (m == 32) {
                *o = (uint8_t)(q % 12);
                return;
            }
            if (m == 4) {
                *o = (uint8_t)kh_row(q, 2);
                return;
            }
            if (m == 37) {
                o[0] = (uint8_t)(q * 57 >> 9);
                o[1] = (uint8_t)kh_row(q, 2);
                o[2] = (uint8_t)(q % 12);
                return;
            }
        } else {
            kh_fragment(q + 256 * in[1], m, o);
            return;
        }
    }
#ifdef KH_BLOCKS
    if (n >= 8 && m == 65535) {
        kh_all(in, n, o);
        return;
    }
    if (n >= 8 && (m == 37 || !(m & (m - 1)))) {
        kh_blocks(in, n, m, o);
        return;
    }
#endif
    kh_small(in, n, m, o);
}
#endif
