#include "khagola.h"
#include <string.h>
#include <setjmp.h>
#include <limits.h>
_Static_assert(CHAR_BIT == 8 && INT64_MIN == -INT64_MAX - 1,
               "requires eight bit bytes and two's complement");
typedef int64_t I;
typedef uint64_t U;
typedef struct {
    jmp_buf trap;
    U fuel;
    I bank[256];
    const I *input;
    I *output;
} Core;
static inline void check(Core *c, int ok, int code) {
    if (!ok)
        longjmp(c->trap, code);
}
static inline void tick(Core *c) {
    check(c, c->fuel != 0, 3);
    --c->fuel;
}
static inline void kh_require(Core *c, I x) {
    check(c, x != 0, 1);
}
static inline I kh_input(Core *c, I i) {
    check(c, (U)i < 32, 1);
    return c->input[i];
}
static inline void kh_emit(Core *c, I x, I i) {
    check(c, (U)i < 128, 1);
    c->output[i] = x;
}
static inline I kh_fetch(Core *c, I i) {
    check(c, (U)i < 256, 1);
    return c->bank[i];
}
static inline void kh_store(Core *c, I x, I i) {
    check(c, (U)i < 256, 1);
    c->bank[i] = x;
}
static inline I signed_bits(U x) {
    I i;
    memcpy(&i, &x, 8);
    return i;
}
static inline I kh_shl(Core *c, I a, I b) {
    check(c, (U)b < 64, 2);
    return signed_bits((U)a << b);
}
static inline I kh_shr(Core *c, I a, I b) {
    check(c, (U)b < 64, 2);
    return signed_bits((U)a >> b);
}
static inline I kh_count(Core *c, I x) {
    (void)c;
    U u = (U)x;
    I n = 0;
    while (u) {
        u &= u - 1;
        ++n;
    }
    return n;
}
static inline I kh_add(Core *c, I a, I b) {
    U x = (U)a, y = (U)b, z = x + y;
    check(c, ((x ^ z) & (y ^ z)) >> 63 == 0, 2);
    return signed_bits(z);
}
static inline I kh_sub(Core *c, I a, I b) {
    U x = (U)a, y = (U)b, z = x - y;
    check(c, ((x ^ y) & (x ^ z)) >> 63 == 0, 2);
    return signed_bits(z);
}
static inline U mag(I x) {
    return x < 0 ? 0 - (U)x : (U)x;
}
static inline I kh_mul(Core *c, I a, I b) {
    int neg = (a < 0) != (b < 0);
    U x = mag(a), y = mag(b);
    check(c, !x || y <= ((U)INT64_MAX + (U)neg) / x, 2);
    return signed_bits(neg ? 0 - x * y : x * y);
}
static inline I kh_quot(Core *c, I a, I b) {
    check(c, b > 0, 2);
    return a / b - (a % b < 0);
}
static inline I kh_rem(Core *c, I a, I b) {
    check(c, b > 0, 2);
    I r = a % b;
    return r < 0 ? r + b : r;
}
static inline I kh_gcd(Core *c, I a, I b) {
    check(c, a >= 0 && b >= 0, 2);
    while (b) {
        I t = a % b;
        a = b;
        b = t;
    }
    return a;
}
// Unsigned two-limb arithmetic. Inputs to divide are below 2^127.
typedef struct {
    U h, l;
} W;
static inline W pair64(U h, U l) {
    W x = {h, l};
    return x;
}
static inline W wide(U a, U b) {
    U a0 = (uint32_t)a, b0 = (uint32_t)b, a1 = a >> 32, b1 = b >> 32;
    U u = a0 * b0, v = a1 * b0 + (u >> 32), w = a0 * b1 + (uint32_t)v;
    return pair64(a1 * b1 + (v >> 32) + (w >> 32), (w << 32) | (uint32_t)u);
}
static inline int less(W x, W y) {
    return x.h == y.h ? x.l < y.l : x.h < y.h;
}
static inline W minusw(W x, W y) {
    return pair64(x.h - y.h - (x.l < y.l), x.l - y.l);
}
static inline W plusw(W x, W y) {
    U l = x.l + y.l;
    return pair64(x.h + y.h + (l < x.l), l);
}
static inline W twice(W x) {
    return pair64((x.h << 1) | (x.l >> 63), x.l << 1);
}
static inline int zero(W x) {
    return !(x.h | x.l);
}
static W divide(W x, W y, W *rem) {
    if (!x.h && !y.h) {
        *rem = pair64(0, x.l % y.l);
        return pair64(0, x.l / y.l);
    }
    W r = {0, 0}, q = {0, 0};
    for (int i = 0; i < 128; i++) {
        r = twice(r);
        r.l |= x.h >> 63;
        x = twice(x);
        q = twice(q);
        if (!less(r, y)) {
            r = minusw(r, y);
            q.l |= 1;
        }
    }
    *rem = r;
    return q;
}
static inline I scale(Core *c, I a, I b, I d, int mod) {
    check(c, a >= 0 && b >= 0 && d > 0, 2);
    W r, q = divide(wide((U)a, (U)b), pair64(0, (U)d), &r);
    check(c, !q.h && q.l <= INT64_MAX, 2);
    return (I)(mod ? r.l : q.l);
}
static inline I kh_muldiv(Core *c, I a, I b, I d) {
    return scale(c, a, b, d, 0);
}
static inline I kh_mulrem(Core *c, I a, I b, I d) {
    return scale(c, a, b, d, 1);
}
static inline I kh_below(Core *c, I a, I b, I x, I y) {
    check(c, b > 0 && y > 0, 2);
    if ((a < 0) != (x < 0))
        return a < 0;
    W l = wide(mag(a), (U)y), r = wide(mag(x), (U)b);
    return a < 0 ? less(r, l) : less(l, r);
}
static inline U readle(const unsigned char *p) {
    U t = 0;
    for (unsigned i = 0; i < 8; i++)
        t |= (U)p[i] << (i * 8);
    return t;
}
static inline void writele(unsigned char *p, U t) {
    for (unsigned i = 0; i < 8; i++)
        p[i] = (unsigned char)(t >> (i * 8));
}
