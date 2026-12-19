#include "common.h"
#include "v16.h"
#include "../generated/varga.h"
static U ticks(U n, U d) {
    if (n <= UINT64_MAX / 504)
        return n * 504 / d;
    W r;
    return divide(wide(n, 504), pair64(0, d), &r).l;
}
int v16_encode(U a, U b, U c, U d, uint8_t pair[2]) {
    if (!b || !d || !less(pair64(0, a), wide(b, 360)) || less(wide(d, 360), pair64(0, c))) {
        pair[0] = V16_ERROR;
        pair[1] = 0;
        return -1;
    }
    U l = ticks(a, b), r = ticks(c, d);
    if (less(wide(c, b), wide(a, d)))
        r += 181440;
    U code = kh_vxarc(l, r);
    pair[0] = (uint8_t)code;
    pair[1] = (uint8_t)(code >> 8);
    return 0;
}
int v16_decode(const uint8_t pair[2], U *signs) {
    U code = pair[0] + 256U * pair[1];
    if (!kh_vxvalid(code)) {
        *signs = UINT64_MAX;
        return -1;
    }
    *signs = kh_vxdecode(code);
    return pair[0] < 108 ? V16_KNOWN : pair[0] >= 128 ? V16_PARTIAL : pair[0];
}
