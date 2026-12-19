#include "common.h"
#include <stdio.h>
#ifdef _WIN32
#include <io.h>
#include <fcntl.h>
#endif
static int binary(void) {
    unsigned char in[256], reply[1032];
    I req[32], res[128];
    size_t n;
    while ((n = fread(in, 1, sizeof in, stdin))) {
        if (n != sizeof in)
            return 1;
        for (int i = 0; i < 32; i++)
            req[i] = signed_bits(readle(in + i * 8));
        int rc = kh_eval(req, res);
        writele(reply, (U)rc);
        for (int i = 0; i < 128; i++)
            writele(reply + 8 + i * 8, rc ? 0 : (U)res[i]);
        if (fwrite(reply, 1, sizeof reply, stdout) != sizeof reply || fflush(stdout))
            return 1;
    }
    return ferror(stdin) != 0;
}
int main(int argc, char **argv) {
    /* Responses are already assembled in the engine arena. Every call emits
       one complete response, so stdout needs no second staging buffer. */
    if (setvbuf(stdout, NULL, _IONBF, 0))
        return 1;
#ifdef _WIN32
    _setmode(_fileno(stdin), _O_BINARY);
    _setmode(_fileno(stdout), _O_BINARY);
#endif
    if (argc == 2 && !strcmp(argv[1], "--binary"))
        return binary();
    extern unsigned char *kh_cli_buffer(void);
    unsigned char *buf = kh_cli_buffer();
    if (argc == 2 && (!strcmp(argv[1], "--vargas") || !strcmp(argv[1], "--vargas-v1"))) {
        unsigned char packet[20];
        size_t n = fread(buf, 1, 65536, stdin);
        if (n == 65536 || ferror(stdin) || kh_chart20(buf, n, packet))
            return 1;
        return fwrite(packet, 1, 20, stdout) != 20 || fflush(stdout);
    }
    int lines = argc == 2 && !strcmp(argv[1], "--lines");
    if (argc != 1 && !lines)
        return 2;
    for (;;) {
        size_t n = 0, len;
        const unsigned char *reply;
        int ch;
        while ((ch = getchar()) != EOF) {
            if (n == 65536)
                return 1;
            buf[n++] = (unsigned char)ch;
            if (lines && ch == '\n')
                break;
        }
        if (ferror(stdin))
            return 1;
        if (lines && !n)
            return 0;
        int status = kh_request(buf, n, &reply, &len);
        if (fwrite(reply, 1, len, stdout) != len || fflush(stdout))
            return 1;
        if (!lines)
            return status;
    }
}
