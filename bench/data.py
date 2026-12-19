import random, struct
from pathlib import Path
from fractions import Fraction as F

root = Path("build")
rng = random.Random(817422)
divs = (1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60)
turn = 360000000000
bounds = sorted({(30_000_000_000 * k + d - 1) // d for d in divs for k in range(d)})
assert len(bounds) == 150
edges = [i * 30_000_000_000 + b for i in range(12) for b in bounds]


def samples(s):
    for i in range(8192):
        a = rng.randrange(turn)
        if s == "boundary":
            a = (edges[(i // 3) % 1800] + (i % 3) - 1) % turn
        if s == "interval":
            if i % 2 == 0:
                a = (rng.choice(edges) - 1) % turn
            b = (
                a + rng.choice([2, 1000000, 100000000, 1250000000, 5000000000, 30000000000])
            ) % turn
        else:
            b = a
        yield a, b


for s in ("point", "boundary", "interval"):
    rows = list(samples(s))
    rng.shuffle(rows)
    (root / (s + ".bin")).write_bytes(b"".join(struct.pack("<QQ", *x) for x in rows))


# Build only the benchmark's immutable 1800 x 16 table. Table order is by
# boundary family, independent of Khagola emission. Check every row for a hole.
def order(u):
    for k in (252, 336, 378, 560, 630, 945, 2160):
        if u % k == 0:
            return k, u


rows = (root / "ordered.inc").read_text().splitlines()
idx = sorted(range(150), key=lambda i: order(bounds[i] * 504 // 10**9))
(root / "table.inc").write_text("\n".join(rows[s * 150 + i] for s in range(12) for i in idx) + "\n")
