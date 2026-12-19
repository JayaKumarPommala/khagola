#include <stdint.h>
typedef uint64_t u64;
typedef uint32_t u32;
typedef uint16_t u16;
typedef uint8_t u8;
typedef struct {
    u64 a, b;
} Input;
u16 encode(Input x);
void decode(u16 p, u8 out[16]);
void pipeline(Input x, u8 out[16]);
void direct(Input x, u8 out[16]);
