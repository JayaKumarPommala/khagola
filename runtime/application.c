#include "common.h"
#include "../generated/varga.h"
#include "../generated/application.inc"
static int process(int projection, const unsigned char *input, size_t n, const unsigned char **out,
                   size_t *size) {
    static KH_LOCAL State state;
    static const unsigned char json[] = "{\"error\":\"Invalid request or arithmetic limit\"}\n";
    static const unsigned char xml[] =
        "<response><error>Invalid request or arithmetic limit</error></response>\n";
    memset(&state, 0, sizeof state);
    memset(arena, 0, 4096);
    arena[190000] = 0;
    state.c.fuel = 6000000;
    arena[3900] = (unsigned char)projection;
    if (setjmp(state.c.trap)) {
        *out = arena[2064] ? xml : json;
        *size = arena[2064] ? sizeof(xml) - 1 : sizeof(json) - 1;
        return 1;
    }
    check(&state.c, n < 65536, 1);
    if (n && input != arena + 4096)
        memcpy(arena + 4096, input, n);
    arena[4096 + n] = 0;
    writele(arena + 2048, n);
    f_entry(&state);
    U bytes = readle(arena + 2056);
    check(&state.c, bytes > 0 && bytes <= CAP - 200000, 1);
    *out = arena + 200000;
    *size = (size_t)bytes;
    return 0;
}
int kh_request(const unsigned char *buf, size_t n, const unsigned char **out, size_t *len) {
    return process(0, buf, n, out, len);
}
int kh_chart20(const unsigned char *buf, size_t n, unsigned char out[20]) {
    const unsigned char *ptr;
    size_t len;
    if (process(1, buf, n, &ptr, &len) || len != 20)
        return 1;
    memcpy(out, ptr, 20);
    return 0;
}
/* CLI-only single-worker input region, invalidated by the next request. */
unsigned char *kh_cli_buffer(void) {
    return arena + 4096;
}
