// Optional native lowering of the audited vxexpand expression.
// One lane per division. No data-dependent memory access.
#include <immintrin.h>
#define KH_BYTE_VECTOR 1
static inline __m256i kh_vxlanes(uint32_t s, uint32_t t) {
    const uint32_t e = s & 1;
    const __m256i d = _mm256_setr_epi16(0, 0, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 0, 40, 45, 60);
    const __m256i step = _mm256_setr_epi16(1, 1, 4, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1);
    const __m256i base = _mm256_setr_epi16(1, 0, 1, 1, 1, 9, 1, 1, 4, 8, 0, 3, 0, 0, 4, 1);
    const __m256i tilt = _mm256_setr_epi16(0, 0, 0, 0, 6, 0, 8, 0, 0, 0, -1, 0, 0, 6, 0, 0);
    const __m256i bias = _mm256_setr_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0);
    // mulhi(t*32,d) is floor(t*d/2048) even when t*d exceeds 16 bits.
    __m256i j = _mm256_mulhi_epu16(_mm256_set1_epi16((short)(t << 5)), d);
    __m256i z = _mm256_add_epi16(_mm256_mullo_epi16(j, step), bias);
    z = _mm256_add_epi16(z, _mm256_mullo_epi16(_mm256_set1_epi16((short)s), base));
    z = _mm256_add_epi16(z, _mm256_mullo_epi16(_mm256_set1_epi16((short)e), tilt));
    // For z < 108, 12*5462*z = 65536*z + 8*z. The wrap then
    // high product therefore returns z mod 12 exactly.
    z = _mm256_mulhi_epu16(_mm256_mullo_epi16(z, _mm256_set1_epi16(5462)), _mm256_set1_epi16(12));
    return z;
}
static inline unsigned kh_unequal(unsigned e, unsigned t) {
    const unsigned g = t * 30 >> 11;
    // Pair adjacent degrees with the same D30 sign. Offset by one
    // at each end so 5 and 25 stay on pair boundaries, too.
    const unsigned shift = ((g + ((g - 8u) >= 14u)) >> 1) * 4;
    const uint64_t bits = e ? UINT64_C(0x777999bbbb555111) : UINT64_C(0x66622228888aa000);
    return (unsigned)(bits >> shift) & 15;
}
static inline __m128i kh_vxbytes(unsigned s, unsigned t) {
    __m256i z = kh_vxlanes(s, t);
#if defined(__AVX512BW__) && defined(__AVX512VL__)
    __m128i y = _mm256_cvtepi16_epi8(z);
#else
    __m128i y = _mm_packus_epi16(_mm256_castsi256_si128(z), _mm256_extracti128_si256(z, 1));
#endif
    unsigned e = s & 1;
    y = _mm_insert_epi8(y, 3 + (1 ^ e ^ (t >> 10)), 1);
    return _mm_insert_epi8(y, kh_unequal(e, t), 12);
}
static inline uint64_t kh_pack(__m128i bytes) {
    const __m256i z = _mm256_cvtepu8_epi16(bytes);
    __m256i packed = _mm256_madd_epi16(z, _mm256_set1_epi32(0x00100001));
#if defined(__AVX512VL__) && defined(__AVX512F__)
    return (uint64_t)_mm_cvtsi128_si64(_mm256_cvtepi32_epi8(packed));
#else
    __m128i pairs =
        _mm_packus_epi32(_mm256_castsi256_si128(packed), _mm256_extracti128_si256(packed, 1));
    return (uint64_t)_mm_cvtsi128_si64(_mm_packus_epi16(pairs, pairs));
#endif
}
static inline uint64_t kh_vxexpand(uint32_t s, uint32_t t) {
    return kh_pack(kh_vxbytes(s, t));
}
