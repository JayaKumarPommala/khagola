// Lower first-change logic for the audited 16-division profile.
// Each lane is a tick distance from the start of the original sign.
// t is a representative of the starting cell, not a rounded longitude.
static inline __m256i kh_edges(unsigned s, unsigned t) {
    const __m256i divs = _mm256_setr_epi16(1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 0, 40, 45, 60);
    const __m256i widths = _mm256_setr_epi16(15120, 7560, 5040, 3780, 2160, 1680, 1512, 1260, 945,
                                             756, 630, 560, 0, 378, 336, 252);
    const __m256i j = _mm256_mulhi_epu16(_mm256_set1_epi16((short)(t << 5)), divs);
    __m256i next = _mm256_add_epi16(widths, _mm256_mullo_epi16(widths, j));
    // When the neighboring sign starts on the same output, skip one width.
    const __m256i same = _mm256_setr_epi16(0, 7560, 0, 0, 0, 0, 1512, 0, 0, 0, 630, 0, 0, 0, 0, 0);
    const __m256i odd = _mm256_setr_epi16(0, 7560, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const __m256i skip = _mm256_blendv_epi8(same, odd, _mm256_set1_epi16(-(short)(s & 1)));
    next = _mm256_add_epi16(
        next, _mm256_and_si256(skip, _mm256_cmpeq_epi16(next, _mm256_set1_epi16(15120))));
    const unsigned g = t * 30 >> 11, e = s & 1;
    const unsigned a = 10 + 2 * e, b = 18 + 2 * e;
    const unsigned d = g < 5 ? 5 : g < a ? a : g < b ? b : g < 25 ? 25 : 30;
    return _mm256_insert_epi16(next, d * 504, 12);
}
KH_SLOW uint32_t kh_vxarc(uint32_t l, uint32_t r) {
    if (r - l >= 15120)
        return 108;
    unsigned s = l / 15120, x = l % 15120, y = r - 15120 * s;
    unsigned left = kh_vxleft(x);
    if (y < 15120 && left == kh_vxleft(y))
        return kh_vxknown(s, left);
    __m256i cuts = kh_edges(s, kh_vxgrid(left));
    // Reached edges give nonnegative distances. Negative values wrap
    // above 32767, so an unsigned minimum selects the latest reached edge.
    __m256i delta = _mm256_sub_epi16(_mm256_set1_epi16((short)y), cuts);
    int mask = _mm256_movemask_epi8(_mm256_srai_epi16(delta, 15));
    if (!mask)
        return 108;
    if (mask == -1)
        return kh_vxknown(s, left);
    unsigned lo = (unsigned)_mm_cvtsi128_si32(_mm_minpos_epu16(_mm256_castsi256_si128(delta)));
    unsigned hi = (unsigned)_mm_cvtsi128_si32(_mm_minpos_epu16(_mm256_extracti128_si256(delta, 1)));
    unsigned i = (lo & 65535) <= (hi & 65535) ? lo >> 16 : 8 + (hi >> 16);
    unsigned h = ((150 * s + kh_vxid(left)) << 4) | i;
    return 128 | (h & 127) | ((h >> 7) << 8);
}
KH_SLOW uint64_t kh_vxpartial(uint64_t p) {
    unsigned h = (p & 127) | ((p >> 8) << 7), id = h >> 4, s = id / 150;
    unsigned t = kh_vxgrid(kh_vxinv(id % 150));
    __m256i cuts = kh_edges(s, t);
#if defined(__AVX512BW__) && defined(__AVX512VL__)
    __m256i stop = _mm256_permutexvar_epi16(_mm256_set1_epi16((short)(h & 15)), cuts);
#else
    __m128i a = _mm256_castsi256_si128(cuts), b = _mm256_extracti128_si256(cuts, 1);
    __m128i idx = _mm_set1_epi16((short)(0x0100 + 514 * (h & 7)));
    __m256i stop = _mm256_broadcastsi128_si256(_mm_shuffle_epi8(h & 8 ? b : a, idx));
#endif
    __m256i unk = _mm256_andnot_si256(_mm256_cmpgt_epi16(cuts, stop), _mm256_set1_epi16(15));
    __m128i m = _mm_packus_epi16(_mm256_castsi256_si128(unk), _mm256_extracti128_si256(unk, 1));
    return kh_pack(_mm_or_si128(m, kh_vxbytes(s, t)));
}
