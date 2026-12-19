#include "v16.h"
#include "client.h"
static unsigned width(uint16_t mask) {
    unsigned n = 0;
    for (; mask; mask &= mask - 1)
        n++;
    return n;
}
int v16_select(const uint8_t pair[2], uint16_t mask, uint8_t *out, size_t available) {
    if (!pair || !mask || !out || available < width(mask))
        return -1;
    unsigned p = pair[0] + 256u * pair[1];
    if (!kh_vxvalid(p))
        return -1;
    unsigned state = pair[0] < 108 ? V16_KNOWN : pair[0] >= 128 ? V16_PARTIAL : pair[0];
    v16_batch_trusted(pair, 1, mask, out);
    return (int)state;
}
int v16_select_batch(const uint8_t *data, size_t bytes, uint16_t mask, uint8_t *out,
                     size_t available) {
    if (!mask || (bytes & 1) || bytes / 2 > UINT32_MAX / 16 ||
        available / width(mask) < bytes / 2 || (bytes && (!out || !data)))
        return -1;
    for (size_t i = 0; i < bytes; i += 2)
        if (!kh_vxvalid(data[i] + 256u * data[i + 1]))
            return -1;
    v16_batch_trusted(data, (unsigned)(bytes / 2), mask, out);
    return 0;
}
