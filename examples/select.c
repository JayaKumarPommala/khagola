#include "../runtime/v16.h"
#include <stdio.h>
int main(void) {
    uint8_t pair[2], signs[3];
    if (v16_encode(30, 1, 30, 1, pair))
        return 1;
    if (v16_select(pair, 0x25, signs, sizeof signs) != V16_KNOWN)
        return 2;
    printf("D1=%u D3=%u D9=%u\n", signs[0], signs[1], signs[2]);
    return (signs[0] != 1 || signs[1] != 1 || signs[2] != 9);
}
