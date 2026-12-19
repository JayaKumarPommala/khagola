#include "common.h"
#include "../generated/kernel.inc"
int kh_eval(const I in[32], I out[128]) {
    State state = {0};
    state.c.input = in;
    state.c.output = out;
    state.c.fuel = 10000;
    memset(out, 0, 128 * sizeof *out);
    switch (setjmp(state.c.trap)) {
    case 0:
        f_entry(&state);
        return 0;
    case 2:
        return 2;
    case 3:
        return 3;
    default:
        return 1;
    }
}
