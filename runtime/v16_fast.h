#ifndef KHV16_TRUSTED_H
#define KHV16_TRUSTED_H
#include "../generated/varga.h"
#include <string.h>
#if defined(__BMI2__) && defined(__x86_64__)
#include <immintrin.h>
#endif
/* Fast path for trusted, canonical input. Native unsigned word q | r<<8.
   Contract 0 <= a,b < 360000000000 (nanodegrees). Closed forward arc. */
static inline uint16_t v16_ns(uint64_t a, uint64_t b) {
    uint32_t l = (uint32_t)kh_vxtick(a);
    if (a == b)
        return (uint16_t)kh_vxpoint(l);
    return (uint16_t)kh_vxarc(l, (uint32_t)kh_vxtick(b) + (b < a ? 181440U : 0));
}
/* Expand a trusted internal packet. Validate external codes via v16_decode first.
   The result is sixteen sign bytes, 15 for an unknown sign. */
static inline void v16_spread(uint64_t bits, uint8_t out[16]);
static inline void v16_unpack(uint16_t p, uint8_t out[16]) {
#ifdef KH_BYTE_VECTOR
    unsigned q = p & 255;
    if (q < 108) {
        unsigned s = q * 57 >> 9;
        unsigned t = (((q - 9 * s) * 3641 + 15) >> 4) + (p >> 8);
        _mm_storeu_si128((__m128i *)out, kh_vxbytes(s, t));
        return;
    }
#endif
    v16_spread(kh_vxdecode(p), out);
}
static inline void v16_spread(uint64_t bits, uint8_t out[16]) {
#if defined(__BMI2__) && defined(__x86_64__) && !defined(KH_SCALAR_ONLY)
    const uint64_t select = UINT64_C(0x0f0f0f0f0f0f0f0f);
    uint64_t lo = _pdep_u64(bits, select), hi = _pdep_u64(bits >> 32, select);
    memcpy(out, &lo, 8);
    memcpy(out + 8, &hi, 8);
#else
    for (unsigned j = 0; j < 16; j++)
        out[j] = (bits >> (4 * j)) & 15;
#endif
}
#endif
