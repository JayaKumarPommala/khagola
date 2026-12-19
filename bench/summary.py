import os
from pathlib import Path
import csv, collections, statistics, subprocess

out = Path("results")
rows = collections.defaultdict(list)
for r in csv.DictReader(open(out / "profile.csv")):
    rows[r["suite"], r["engine"], r["stage"]].append(r)
with open(out / "summary.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(
        [
            "suite",
            "engine",
            "stage",
            "median_p50_ns",
            "median_p99_ns",
            "median_batch_ns_per_body",
            "median_cpu_ns_per_body",
            "median_bodies_per_second",
            "median_sampled_rss_KiB",
            "max_process_peak_KiB",
            "trials",
        ]
    )
    for key, group in sorted(rows.items()):
        assert len(group) == int(os.environ.get("TRIALS", 7))

        def col(name):
            return [float(r[name]) for r in group]

        w.writerow(
            [
                *key,
                *[
                    statistics.median(col(c))
                    for c in ("p50_ns", "p99_ns", "ns_op", "cpu_ns_op", "per_second", "rss_kib")
                ],
                max(col("hwm_kib")),
                len(group),
            ]
        )
with open(out / "native-footprint.txt", "w") as f:
    for name in ("KH", "BASE", "LUT", "REF", "VREF", "SCALAR") + (
        ("CURRENT_C",) if os.environ.get("EXTRA_WORKER") else ()
    ):
        print(name, file=f)
        print(subprocess.check_output(["size", "-A", "build/" + name + ".o"], text=True), file=f)
        print((Path("build") / (name + ".su")).read_text(), file=f)
        print(
            subprocess.check_output(["nm", "-S", "--size-sort", "build/" + name + ".o"], text=True),
            file=f,
        )
