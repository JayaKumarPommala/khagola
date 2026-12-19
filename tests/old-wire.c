#include "../bench/old/v16_fast.h"
uint32_t before(unsigned a, unsigned b) {
    return kh_vxarc(a, b);
}
uint64_t old_signs(unsigned p) {
    return kh_vxdecode(p);
}
uint32_t old_valid(unsigned p) {
    return kh_vxvalid(p);
}
