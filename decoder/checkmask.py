"""Summaries of native packet-only decode measurements."""

import csv, statistics
from pathlib import Path

root = Path("decoder/results")
with (root / "history.csv").open("w", newline="") as f:
    w = None
    for p in sorted(root.glob("*/summary.csv")):
        for row in csv.DictReader(p.open()):
            if w is None:
                w = csv.DictWriter(f, fieldnames=["pass"] + list(row))
                w.writeheader()
            w.writerow({"pass": p.parent.name, **row})
r = list(csv.DictReader((root / "confirm/summary.csv").open()))
for suite in ["point", "boundary", "interval"]:
    for n in ["1", "10", "8192"]:
        vals = [
            x
            for x in r
            if x["suite"] == suite and x["bodies_per_call"] == n and x["mask"] != "65535"
        ]
        print(
            suite,
            n,
            "selective medians faster",
            sum(float(x["kh_ns"]) < float(x["lut_ns"]) for x in vals),
            "of",
            len(vals),
        )
js = list(csv.DictReader((root / "node.csv").open()))
for s in ["point", "boundary", "interval"]:
    print(
        "Node",
        s,
        [
            (
                api,
                round(
                    statistics.median(
                        float(x["ns_per_body"]) for x in js if x["suite"] == s and x["api"] == api
                    ),
                    2,
                ),
            )
            for api in ["one", "three", "all", "legacy"]
        ],
    )
