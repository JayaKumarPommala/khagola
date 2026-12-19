#ifndef KHV16_API_H
#define KHV16_API_H
#define KH_V16_VERSION 1
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#endif
enum {
    V16_KNOWN = 0,
    V16_PARTIAL = 1,
    V16_UNKNOWN = 108,
    V16_NOT_COMPUTED = 109,
    V16_INHIBITED = 110,
    V16_ERROR = 111
};
/* Forward closed interval [a/b, c/d] in degrees. Left <360, right <=360.
   Use [0,360] for a full circle. Invalid inputs write ERROR and return -1. */
int v16_encode(uint64_t a, uint64_t b, uint64_t c, uint64_t d, uint8_t pair[2]);
/* Checked decoding. A malformed code returns -1. One nibble per Varga,
   least significant first. F means undetermined. */
int v16_decode(const uint8_t pair[2], uint64_t *signs);
/* Select from validated-on-entry packets. Nonoverlapping buffers. Mask bits
    D1 D2 D3 D4 D7 D9 D10 D12 D16 D20 D24 D27 D30 D40 D45 D60.
    One output byte per selected bit in ascending order, 15 for unknown.
    select returns original packet status. Batch returns 0 on success,
    inspect each original byte 0 for status. Both return -1 without writes on failure. */
int v16_select(const uint8_t pair[2], uint16_t mask, uint8_t *out, size_t available);
int v16_select_batch(const uint8_t *data, size_t bytes, uint16_t mask, uint8_t *out,
                     size_t available);
#ifdef __cplusplus
}
#endif
#endif
