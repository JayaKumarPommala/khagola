"""Regenerate deterministic fixtures. The checksums come from the existing x86-64 build."""

from binary import records
from validate import *

Path("build").mkdir(exist_ok=True)
import struct


def write_binary(name, values):
    with open("build/" + name + ".bin", "wb") as out:
        for row in values:
            out.write(struct.pack("<32q", *row, *([0] * (32 - len(row)))))


write_binary("boundary", records())
cases = list(requests()) + list(charts(1000)) + list(births(121))
Path("build/wire.txt").write_bytes(
    b"".join(encode(d, f) + b"\n" for d in cases for f in ("json", "xml"))
)
rng = random.Random(662305)
records = []
for j in range(50000):
    den = rng.choice([10**9, 2**52, 2**54, 1000000, 1, 10**16 + 9])
    num = rng.randrange(360 * den)
    age = rng.randrange(2**62)
    scale = rng.choice([2**61 + 1, rng.randrange(1, 2**40), 10**6, 1])
    v = [num, den, age, scale, j % 6, 0, 0, 0, 0, 4, j % 13]
    for k in range(8):
        v.extend([rng.randrange(72000000), 100000])
    v.append(rng.randrange(2))
    if j % 5 == 1:
        v[5:9] = [2, ((3 * num // (10 * den)) % 4) * 15 + 1, 60, 1]
    if j % 11 == 0:
        v[rng.randrange(28)] = rng.choice([-1, 0, -(2**63), 2**63 - 1])
    records.append(v + [0] * 4)
write_binary("stress", records)
msgs = []
for j, d in enumerate(births(240)):
    d.update(offset=rng.randrange(-300, 301), latitude=rng.randrange(-8500, 8501) / 100)
    if j % 3 == 0:
        d.pop("offset")
    if j % 7 == 0:
        d.update(partner_moon=str(F(j * 245, 137)), sunrise="04:31", sunset="19:57")
    msgs.append(encode(d, ["json", "xml"][j % 2]))
for i in range(108):
    for delta in (-1, 0, 1):
        for frame in ["json", "xml"]:
            msgs.append(
                encode(
                    dict(
                        moon=str(F(10 * i, 3) + F(delta, 10**9)),
                        policy=policies[i % 6],
                        elapsed=str(F(i, 5)),
                    ),
                    frame,
                )
            )
messages = b"\n".join(msgs) + b"\n"
Path("build/extra.txt").write_bytes(messages)
