"""Scalar Python codec used only in measurements and cross-checks."""

from time import perf_counter_ns as ns, process_time_ns
import sys, struct, os, statistics

D = (1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60)


def cell(u):
    if not u % 252:
        return u // 252
    if not u % 336:
        return 60 + u // 504
    if not u % 378:
        return 90 + u // 756
    if not u % 560:
        return 110 + u // 840
    if not u % 630:
        return 128 + u // 1890
    if not u % 945:
        return 136 + u // 1890
    return 143 + u // 2160


def inv(i):
    if i < 60:
        return i * 252
    if i < 90:
        return ((i - 60) * 3 // 2 + 1) * 336
    if i < 110:
        return (2 * (i - 90) + 1) * 378
    if i < 128:
        return ((i - 110) * 3 // 2 + 1) * 560
    if i < 136:
        return ((i - 128) // 2 * 6 + 1 + 4 * (i & 1)) * 630
    if i < 144:
        return (2 * (i - 136) + 1) * 945
    return (i - 143) * 2160


def change(s, x, i):
    if i == 12:
        for n in ((5, 12, 20, 25, 30) if s & 1 else (5, 10, 18, 25, 30)):
            if x < n * 504:
                return n * 504
    w = 15120 // D[i]
    z = (x // w + 1) * w
    if z == 15120 and (i == 1 or (s % 2 == 0 and i in (6, 10))):
        z += w
    return z


def encode(pair):
    a, b = pair
    s, x = divmod(a * 504 // 10**9, 15120)
    u = x - min(x % 252, x % 336, x % 378, x % 560, x % 630, x % 945, x % 2160)
    if a != b:
        end = b * 504 // 10**9 + 181440 * (b < a) - 15120 * s
        if end - x >= 15120:
            return 108
        last = ix = n = 0
        for i in range(16):
            z = change(s, x, i)
            if z <= end:
                n += 1
                if z > last:
                    last = z
                    ix = i
        if n == 16:
            return 108
        if n:
            h = 16 * (s * 150 + cell(u)) + ix
            return 128 + (h & 127) + ((h >> 7) << 8)
    p = u // 1680
    return s * 9 + p + (((u * 2048 + 15119) // 15120 - (p * 2048 + 8) // 9) << 8)


def decode(code):
    q = code & 255
    if q == 108:
        return bytes([15]) * 16
    if q < 108:
        s, p = divmod(q, 9)
        t = (p * 2048 + 8) // 9 + (code >> 8)
    else:
        h = (q & 127) + ((code >> 8) << 7)
        s, i = divmod(h >> 4, 150)
        u = inv(i)
        t = (u * 2048 + 15119) // 15120
        last = change(s, u, h & 15)
    e = s & 1
    g = t * 30 >> 11
    d30 = (
        (1 if g < 5 else 5 if g < 12 else 11 if g < 20 else 9 if g < 25 else 7)
        if e
        else (0 if g < 5 else 10 if g < 10 else 8 if g < 18 else 2 if g < 25 else 6)
    )
    a = [
        s,
        3 + ((t >> 10) ^ e ^ 1),
        (s + 4 * (3 * t >> 11)) % 12,
        (s + 3 * (t >> 9)) % 12,
        (s + 6 * e + (7 * t >> 11)) % 12,
        (9 * s + (9 * t >> 11)) % 12,
        (s + 8 * e + (10 * t >> 11)) % 12,
        (s + (12 * t >> 11)) % 12,
        (s % 3 * 4 + (t >> 7)) % 12,
        (8 * s + (20 * t >> 11)) % 12,
        (4 - e + (24 * t >> 11)) % 12,
        (s % 4 * 3 + (27 * t >> 11)) % 12,
        d30,
        (6 * e + (40 * t >> 11)) % 12,
        (s % 3 * 4 + (45 * t >> 11)) % 12,
        (s + (60 * t >> 11)) % 12,
    ]
    if q >= 128:
        for j in range(16):
            if change(s, u, j) <= last:
                a[j] = 15
    return bytes(a)


def rt(x):
    return decode(encode(x))


def readmem(path, name):
    with open(path) as f:
        return next((int(line.split()[1]) for line in f if line.startswith(name)), -1)


if __name__ == "__main__":
    tag, suite, trial = sys.argv[1:]
    rows = list(struct.iter_unpack("<QQ", sys.stdin.buffer.read()))
    pkts = list(map(encode, rows))
    if tag == "verify":
        for p in pkts:
            sys.stdout.buffer.write(struct.pack("<H", p) + decode(p))
    else:
        for stage, fn, data in [
            ("encode", encode, rows),
            ("decode", decode, pkts),
            ("roundtrip", rt, rows),
            ("timer", lambda i: 0, rows),
        ]:
            for x in data:
                fn(x)
            lat = []
            for x in data:
                start = ns()
                fn(x)
                lat.append(ns() - start)
            cpu = process_time_ns()
            start = ns()
            for _ in range(3):
                for x in data:
                    fn(x)
            dt = ns() - start
            cpu = process_time_ns() - cpu
            lat.sort()
            n = len(lat)
            m = 3 * n
            print(
                tag,
                suite,
                "PY",
                trial,
                stage,
                m,
                lat[n // 2],
                lat[(n * 99 + 99) // 100 - 1],
                round(dt / m, 4),
                round(cpu / m, 4),
                round(m * 1e9 / dt, 2),
                readmem("/proc/self/smaps_rollup", "Rss:"),
                readmem("/proc/self/status", "VmHWM:"),
                -1,
                -1,
                0,
                sep=",",
            )
