"""Pin one worker at a time. Validate outputs before recording latencies."""

import subprocess as sp, sys, os, random, hashlib, json, platform, statistics, csv
from pathlib import Path
from fractions import Fraction as F
from bisect import bisect_right

sys.path.insert(0, "tests")
# Import the exact oracle definitions only. No native worker uses this code.
from oracle import edges, values

out = Path("results")
cpu = min(os.sched_getaffinity(0))
os.sched_setaffinity(0, {cpu})
cmd = {
    "VREF": ["build/VREF"],
    "SCALAR": ["build/SCALAR"],
    "KH": ["build/KH"],
    "REF": ["build/REF"],
    "LUT": ["build/LUT"],
    "BASE": ["build/BASE"],
    "PY": [sys.executable, "bench/python_ref.py"],
}
suites = ["point", "boundary", "interval"]
trials = int(os.environ.get("TRIALS", 7))
if os.environ.get("EXTRA_WORKER"):
    cmd["CURRENT_C"] = ["build/CURRENT_C"]
rng = random.Random(int(os.environ.get("SHUFFLE_SEED", 693435)))


def check_expected(data):
    import struct

    stream = []
    for a, b in struct.iter_unpack("<QQ", data):
        i = bisect_right(edges, F(a, 10**9)) - 1
        j = bisect_right(edges, F(b, 10**9)) - 1 + 1800 * (b < a)
        v = values[i].copy()
        for h in range(i + 1, min(i + 150, j) + 1):
            v = [x if x == y else 15 for x, y in zip(v, values[h % 1800])]
        stream.append(bytes(v))
    return b"".join(stream)


manifest = {
    "cpu": next(
        x.strip().split(": ", 1)[1] for x in open("/proc/cpuinfo") if x.startswith("model name")
    ),
    "pin": cpu,
    "python": platform.python_version(),
    "cc": sp.getoutput("gcc --version").splitlines()[0],
    "os": platform.platform(),
    "machine": platform.machine(),
    "samples": 8192,
    "suites": {},
    "flags": Path("bench/flags.sh").read_text(),
}
manifest["trials"] = trials
manifest["shuffle_seed"] = int(os.environ.get("SHUFFLE_SEED", 693435))
for suite in suites:
    data = Path("build/" + suite + ".bin").read_bytes()
    expected = check_expected(data)
    golden = None
    for k, c in cmd.items():
        raw = sp.check_output(c + ["verify", suite, "0"], input=data)
        assert (
            len(raw) == 8192 * 18
            and b"".join(raw[i + 2 : i + 18] for i in range(0, len(raw), 18)) == expected
        ), (suite, k)
        if k != "LUT":
            if golden is None:
                golden = raw
            assert raw == golden, (suite, k)
    manifest["suites"][suite] = {
        "inputs_sha256": hashlib.sha256(data).hexdigest(),
        "signs_sha256": hashlib.sha256(expected).hexdigest(),
    }
    print(suite, "matched every result against rational oracle", flush=True)
(out / "environment.json").write_text(json.dumps(manifest, indent=2))
errors = set()
with (out / "profile.csv").open("w") as log:
    print(
        "run,suite,engine,trial,stage,operations,p50_ns,p99_ns,ns_op,cpu_ns_op,per_second,rss_kib,hwm_kib,cycles_total,retired_total,sink",
        file=log,
    )
    log.flush()
    for trial in range(1, trials + 1):
        order = [(s, k) for s in suites for k in cmd]
        rng.shuffle(order)
        for s, k in order:
            with open("build/" + s + ".bin", "rb") as f:
                p = sp.run(
                    cmd[k] + ["timed", s, str(trial)],
                    stdin=f,
                    stdout=log,
                    stderr=sp.PIPE,
                    check=True,
                )
                errors.update(p.stderr.decode().splitlines())
            log.flush()
        print("completed trial", trial, flush=True)
(out / "counters.log").write_text("\n".join(sorted(errors)) + "\n")
