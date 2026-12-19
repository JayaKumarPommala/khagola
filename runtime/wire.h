// Addresses in Khagola are offsets in a little-endian arena or the read-only pool.
#include <float.h>
#include <math.h>
_Static_assert(sizeof(double) == 8 && DBL_MANT_DIG == 53 && FLT_RADIX == 2, "requires binary64");
enum { CAP = 2400000 };
// The HTTP worker pool runs one complete calculation per thread at a time.
#ifdef KH_SERVER
#define KH_LOCAL _Thread_local
#else
#define KH_LOCAL
#endif
static KH_LOCAL unsigned char arena[CAP];
static inline I kh_peek(Core *c, I p) {
    check(c, (U)p < CAP + sizeof literals, 1);
    return p < CAP ? arena[p] : literals[p - CAP];
}
static inline void kh_poke(Core *c, I x, I p) {
    check(c, (U)p < CAP, 1);
    arena[p] = (unsigned char)x;
}
static inline I kh_load(Core *c, I p) {
    check(c, (U)p <= CAP - 8, 1);
    return signed_bits(readle(arena + p));
}
static inline void kh_put(Core *c, I x, I p) {
    check(c, (U)p <= CAP - 8, 1);
    writele(arena + p, (U)x);
}
static inline I kh_same(Core *c, I a, I b) {
    for (;;) {
        I x = kh_peek(c, a++);
        if (x != kh_peek(c, b++))
            return 0;
        if (!x)
            return 1;
    }
}
static inline double dbl(I i) {
    double x;
    memcpy(&x, &i, 8);
    return x;
}
static inline I bits(double x) {
    I i;
    memcpy(&i, &x, 8);
    return i;
}
static inline I kh_real(Core *c, I x) {
    (void)c;
    return bits((double)x);
}
static inline I kh_round(Core *c, I x) {
    double v = nearbyint(dbl(x));
    check(c, v >= -0x1p63 && v < 0x1p63, 2);
    return (I)v;
}
static I digits(Core *c, W n, I end) {
    W r;
    check(c, (U)end <= CAP, 1);
    do {
        n = divide(n, pair64(0, 10), &r);
        kh_poke(c, 48 + (I)r.l, --end);
    } while (!zero(n));
    return end;
}
static inline I kh_decimal(Core *c, I x, I end) {
    return digits(c, pair64(0, (U)x), end);
}
static I kh_sumratio(Core *c, I a, I b, I x, I y, I end) {
    check(c, b > 0 && y > 0, 2);
    W l = wide(mag(a), (U)y), r = wide(mag(x), (U)b), n;
    int neg = a < 0;
    if ((a < 0) == (x < 0))
        n = plusw(l, r);
    else if (less(l, r)) {
        n = minusw(r, l);
        neg = x < 0;
    } else
        n = minusw(l, r);
    W d = wide((U)b, (U)y), u = n, v = d, t;
    while (!zero(v)) {
        divide(u, v, &t);
        u = v;
        v = t;
    }
    d = divide(d, u, &t);
    n = divide(n, u, &t);
    if (d.h || d.l != 1) {
        end = digits(c, d, end);
        kh_poke(c, '/', --end);
    }
    end = digits(c, n, end);
    if (neg && !zero(n))
        kh_poke(c, '-', --end);
    return end;
}
static inline void kh_calculate(Core *c) {
    I in[32], out[128];
    for (int i = 0; i < 32; i++)
        in[i] = kh_load(c, 8 * i);
    check(c, kh_eval(in, out) == 0, 1);
    for (int i = 0; i < 128; i++)
        kh_put(c, out[i], 256 + 8 * i);
}
