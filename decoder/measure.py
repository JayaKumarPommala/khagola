import csv, statistics as st, sys, os, subprocess, random, shutil
from pathlib import Path

tag = sys.argv[1]
n = int(sys.argv[2]) if len(sys.argv) > 2 else 5
root = Path("decoder/results") / tag
root.mkdir(exist_ok=True, parents=True)
for name in ("client.h", "vector.h", "lanes.h", "v16_fast.h", "blocks.h"):
    if Path("runtime", name).exists():
        shutil.copyfile(Path("runtime", name), root / name)
os.sched_setaffinity(0, {min(os.sched_getaffinity(0))})
rng = random.Random(800 + n)
with open(root / "raw.csv", "wb") as f:
    f.write(
        b"engine,suite,trial,mask,bodies_per_call,ops,ns_per_body,p50_call_ns,p99_call_ns,hwm_kib\n"
    )
    f.flush()
    for r in range(n):
        order = [(k, s) for k in ("LUT", "KH") for s in ("point", "boundary", "interval")]
        rng.shuffle(order)
        for k, s in order:
            with open("build/" + s + "." + k, "rb") as inp:
                subprocess.run(
                    ["build/c" + k, k, s, str(r + 1), str(12 if n < 10 else 32)],
                    stdin=inp,
                    stdout=f,
                    check=True,
                )
rows = list(csv.DictReader(open(root / "raw.csv")))
with open(root / "summary.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(
        "suite mask bodies_per_call kh_ns lut_ns speedup kh_p50_call_ns lut_p50_call_ns kh_p99_call_ns lut_p99_call_ns kh_peak_kib lut_peak_kib wins trials".split()
    )
    for suite in ("point", "boundary", "interval"):
        for m, l in sorted(set((int(r["mask"]), int(r["bodies_per_call"])) for r in rows)):
            a = [
                r
                for r in rows
                if (r["suite"], r["mask"], r["bodies_per_call"]) == (suite, str(m), str(l))
            ]

            def data(k, key):
                return [float(r[key]) for r in a if r["engine"] == k]

            x, y = [data(k, "ns_per_body") for k in ("KH", "LUT")]
            assert len(x) == len(y) == n
            t, u = map(st.median, (x, y))
            w.writerow(
                [
                    suite,
                    m,
                    l,
                    t,
                    u,
                    round(u / t, 3),
                    *[
                        fn(data(k, j))
                        for j, fn in [
                            ("p50_call_ns", st.median),
                            ("p99_call_ns", st.median),
                            ("hwm_kib", max),
                        ]
                        for k in ("KH", "LUT")
                    ],
                    sum(i < j for i, j in zip(x, y)),
                    n,
                ]
            )
            if l == 8192 and m in [1, 4, 32, 37, 4096, 32768, 65535]:
                print(suite, m, round(t, 3), round(u, 3))
