import sys, subprocess, struct, bisect, hashlib
from pathlib import Path

sys.path.insert(0, "tests")
from oracle import edges, values, F

for suite in ("point", "boundary", "interval"):
    b = Path("build/" + suite + ".bin").read_bytes()
    assert len(b) == 8192 * 16
    ref = bytearray()
    for a, c in struct.iter_unpack("<QQ", b):
        i = bisect.bisect_right(edges, F(a, 10**9)) - 1
        j = bisect.bisect_right(edges, F(c, 10**9)) - 1 + 1800 * (c < a)
        v = values[i].copy()
        for x in range(i + 1, min(i + 150, j) + 1):
            v = [u if u == y else 15 for u, y in zip(v, values[x % 1800])]
        ref.extend(v)
    for k in ("KH", "LUT"):
        out = subprocess.check_output(["build/" + k, "verify", suite, "0"], input=b)
        assert (
            len(out) == 8192 * 18
            and b"".join(out[x + 2 : x + 18] for x in range(0, len(out), 18)) == ref
        )
        pairs = b"".join(out[x : x + 2] for x in range(0, len(out), 18))
        Path(f"build/{suite}.{k}").write_bytes(pairs + ref)
        print(k, suite, hashlib.sha256(pairs + ref).hexdigest())
