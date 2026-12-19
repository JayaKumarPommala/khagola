// 32 packet lanes. All constants are independent of the request.
#if defined(KH_BYTE_VECTOR) && defined(__AVX512BW__) && defined(__AVX512VBMI__)
#define KH_BLOCKS 1
typedef __m512i KV;
#define BV(x) _mm512_set1_epi16((short)(x))
#define BA _mm512_add_epi16
#define BS _mm512_sub_epi16
#define BM _mm512_mullo_epi16
#define BH _mm512_mulhi_epu16
#define BR _mm512_srli_epi16
#define BL _mm512_slli_epi16
#define BAND _mm512_and_si512
static inline KV kh_mod12(KV z) {
    return BH(BM(z, BV(5462)), BV(12));
}
static inline KV kh_single(KV t, KV q, KV s, unsigned k) {
    if (k == 0)
        return s;
    if (k == 5)
        return kh_mod12(q);
    if (k == 2)
        return kh_mod12(BA(s, BL(BH(q, BV(21846)), 2)));
    KV e = BAND(s, BV(1));

    KV j = BH(t, BV(kh_vxdivisor(k) * 32));
    if (k == 1)
        return BA(BV(3), _mm512_xor_si512(j, _mm512_xor_si512(e, BV(1))));
    if (k == 12) {
        const KV rules = _mm512_setr_epi32(
            0x0, 0xa0a0a00, 0x8080a0a, 0x8080808, 0x2020808, 0x2020202, 0x6060602, 0x1010606,
            0x5010101, 0x5050505, 0xb0b0505, 0xb0b0b0b, 0x9090b0b, 0x7090909, 0x7070707, 0x4030304);
        return BAND(_mm512_permutexvar_epi8(BA(j, BM(e, BV(30))), rules), BV(255));
    }
    unsigned a = (UINT64_C(0x1400308411911101) >> (4 * k)) & 15;
    // D1, D3 etc. use dedicated paths. D7, D10, D24 and D40 depend on parity.
    unsigned b = (UINT64_C(0x600b0008060000) >> (4 * k)) & 15;
    KV base = BA(BM(s, BV(a)), BM(e, BV(b)));
    if (k == 10)
        base = BA(base, BV(4));
    if (k == 3)
        j = BM(j, BV(3));
    return kh_mod12(BA(base, j));
}
static inline KV kh_t(KV p, KV q, KV s) {
    KV u = BS(q, BM(s, BV(9)));
    return BA(BR(BA(BM(u, BV(3641)), BV(15)), 4), BR(p, 8));
}
// Reconstruct a partial's canonical tick using piecewise affine families.
// Family numbers are ordered by D60,45,40,27,24,16,7 with overlaps removed.
static inline KV kh_start(KV b) {
    KV odd = BAND(b, BV(1));
    KV f = _mm512_maskz_set1_epi16(_mm512_cmpge_epu16_mask(b, BV(60)), 1);
#define LEVEL(i) f = _mm512_mask_add_epi16(f, _mm512_cmpge_epu16_mask(b, BV(i)), f, BV(1))
    LEVEL(90);
    LEVEL(110);
    LEVEL(128);
    LEVEL(136);
    LEVEL(144);
#undef LEVEL
    KV a = _mm512_permutexvar_epi16(f, _mm512_set_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                                                        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2160, 1890,
                                                        1890, 840, 756, 504, 252));
    KV c = _mm512_permutexvar_epi16(
        f, _mm512_set_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                            0, (short)(-143 * 2160), (short)(945 - 136 * 1890),
                            (short)(630 - 128 * 1890), (short)(560 - 110 * 840),
                            (short)(378 - 90 * 756), (short)(336 - 60 * 504), 0));
    KV d = _mm512_permutexvar_epi16(f, _mm512_set_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                                                        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 630,
                                                        -280, 0, -168, 0));
    KV x = BA(BA(BM(b, a), c), BM(d, odd));
    return _mm512_maskz_mov_epi16(_mm512_cmpneq_epi16_mask(x, BV(0)), BA(BH(x, BV(8877)), BV(1)));
}
static inline KV kh_cut_vec(KV t, KV s, KV k) {
    KV d = _mm512_permutexvar_epi16(k, _mm512_set_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                                                        0, 60, 45, 40, 30, 27, 24, 20, 16, 12, 10,
                                                        9, 7, 4, 3, 2, 1));
    KV w = _mm512_permutexvar_epi16(
        k, _mm512_set_epi16(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 252, 336, 378, 504, 560,
                            630, 756, 945, 1260, 1512, 1680, 2160, 3780, 5040, 7560, 15120));
    KV j = BH(BL(t, 5), d), e = BAND(s, BV(1));
    KV next = BM(BA(j, BV(1)), w);
    __mmask32 same = _mm512_cmpeq_epi16_mask(k, BV(1)) |
                     (_mm512_cmpeq_epi16_mask(e, BV(0)) &
                      (_mm512_cmpeq_epi16_mask(k, BV(6)) | _mm512_cmpeq_epi16_mask(k, BV(10))));
    next = _mm512_mask_add_epi16(next, same & _mm512_cmpeq_epi16_mask(next, BV(15120)), next, w);
    __mmask32 special = _mm512_cmpeq_epi16_mask(k, BV(12));
    if (special) {
        KV a = BA(BV(10), BL(e, 1)), b = BA(a, BV(8));
        KV days = _mm512_mask_blend_epi16(_mm512_cmpge_epu16_mask(j, BV(5)), BV(5), a);
        days = _mm512_mask_mov_epi16(days, _mm512_cmpge_epu16_mask(j, a), b);
        days = _mm512_mask_mov_epi16(days, _mm512_cmpge_epu16_mask(j, b), BV(25));
        days = _mm512_mask_mov_epi16(days, _mm512_cmpge_epu16_mask(j, BV(25)), BV(30));
        next = _mm512_mask_mullo_epi16(next, special, days, BV(504));
    }
    return next;
}
static inline void kh_join(KV a, KV b, KV c, unsigned n, uint8_t *o);
static inline KV kh_mixed(KV p, KV q, KV s, unsigned k, __mmask32 bad, unsigned n, uint8_t *o) {
    KV h = BA(BAND(p, BV(127)), BR(BAND(p, BV(0xff00)), 1)), id = BR(h, 4);
    KV ps = BH(id, BV(437)), pt = kh_start(BS(id, BM(ps, BV(150))));
    KV stop = kh_cut_vec(pt, ps, BAND(h, BV(15)));
    KV tick = _mm512_mask_mov_epi16(kh_t(p, q, s), bad, pt);
    KV origin = _mm512_mask_mov_epi16(s, bad, ps);
    KV pq = BA(BM(ps, BV(9)), BH(BL(pt, 5), BV(9)));
    KV allq = _mm512_mask_mov_epi16(q, bad, pq);
    if (k == 16) {
        __mmask32 status = bad & _mm512_cmplt_epu16_mask(q, BV(128));
        KV cut3 = BM(BA(BH(BL(pt, 5), BV(3)), BV(1)), BV(5040));
        KV cut9 = BM(BA(BH(BL(pt, 5), BV(9)), BV(1)), BV(1680));
        KV a = _mm512_mask_mov_epi16(
            origin, status | (bad & _mm512_cmpge_epu16_mask(stop, BV(15120))), BV(15));
        KV d = _mm512_mask_mov_epi16(kh_single(tick, allq, origin, 2),
                                     status | (bad & _mm512_cmpge_epu16_mask(stop, cut3)), BV(15));
        KV c = _mm512_mask_mov_epi16(kh_mod12(allq),
                                     status | (bad & _mm512_cmpge_epu16_mask(stop, cut9)), BV(15));
        kh_join(a, d, c, n, o);
        return a;
    }
    KV val = kh_single(tick, allq, origin, k);
    __mmask32 unknown = bad & (_mm512_cmplt_epu16_mask(q, BV(128)) |
                               _mm512_cmple_epu16_mask(kh_cut_vec(pt, ps, BV(k)), stop));
    return _mm512_mask_mov_epi16(val, unknown, BV(15));
}
static inline void kh_join(KV a, KV d, KV c, unsigned n, uint8_t *o) {
    KV ab = BA(a, BL(d, 8));
    const KV order = _mm512_setr_epi32(0x2400100, 0x5044203, 0x46070644, 0xa480908, 0xd0c4a0b,
                                       0x4e0f0e4c, 0x12501110, 0x15145213, 0x56171654, 0x1a581918,
                                       0x1d1c5a1b, 0x5e1f1e5c, 0x0, 0x0, 0x0, 0x0);
    unsigned lo = n < 16 ? n : 16;
    _mm512_mask_storeu_epi8(o, (UINT64_C(1) << (lo * 3)) - 1,
                            _mm512_permutex2var_epi8(ab, order, c));
    if (n > 16)
        _mm512_mask_storeu_epi8(
            o + 48, (UINT64_C(1) << ((n - 16) * 3)) - 1,
            _mm512_permutex2var_epi8(ab, _mm512_add_epi8(order, _mm512_set1_epi8(32)), c));
}
static inline void kh_blocks(const uint8_t *in, unsigned n, unsigned m, uint8_t *o) {
    unsigned k = kh_ord(m), w = m == 37 ? 3 : 1;
    while (n) {
        unsigned b = n >= 32 ? 32 : n;
        __mmask32 valid = b == 32 ? ~0u : (1u << b) - 1;
        KV p = _mm512_maskz_loadu_epi16(valid, in), q = BAND(p, BV(255));
        KV s = BH(q, BV(7282));
        __mmask32 bad = _mm512_cmpge_epu16_mask(q, BV(108));
        if (bad && m == 37)
            (void)kh_mixed(p, q, s, 16, bad, b, o);
        else if (bad)
            _mm512_mask_cvtepi16_storeu_epi8(o, valid, kh_mixed(p, q, s, k, bad, b, o));
        else if (m == 37)
            kh_join(s, kh_single(q, q, s, 2), kh_mod12(q), b, o);
        else
            _mm512_mask_cvtepi16_storeu_epi8(
                o, valid, kh_single((k == 0 || k == 2 || k == 5) ? BV(0) : kh_t(p, q, s), q, s, k));
        n -= b;
        in += 2 * b;
        o += w * b;
    }
}
// Two independent positions per 512-bit vector. The nonlinear D30 and
// D2 rules occupy a single vector constant. No index addresses memory.
static inline KV kh_two(KV s, KV t) {
#define BOTH(...) _mm512_broadcast_i64x4(_mm256_setr_epi16(__VA_ARGS__))
    KV j = BH(t, BOTH(0, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60));
    // Two byte dot products form the start sign and the adjusted local index.
    KV z = _mm512_maddubs_epi16(_mm512_or_si512(j, BV(256)),
                                BOTH(1, 15361, 4, 3, 1, 1, 1, 1, 1, 1, 1025, 1, 1, 1, 1, 1));
    z = BA(z, _mm512_maddubs_epi16(
                  s, BOTH(1, 512, 1, 1, 1537, 9, 2049, 1, 4, 8, -256, 3, 7680, 1536, 4, 1)));
    const KV rules = _mm512_setr_epi32(0x0, 0xa0a0a00, 0x8080a0a, 0x8080808, 0x2020808, 0x2020202,
                                       0x6060602, 0x1010606, 0x5010101, 0x5050505, 0xb0b0505,
                                       0xb0b0b0b, 0x9090b0b, 0x7090909, 0x7070707, 0x4030304);
    KV z12 = _mm512_permutex2var_epi8(
        _mm512_setr_epi32(0x3020100, 0x7060504, 0xb0a0908, 0x3020100, 0x7060504, 0xb0a0908,
                          0x3020100, 0x7060504, 0xb0a0908, 0x3020100, 0x7060504, 0xb0a0908,
                          0x3020100, 0x7060504, 0xb0a0908, 0x3020100),
        z,
        _mm512_setr_epi32(0x7060504, 0xb0a0908, 0x3020100, 0x7060504, 0xb0a0908, 0x3020100,
                          0x7060504, 0xb0a0908, 0x3020100, 0x7060504, 0xb0a0908, 0x3020100,
                          0x7060504, 0xb0a0908, 0x3020100, 0x7060504));
    KV y = _mm512_mask_permutexvar_epi8(z12, UINT64_C(0x0100000401000004), z, rules);
    return y;
#undef BOTH
}
static inline void kh_all(const uint8_t *in, unsigned n, uint8_t *out) {
    while (n >= 2) {
        unsigned b = n > 32 ? 32 : n & ~1u;
        KV p = _mm512_maskz_loadu_epi16(b == 32 ? ~0u : (1u << b) - 1, in);
        KV q = BAND(p, BV(255)), s = BH(q, BV(7282)), t = kh_t(p, q, s);
        if (_mm512_cmpge_epu16_mask(q, BV(108)))
            kh_small(in, b, 65535, out);
        else {
            s = BA(s, BL(BAND(s, BV(1)), 8));
            t = BL(t, 5);
            KV idx = _mm512_maskz_set1_epi16(0xffff0000u, 1);
            unsigned j = 0;
            const KV low = _mm512_setr_epi32(0x6040200, 0xe0c0a08, 0x16141210, 0x1e1c1a18,
                                             0x26242220, 0x2e2c2a28, 0x36343230, 0x3e3c3a38,
                                             0x46444240, 0x4e4c4a48, 0x56545250, 0x5e5c5a58,
                                             0x66646260, 0x6e6c6a68, 0x76747270, 0x7e7c7a78);
#pragma GCC unroll 2
            for (; j + 4 <= b; j += 4) {
                KV a = kh_two(_mm512_permutexvar_epi16(idx, s), _mm512_permutexvar_epi16(idx, t));
                idx = BA(idx, BV(2));
                KV c = kh_two(_mm512_permutexvar_epi16(idx, s), _mm512_permutexvar_epi16(idx, t));
                idx = BA(idx, BV(2));
                _mm512_storeu_si512(out + 16 * j, _mm512_permutex2var_epi8(a, low, c));
            }
            if (j < b)
                _mm512_mask_cvtepi16_storeu_epi8(
                    out + 16 * j, ~0u,
                    kh_two(_mm512_permutexvar_epi16(idx, s), _mm512_permutexvar_epi16(idx, t)));
        }
        in += 2 * b;
        out += 16 * b;
        n -= b;
    }
    if (n)
        v16_unpack(in[0] + 256 * in[1], out);
}

#undef BV
#undef BA
#undef BS
#undef BM
#undef BH
#undef BR
#undef BL
#undef BAND
#endif
