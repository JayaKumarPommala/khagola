"""Independent exact-rational oracle. Never imported by either runtime."""

from fractions import Fraction as F
from ctypes import CDLL, c_uint64 as U, c_uint8, POINTER, byref
from pathlib import Path
import struct, random, subprocess, json

lib = CDLL("./build/v16.so")
P = c_uint8 * 2
lib.v16_encode.argtypes = [U, U, U, U, POINTER(c_uint8)]
lib.v16_decode.argtypes = [POINTER(c_uint8), POINTER(U)]
from oracle import *


def validate(a, b, expected):
    p = P()
    res = U()
    assert lib.v16_encode(a.numerator, a.denominator, b.numerator, b.denominator, p) == 0
    rc = lib.v16_decode(p, byref(res))
    assert rc >= 0 and res.value == expected, (a, b, list(p), rc, hex(res.value), hex(expected))
    return bytes(p)


Path("build/ordered.inc").write_text("".join("{" + ",".join(map(str, v)) + "},\n" for v in values))
rng = random.Random(971234)
seen = {}
with open("build/packets.bin", "wb") as f:
    for i, a in enumerate(edges):
        b = edges[i + 1] if i < 1799 else F(360)
        expected = pack(values[i])
        for x in [a, a + F(1, 10**12), (a + b) / 2, b - F(1, 10**12)]:
            p = validate(x, x, expected)
            assert p[0] == int(x * 3 // 10)
        seen[p] = expected
        f.write(
            struct.pack("<IIHQ", int(a * 504), int(a * 504), int.from_bytes(p, "little"), expected)
        )
        # Test every possible sequence of changes up through a full sign. Any
        # longer arc loses all signs, even when endpoint labels coincide.
        v = values[i].copy()
        for j in range(i + 1, i + 151):
            target = j % 1800
            v = [x if x == y else 15 for x, y in zip(v, values[target])]
            expected = pack(v)
            end = edges[target]
            p = validate(a, end, expected)
            assert seen.setdefault(p, expected) == expected
            f.write(
                struct.pack(
                    "<IIHQ",
                    int(a * 504),
                    int(end * 504) + (181440 if j >= 1800 else 0),
                    int.from_bytes(p, "little"),
                    expected,
                )
            )
        assert v == [15] * 16
print("7200 exact probes, 270000 arc classes, 1800 distinct point classifications passed")
for n in range(108, 112):
    seen[bytes([n, 0])] = 2**64 - 1
for code in range(65536):
    b = code.to_bytes(2, "little")
    res = U()
    rc = lib.v16_decode(P(*b), byref(res))
    assert (rc >= 0) == (b in seen), (code, b, rc)
    if rc >= 0:
        assert res.value == seen[b]
print("65536 packets checked:", len(seen), "canonical,", 65536 - len(seen), "rejected")
from bisect import bisect_right

for _ in range(20000):
    a = F(rng.getrandbits(64), rng.randrange(1 << 57, 1 << 64))
    b = (a + F(rng.randrange(0, 30000000), 10**6)) % 360
    i = bisect_right(edges, a) - 1
    j = bisect_right(edges, b) - 1
    if b < a:
        j += 1800
    v = values[i].copy()
    for k in range(i + 1, min(j, i + 150) + 1):
        v = [x if x == y else 15 for x, y in zip(v, values[k % 1800])]
    # Common large denominators would exceed the wire width, so cross-check
    # large exact points and the rounded arc endpoints separately.
    validate(a, a, pack(values[i]))
    b = F(int(b * 10**12), 10**12)
    if (bisect_right(edges, b) - 1) == j % 1800 and (b < a) == (j >= 1800):
        validate(a, b, pack(v))
assert validate(F(0), F(360), 2**64 - 1) == bytes([108, 0])
assert validate(F(2, 100000), F(1, 100000), 2**64 - 1) == bytes([108, 0])
for invalid in [(360, 1, 0, 1), (0, 0, 1, 1), (0, 1, 361, 1), (1, 1, 1, 0)]:
    p = P()
    assert lib.v16_encode(*invalid, p) == -1 and bytes(p) == bytes([111, 0])
print("20000 random wide-rational trials, invalid endpoints and full circles passed")
