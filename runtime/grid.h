// Native lowering for vxleft. Input is a tick within one sign, x < 15120.
#include <immintrin.h>
static inline uint32_t kh_vxleft(uint32_t x) {
    // Seven reciprocal products and one duplicate D60 lane.
    // q = x*ceil(2^23/k) >> 23. Quotients for the first six are exact.
    // D7 may overestimate for x=10799,12959,15119 (see generation checks).
    // In that case the unsigned distance wraps and loses the minimum.
    // The correct D7 distance would exceed 2100, while D60 is at most 251.
    const __m128i m = _mm_setr_epi16(-32247, 24967, 22193, 14980, 13316, 8877, 3884, -32247);
    const __m128i neg = _mm_setr_epi16(-252, -336, -378, -560, -630, -945, -2160, -252);
    const __m128i v = _mm_set1_epi16((short)x);
    const __m128i q = _mm_srli_epi16(_mm_mulhi_epu16(v, m), 7);
    const __m128i dist = _mm_add_epi16(v, _mm_mullo_epi16(q, neg));
    return x - (uint32_t)_mm_extract_epi16(_mm_minpos_epu16(dist), 0);
}
