#ifndef KHAGOLA_H
#define KHAGOLA_H
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#endif
int kh_eval(const int64_t in[32], int64_t out[128]);
int kh_chart20(const unsigned char *buf, size_t n, unsigned char out[20]);
/* One active wire request per library instance. Copy response before next call.
   Returns 0 for success, 1 for invalid request. */
int kh_request(const unsigned char *data, size_t len, const unsigned char **out, size_t *size);
#ifdef __cplusplus
}
#endif
#endif
