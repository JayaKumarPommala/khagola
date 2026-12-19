// Native comparators. Build one implementation per executable. No link-time
// optimization across the harness boundary. All return sixteen sign bytes.
#include "api.h"
#include <string.h>
#ifdef CURRENT_C
#include "../runtime/v16_fast.h"
#elif defined(VREF)
#include "old/v16_fast.h"
#endif
#if defined(KH)
#ifdef BASE
#include "baseline.h"
#else
#include "../runtime/v16_fast.h"
#endif
#ifdef BASE
static inline void expand(u64 bits, u8 out[16]) {
    for (int j = 0; j < 16; j++)
        out[j] = (bits >> (4 * j)) & 15;
}
u16 encode(Input x) {
    u32 a = x.a * 504 / 1000000000ULL;
    if (x.a == x.b)
        return kh_vxpoint(a);
    return kh_vxarc(a, x.b * 504 / 1000000000ULL + (x.b < x.a ? 181440 : 0));
}
void decode(u16 p, u8 out[16]) {
    expand(kh_vxdecode(p), out);
}
#else
u16 encode(Input x) {
    return v16_ns(x.a, x.b);
}
void decode(u16 p, u8 out[16]) {
    v16_unpack(p, out);
}
#endif
#else
// Handwritten C.  Each label is calculated independently of the compiler.
#ifdef LUT
static const u8 table[1800][16] = {
#include "../build/table.inc"
};
_Static_assert(sizeof table == 28800, "lookup size");
#endif
static const u8 divs[] = {1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60};
static inline u32 previous(u32 u) {
    u32 g = u % 252;
#define LIMIT(k)                                                                                   \
    if (u % k < g)                                                                                 \
    g = u % k
    LIMIT(336);
    LIMIT(378);
    LIMIT(560);
    LIMIT(630);
    LIMIT(945);
    LIMIT(2160);
#undef LIMIT
    return u - g;
}
// Group by disjoint boundary families to get a dense LUT address.
static inline u32 address(u32 u) {
    if (u % 252 == 0)
        return u / 252;
    if (u % 336 == 0)
        return 60 + u / 504;
    if (u % 378 == 0)
        return 90 + u / 756;
    if (u % 560 == 0)
        return 110 + u / 840;
    if (u % 630 == 0)
        return 128 + u / 1890;
    if (u % 945 == 0)
        return 136 + u / 1890;
    return 143 + u / 2160;
}
static inline u32 inverse(u32 i) {
    if (i < 60)
        return i * 252;
    if (i < 90)
        return ((i - 60) * 3 / 2 + 1) * 336;
    if (i < 110)
        return (2 * (i - 90) + 1) * 378;
    if (i < 128)
        return ((i - 110) * 3 / 2 + 1) * 560;
    if (i < 136)
        return ((i - 128) / 2 * 6 + 1 + 4 * (i & 1)) * 630;
    if (i < 144)
        return (2 * (i - 136) + 1) * 945;
    return (i - 143) * 2160;
}
static inline int change(u32 s, u32 x, int i) {
    if (i == 12) {
        u32 dg = x / 504;
        if (s & 1)
            return 504 * (dg < 5 ? 5 : dg < 12 ? 12 : dg < 20 ? 20 : dg < 25 ? 25 : 30);
        return 504 * (dg < 5 ? 5 : dg < 10 ? 10 : dg < 18 ? 18 : dg < 25 ? 25 : 30);
    }
    u32 w = 15120 / divs[i], n = (x / w + 1) * w;
    if (n == 15120 && (i == 1 || (!(s & 1) && (i == 6 || i == 10))))
        n += w;
    return n;
}
static inline void compute(u32 s, u32 t, u8 *o) {
#ifdef CURRENT_C
    v16_spread(kh_vxexpand(s, t), o);
#elif defined(VREF)
    v16_spread(kh_vxexpand(s, t), o);
#else
    u32 e = s & 1, g = t * 30 >> 11;
#define J(d) ((t * (d)) >> 11)
    o[0] = s;
    o[1] = 3 + (e ^ 1 ^ J(2));
    o[2] = (s + J(3) * 4) % 12;
    o[3] = (s + J(4) * 3) % 12;
    o[4] = (s + 6 * e + J(7)) % 12;
    o[5] = (9 * s + J(9)) % 12;
    o[6] = (s + 8 * e + J(10)) % 12;
    o[7] = (s + J(12)) % 12;
    o[8] = (s % 3 * 4 + J(16)) % 12;
    o[9] = (s * 8 + J(20)) % 12;
    o[10] = (4 - e + J(24)) % 12;
    o[11] = (s % 4 * 3 + J(27)) % 12;
    o[12] = e ? (g < 5    ? 1
                 : g < 12 ? 5
                 : g < 20 ? 11
                 : g < 25 ? 9
                          : 7)
              : (g < 5    ? 0
                 : g < 10 ? 10
                 : g < 18 ? 8
                 : g < 25 ? 2
                          : 6);
    o[13] = (e * 6 + J(40)) % 12;
    o[14] = (4 * (s % 3) + J(45)) % 12;
    o[15] = (s + J(60)) % 12;
#undef J
#endif
}
static inline u16 exact(u32 s, u32 u) {
#ifdef LUT
    return s * 150 + address(u);
#else
    u32 p = u / 1680;
    return (9 * s + p) | ((((u * 2048 + 15119) / 15120) - (p * 2048 + 8) / 9) << 8);
#endif
}
u16 encode(Input x) {
    u32 a = x.a * 504 / 1000000000ULL, s = a / 15120, left = a % 15120, u = previous(left);
    if (x.a == x.b)
        return exact(s, u);
    u32 b = x.b * 504 / 1000000000ULL + (x.b < x.a ? 181440 : 0) - s * 15120;
    if (b - left >= 15120) {
#ifdef LUT
        return 65535;
#else
        return 108;
#endif
    }
    if (b < 15120 && previous(b) == u)
        return exact(s, u);
    u32 last = 0, ix = 0, n = 0;
#pragma GCC unroll 16
    for (int i = 0; i < 16; i++) {
        u32 z = change(s, left, i);
        if (z <= b) {
            n++;
            if (z > last) {
                last = z;
                ix = i;
            }
        }
    }
    if (!n)
        return exact(s, u);
#ifdef LUT
    if (n == 16)
        return 65535;
    return 32768 + 16 * (s * 150 + address(u)) + ix;
#else
    if (n == 16)
        return 108;
    u32 h = 16 * (s * 150 + address(u)) + ix;
    return 128 + (h & 127) + ((h >> 7) << 8);
#endif
}
void decode(u16 p, u8 *o) {
#ifdef CURRENT_C
    v16_unpack(p, o);
    return;
#endif
#ifdef LUT
    if (p < 1800) {
        memcpy(o, table[p], 16);
        return;
    }
    if (p == 65535) {
        memset(o, 15, 16);
        return;
    }
    u32 h = p - 32768;
#else
    u32 q = p & 255;
    if (q < 108) {
        compute(q / 9, (q % 9 * 2048 + 8) / 9 + (p >> 8), o);
        return;
    }
    if (q == 108) {
        memset(o, 15, 16);
        return;
    }
    u32 h = (p & 127) | ((p >> 8) << 7);
#endif
    u32 id = h >> 4, s = id / 150, left = inverse(id % 150);
    int cutoff = change(s, left, h & 15);
#ifdef LUT
    memcpy(o, table[id], 16);
#else
    compute(s, (left * 2048 + 15119) / 15120, o);
#endif
#pragma GCC unroll 16
    for (int i = 0; i < 16; i++)
        if (change(s, left, i) <= cutoff)
            o[i] = 15;
}
#endif
// This is the complete producer + client path with an in-process packet handoff.
void pipeline(Input x, u8 *o) {
    decode(encode(x), o);
}
#if !defined(KH) && !defined(LUT)
// Direct C signs when no packet is needed, bypass both encoding and decoding.
void direct(Input x, u8 *o) {
    u32 a = x.a * 504 / 1000000000ULL, s = a / 15120, u = a % 15120, e = s % 2;
#define J(d) ((u * (d)) / 15120)
    u32 g = u / 504;
    o[0] = s;
    o[1] = 3 + (e ^ 1 ^ J(2));
    o[2] = (s + J(3) * 4) % 12;
    o[3] = (s + J(4) * 3) % 12;
    o[4] = (s + 6 * e + J(7)) % 12;
    o[5] = (9 * s + J(9)) % 12;
    o[6] = (s + 8 * e + J(10)) % 12;
    o[7] = (s + J(12)) % 12;
    o[8] = (s % 3 * 4 + J(16)) % 12;
    o[9] = (s * 8 + J(20)) % 12;
    o[10] = (4 - e + J(24)) % 12;
    o[11] = (s % 4 * 3 + J(27)) % 12;
    o[12] = e ? (g < 5    ? 1
                 : g < 12 ? 5
                 : g < 20 ? 11
                 : g < 25 ? 9
                          : 7)
              : (g < 5    ? 0
                 : g < 10 ? 10
                 : g < 18 ? 8
                 : g < 25 ? 2
                          : 6);
    o[13] = (e * 6 + J(40)) % 12;
    o[14] = (4 * (s % 3) + J(45)) % 12;
    o[15] = (s + J(60)) % 12;
#undef J
    if (x.b != x.a) {
        u32 b = x.b * 504 / 1000000000ULL + (x.b < x.a ? 181440 : 0) - 15120 * s;
#pragma GCC unroll 16
        for (int i = 0; i < 16; i++)
            if ((u32)change(s, u, i) <= b)
                o[i] = 15;
    }
}
#endif
