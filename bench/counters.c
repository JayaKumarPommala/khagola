// Worker PID, hardware event 0 (cycles) or 1 (retired instructions).
#include <linux/perf_event.h>
#include <stdint.h>
#include <sys/ioctl.h>
#include <sys/syscall.h>
#include <unistd.h>
#include <time.h>
#include <errno.h>
int counter_open(int pid, int event) {
    struct perf_event_attr a = {.type = PERF_TYPE_HARDWARE,
                                .size = sizeof a,
                                .config = event,
                                .disabled = 1,
                                .exclude_kernel = 1,
                                .exclude_hv = 1,
                                .read_format = PERF_FORMAT_TOTAL_TIME_ENABLED |
                                               PERF_FORMAT_TOTAL_TIME_RUNNING};
    return syscall(SYS_perf_event_open, &a, pid, -1, -1, PERF_FLAG_FD_CLOEXEC);
}
int counter_begin(int fd) {
    if (ioctl(fd, PERF_EVENT_IOC_RESET, 0))
        return -1;
    return ioctl(fd, PERF_EVENT_IOC_ENABLE, 0);
}
int64_t counter_end(int fd) {
    uint64_t v[3];
    if (ioctl(fd, PERF_EVENT_IOC_DISABLE, 0) || read(fd, v, sizeof v) != sizeof v || !v[2] ||
        v[1] != v[2])
        return -1;
    return v[0];
}
int64_t worker_cpu(int pid) {
    clockid_t c;
    struct timespec t;
    if (clock_getcpuclockid(pid, &c) || clock_gettime(c, &t))
        return -1;
    return t.tv_sec * 1000000000LL + t.tv_nsec;
}
