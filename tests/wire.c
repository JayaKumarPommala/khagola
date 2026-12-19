#include "../runtime/v16_fast.h"
#include <stdio.h>
#include <assert.h>
uint32_t before(unsigned, unsigned);
uint64_t old_signs(unsigned);
uint32_t old_valid(unsigned);
int main(void) {
    unsigned n = 0;
    for (unsigned p = 0; p < 65536; p++) {
        assert(kh_vxvalid(p) == old_valid(p));
        if (old_valid(p)) {
            uint64_t v = old_signs(p);
            assert(v == kh_vxdecode(p));
            uint8_t out[16];
            v16_unpack(p, out);
            for (unsigned i = 0; i < 16; i++)
                assert(out[i] == (15 & (v >> (4 * i))));
        }
    }
    for (unsigned l = 0; l < 181440; l++) {
        assert(kh_vxpoint(l) == before(l, l));
        if (kh_vxleft(l % 15120) != l % 15120)
            continue;
        for (unsigned r = l + 1; r <= l + 15120; r++)
            if (kh_vxleft(r % 15120) == r % 15120) {
                assert(kh_vxarc(l, r) == before(l, r));
                n++;
            }
    }
    assert(n == 270000);
    puts("Prior V16/1 bytes matched on 181440 points, 270000 arc classes and 65536 validity "
         "checks.");
}
