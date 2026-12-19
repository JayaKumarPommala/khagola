// Linux HTTP transport for the compiled Khagola engine. libmicrohttpd owns
// sockets and HTTP framing. Only the engine parses the document itself.
#define _POSIX_C_SOURCE 200809L
#include "../runtime/common.h"
#include <arpa/inet.h>
#include <microhttpd.h>
#include <pthread.h>
#include <signal.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <strings.h>

enum { LIMIT = 65535, SLOTS = 32 };
enum Route { CALCULATE, VARGAS, KERNEL };
typedef struct {
    atomic_bool busy;
    enum Route route;
    int xml;
    size_t expected, used;
    unsigned char body[LIMIT];
} Upload;

// A connection can remain open between fragments. Never use thread-local
// engine memory for incomplete uploads or outstanding socket writes.
static Upload pool[SLOTS];
static const char *origin, *site_origin;
static char local_ip[64], local_name[64];

extern const unsigned char kh_renderer[];
static const struct {
    const char *path, *type;
    size_t offset, size;
} assets[] = {
#include "../build/renderer.inc"
};

static atomic_ulong completed, rejected;

static void release(void *cls, struct MHD_Connection *c, void **ctx,
                    enum MHD_RequestTerminationCode reason) {
    (void)cls;
    (void)c;
    (void)reason;
    Upload *u = *ctx;
    if (!u)
        return;
    memset(u->body, 0, u->used);
    *ctx = NULL;
    atomic_store(&u->busy, 0);
}

static const char *header(struct MHD_Connection *c, const char *key) {
    return MHD_lookup_connection_value(c, MHD_HEADER_KIND, key);
}

static enum MHD_Result reply(struct MHD_Connection *c, unsigned status, const char *type,
                             const void *data, size_t n) {
    // The next calculation on this worker can overwrite its arena immediately.
    struct MHD_Response *r =
        MHD_create_response_from_buffer(n, (void *)data, MHD_RESPMEM_MUST_COPY);
    if (!r)
        return MHD_NO;
    enum MHD_Result rc = MHD_NO;
    const char *source = header(c, "Origin");
    int ok = MHD_add_response_header(r, "Cache-Control", "no-store") &&
             MHD_add_response_header(r, "X-Content-Type-Options", "nosniff") &&
             MHD_add_response_header(r, "Vary", "Origin");
    if (status != 204)
        ok = ok && MHD_add_response_header(r, "Content-Type", type);
    if (source && !strcmp(source, origin))
        ok = ok && MHD_add_response_header(r, "Access-Control-Allow-Origin", origin) &&
             MHD_add_response_header(r, "Access-Control-Allow-Methods", "POST, OPTIONS") &&
             MHD_add_response_header(r, "Access-Control-Allow-Headers", "Content-Type") &&
             MHD_add_response_header(r, "Access-Control-Max-Age", "600");
    if (status == 405)
        ok = ok && MHD_add_response_header(r, "Allow", "POST, OPTIONS");
    if (ok)
        rc = MHD_queue_response(c, status, r);
    MHD_destroy_response(r);
    if (status >= 400)
        atomic_fetch_add(&rejected, 1);
    else if (status == 200 && n && type && strcmp(type, "text/plain"))
        atomic_fetch_add(&completed, 1);
    return rc;
}

static enum MHD_Result error_reply(struct MHD_Connection *c, unsigned status, const char *message) {
    return reply(c, status, "text/plain", message, strlen(message));
}

// No request bytes become a filename. The embedded bytes live for the entire
// process, so a large city response needs no per-connection arena copy.
static enum MHD_Result serve_asset(struct MHD_Connection *c, const char *path) {
    if (!strcmp(path, "/"))
        path = "/index.html";
    for (size_t i = 0; i < sizeof assets / sizeof assets[0]; ++i) {
        if (strcmp(path, assets[i].path))
            continue;
        struct MHD_Response *r = MHD_create_response_from_buffer(
            assets[i].size, (void *)(kh_renderer + assets[i].offset), MHD_RESPMEM_PERSISTENT);
        if (!r)
            return MHD_NO;
        enum MHD_Result rc = MHD_NO;
        if (MHD_add_response_header(r, "Content-Type", assets[i].type) &&
            MHD_add_response_header(r, "Cache-Control", "no-cache") &&
            MHD_add_response_header(r, "X-Content-Type-Options", "nosniff") &&
            MHD_add_response_header(r, "Referrer-Policy", "no-referrer") &&
            MHD_add_response_header(r, "Content-Security-Policy",
                                    "default-src 'self'; style-src 'self' 'unsafe-inline'; "
                                    "frame-ancestors 'none'; base-uri 'none'; object-src 'none'"))
            rc = MHD_queue_response(c, 200, r);
        MHD_destroy_response(r);
        return rc;
    }
    return error_reply(c, 404, "Unknown resource");
}
static enum MHD_Result calculate(struct MHD_Connection *c, const Upload *u) {
    if (u->used != u->expected)
        return error_reply(c, 400, "Incomplete document");
    const char *binary = "application/octet-stream";
    if (u->route == KERNEL) {
        // One little-endian ABI v1 record, including the leading status word.
        I in[32], out[128];
        unsigned char result[1032];
        for (int i = 0; i < 32; ++i)
            in[i] = signed_bits(readle(u->body + 8 * i));
        int status = kh_eval(in, out);
        writele(result, (U)status);
        for (int i = 0; i < 128; ++i)
            writele(result + 8 + 8 * i, status ? 0 : (U)out[i]);
        return reply(c, 200, binary, result, sizeof result);
    }
    size_t i = 0;
    while (i < u->used && strchr(" \t\r\n", u->body[i]) && u->body[i])
        ++i;
    if (i == u->used || u->body[i] != (u->xml ? '<' : '{') || memchr(u->body, 0, u->used))
        return error_reply(c, 400, "Invalid document or media type mismatch");
    if (u->route == VARGAS) {
        unsigned char packet[20];
        if (kh_chart20(u->body, u->used, packet))
            return error_reply(c, 422, "Expected a valid computed birth chart");
        return reply(c, 200, binary, packet, sizeof packet);
    }
    const unsigned char *result;
    size_t n;
    int failed = kh_request(u->body, u->used, &result, &n);
    if (failed) {
        const char *msg = u->xml ? "<response><error>Invalid request</error></response>"
                                 : "{\"error\":\"Invalid request\"}";
        result = (const unsigned char *)msg;
        n = strlen(msg);
    }
    return reply(c, failed ? 422 : 200, u->xml ? "application/xml" : "application/json", result, n);
}

static int media(const char *value, const char *want) {
    size_t n = strlen(want);
    if (!value || strncasecmp(value, want, n))
        return 0;
    const char *rest = value + n;
    if (!*rest)
        return 1;
    if (*rest++ != ';' || !strcmp(want, "application/octet-stream"))
        return 0;
    rest += strspn(rest, " \t");
    return !strcasecmp(rest, "charset=utf-8") || !strcasecmp(rest, "charset=\"utf-8\"");
}

// Only the configured origins may submit browser requests. Never trust
// the request Host or X-Forwarded-Host as an allowlist.
static int allowed_origin(const char *source) {
    if (!source || !strcmp(source, origin))
        return 1;
    if (site_origin)
        return !strcmp(source, site_origin);
    return !strcmp(source, local_ip) || !strcmp(source, local_name);
}

static enum MHD_Result begin(struct MHD_Connection *c, const char *path, const char *method,
                             void **ctx) {
    const char *source = header(c, "Origin");
    if (!allowed_origin(source))
        return error_reply(c, 403, "Origin denied");
    if (!strcmp(path, "/healthz") && !strcmp(method, "GET"))
        return reply(c, 200, "text/plain", "ok\n", 3);
    if (!strcmp(path, "/favicon.ico") && !strcmp(method, "GET"))
        return reply(c, 204, NULL, "", 0);
    if ((!strcmp(method, "GET") || !strcmp(method, "HEAD")) && strncmp(path, "/v1/", 4))
        return serve_asset(c, path);
    enum Route route;
    if (!strcmp(path, "/v1/calculate"))
        route = CALCULATE;
    else if (!strcmp(path, "/v1/vargas"))
        route = VARGAS;
    else if (!strcmp(path, "/v1/kernel"))
        route = KERNEL;
    else
        return error_reply(c, 404, "Unknown endpoint");
    if (!strcmp(method, "OPTIONS"))
        return reply(c, 204, NULL, "", 0);
    if (strcmp(method, "POST"))
        return error_reply(c, 405, "Use POST");
    const char *type = header(c, "Content-Type");
    int xml = media(type, "application/xml") || media(type, "text/xml");
    if (header(c, "Content-Encoding") ||
        (route == KERNEL ? !media(type, "application/octet-stream")
                         : !xml && !media(type, "application/json")))
        return error_reply(c, 415, "Unsupported content type or encoding");
    const char *length = header(c, "Content-Length");
    if (!length || header(c, "Transfer-Encoding"))
        return error_reply(c, 411, "Send one document with Content-Length");
    if (!*length || length[strspn(length, "0123456789")])
        return error_reply(c, 400, "Invalid Content-Length");
    unsigned long size = strtoul(length, NULL, 10);
    if (size > LIMIT)
        return error_reply(c, 413, "Document too large");
    if (!size || (route == KERNEL && size != 256))
        return error_reply(c, 400, "Incorrect document length");
    for (unsigned i = 0; i < SLOTS; ++i) {
        Upload *u = &pool[i];
        if (atomic_exchange(&u->busy, 1))
            continue;
        u->route = route;
        u->xml = xml;
        u->used = 0;
        u->expected = size;
        *ctx = u;
        return MHD_YES;
    }
    return error_reply(c, 503, "Request capacity exhausted");
}

static enum MHD_Result handle(void *cls, struct MHD_Connection *c, const char *path,
                              const char *method, const char *version, const char *data, size_t *n,
                              void **ctx) {
    (void)cls;
    (void)version;
    Upload *u = *ctx;
    if (!u)
        return begin(c, path, method, ctx);
    if (!*n)
        return calculate(c, u);
    if (*n > u->expected - u->used)
        return MHD_NO;
    memcpy(u->body + u->used, data, *n);
    u->used += *n;
    *n = 0;
    return MHD_YES;
}

static unsigned setting(const char *key, unsigned fallback, unsigned max) {
    const char *s = getenv(key);
    if (!s)
        return fallback;
    unsigned long n = strtoul(s, NULL, 10);
    if (!n || n > max || s[strspn(s, "0123456789")]) {
        fprintf(stderr, "Invalid %s\n", key);
        exit(2);
    }
    return (unsigned)n;
}

int main(void) {
    unsigned port = setting("PORT", 8080, 65535);
    unsigned workers = setting("KH_WORKERS", 2, 8);
    const char *bind_ip = getenv("KH_BIND");
    if (!bind_ip)
        bind_ip = "127.0.0.1";
    origin = getenv("KH_ORIGIN");
    if (!origin)
        origin = "https://jayakumarpommala.github.io";
    site_origin = getenv("KH_SITE_ORIGIN");
    if (!site_origin)
        site_origin = getenv("RENDER_EXTERNAL_URL");
    if (site_origin && (strncmp(site_origin, "https://", 8) || !site_origin[8] ||
                        strpbrk(site_origin + 8, "/\r\n \t*,?#@"))) {
        fprintf(stderr, "Invalid KH_SITE_ORIGIN or RENDER_EXTERNAL_URL\n");
        return 2;
    }
    // Local preview origins are valid only on a local, unconfigured deployment.
    if (!site_origin) {
        snprintf(local_ip, sizeof local_ip, "http://127.0.0.1:%u", port);
        snprintf(local_name, sizeof local_name, "http://localhost:%u", port);
    }
    struct sockaddr_in addr = {.sin_family = AF_INET, .sin_port = htons((uint16_t)port)};
    if (inet_pton(AF_INET, bind_ip, &addr.sin_addr) != 1 ||
        (strncmp(origin, "https://", 8) && strncmp(origin, "http://127.0.0.1:", 17)) ||
        strpbrk(origin, "\r\n \t*,?#@") || !origin[8] || strchr(origin + 8, '/')) {
        fprintf(stderr, "Invalid KH_BIND or KH_ORIGIN\n");
        return 2;
    }
    sigset_t signals;
    sigemptyset(&signals);
    sigaddset(&signals, SIGINT);
    sigaddset(&signals, SIGTERM);
    if (pthread_sigmask(SIG_BLOCK, &signals, NULL) || signal(SIGPIPE, SIG_IGN) == SIG_ERR)
        return 1;
    struct MHD_Daemon *d = MHD_start_daemon(
        MHD_USE_EPOLL_INTERNAL_THREAD | MHD_USE_ITC, (uint16_t)port, NULL, NULL, handle, NULL,
        MHD_OPTION_SOCK_ADDR, (struct sockaddr *)&addr, MHD_OPTION_THREAD_POOL_SIZE, workers,
        MHD_OPTION_CONNECTION_LIMIT, 64u, MHD_OPTION_CONNECTION_MEMORY_LIMIT, (size_t)32768,
        MHD_OPTION_CONNECTION_TIMEOUT, 15u, MHD_OPTION_NOTIFY_COMPLETED, release, NULL,
        MHD_OPTION_END);
    if (!d) {
        fprintf(stderr, "Khagola HTTP startup failed\n");
        return 1;
    }
    fprintf(stderr, "Khagola listening on %s:%u with %u worker(s)\n", bind_ip, port, workers);
    int sig;
    int rc = sigwait(&signals, &sig);
    MHD_stop_daemon(d);
    fprintf(stderr, "Khagola stopped: responses=%lu rejected=%lu\n", atomic_load(&completed),
            atomic_load(&rejected));
    return rc != 0;
}
