#include "../runtime/v16.h"
#include "../runtime/v16_fast.h"
#include <assert.h>
#include <stdio.h>
int main(void) {
    uint64_t v;
    uint8_t packet[2], out[16];
    unsigned valid = 0;
    for (unsigned j = 0; j <= 181440; j++) {
        uint64_t upper = (j * UINT64_C(1000000000) + 503) / 504;
        if (j < 181440)
            assert(kh_vxtick(upper) == j);
        if (j)
            assert(kh_vxtick(upper - 1) == j - 1);
    }
    for (unsigned x = 0; x < 15120; x++) {
        unsigned a = 0;
        for (unsigned k = 1; k <= 60; k++)
            if (k == 1 || k == 2 || k == 3 || k == 4 || k == 7 || k == 9 || k == 10 || k == 12 ||
                k == 16 || k == 20 || k == 24 || k == 27 || k == 40 || k == 45 || k == 60) {
                unsigned w = 15120 / k, left = x / w * w;
                if (left > a)
                    a = left;
            }
        assert(kh_vxleft(x) == a);
    }
    puts("All 181440 tick transitions and 15120 local ticks passed");
    for (unsigned i = 0; i < 65536; i++) {
        packet[0] = i;
        packet[1] = i >> 8;
        int ok = v16_decode(packet, &v);
        if (ok >= 0) {
            valid++;
            v16_unpack(i, out);
            for (int j = 0; j < 16; j++)
                assert(out[j] == ((v >> (4 * j)) & 15));
        }
    }
    assert(valid == 18322);
    for (int s = 0; s < 12; s++)
        for (int t = 0; t < 2048; t++) {
            uint64_t p = kh_vxexpand(s, t);
            assert(!v16_encode((s * 2048 + t) * 30, 2048, (s * 2048 + t) * 30, 2048, packet));
            assert(!v16_decode(packet, &v) && p == v);
        }
    for (int i = 0; i < 181440; i++) {
        int b = (i + 173) % 181440;
        assert(!v16_encode(i, 504, b, 504, packet));
        assert(v16_decode(packet, &v) >= 0);
    }
    puts("65536 codes, 24576 representatives and 181440 arcs passed");
}
