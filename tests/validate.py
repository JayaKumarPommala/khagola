"""Run only against a built executable. Python is the independent oracle."""

from pathlib import Path
import sys, json, random, subprocess, os
from fractions import Fraction as F
import xml.etree.ElementTree as ET
from datetime import datetime

sys.path[:0] = ["tests/reference", "tests/reference/chart"]
import kalachakra as ref
from bridge import overview

policies = ["family", "zodiac", "triad", "star", "repeat", "tutorial"]
seed = 530108


def flat(v):
    return json.loads(json.dumps(v, default=str))


def requests():
    rng = random.Random(seed)
    for i in range(10000):
        yield dict(
            moon=str(F(rng.randrange(-720000000, 720000000), 1000000)),
            elapsed=str(F(rng.randrange(1200000), 10000)),
            policy=policies[i % 6],
        )
    for i in range(1000):
        p = i % 108
        word = ref.row(p)
        t = sum(ref.years(ref.at(word, k)) for k in range(i // 108))
        yield dict(moon=str(F(10 * p, 3)), elapsed=t, policy=policies[i % 6])


def births(n):
    rng = random.Random(919)
    d = json.load(open("examples/birth.json"))
    for i in range(n):
        y = rng.randint(1810, 2060)
        day = rng.randint(1, 28)
        yield dict(
            d,
            birth=f"{y}-02-{day:02d}T{rng.randrange(24):02d}:17:36+05:30",
            selected=f"{y+1+rng.randrange(116)}-05-08T13:04:51+05:30",
            latitude=rng.randrange(-64000, 64000) / 1000,
            longitude=rng.randrange(-179000, 179000) / 1000,
            variant=535 if i % 2 else 635,
            kala_policy=policies[i % 6],
        )


def encode(x, fmt):
    if fmt == "json":
        return json.dumps(x, separators=(",", ":")).encode()

    def body(x):
        if isinstance(x, dict):
            return "".join("<" + k + ">" + body(v) + "</" + k + ">" for k, v in x.items())
        return str(x)

    return ("<request>" + body(x) + "</request>").encode()


def run(d, fmt="json"):
    p = subprocess.run(
        [os.environ.get("KALA_BIN", "build/kala")], input=encode(d, fmt), capture_output=True
    )
    if p.returncode:
        raise ValueError((p.returncode, d, p.stdout[:200]))
    return json.loads(p.stdout) if fmt == "json" else ET.fromstring(p.stdout)


def diff(a, b, key=""):
    if a == b:
        return
    if isinstance(a, dict) and isinstance(b, dict):
        for k, v in a.items():
            diff(v, b.get(k), key + "." + k)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        for i, v in enumerate(a):
            diff(v, b[i], key + "." + str(i))
    else:
        raise AssertionError((key, str(a)[:130], str(b)[:130]))


def charts(n):
    rng = random.Random(123)
    for i in range(n):
        yield dict(
            positions={k: str(F(rng.randrange(-720000, 720000), 1000)) for k in ref.P},
            lagna=i % 12,
            elapsed=str(F(i * 123, 59)),
            policy=policies[i % 6],
        )


def equivalent(x, y, path="root"):
    # Compare every upstream field, including all list elements, while allowing
    # native numeric strings to differ only within the declared tolerance.
    if x == y:
        return
    if isinstance(x, dict) and isinstance(y, dict):
        assert set(x) <= set(y), (path, set(x) - set(y))
        for k, v in x.items():
            equivalent(v, y[k], path + "." + k)
        return
    if isinstance(x, list) and isinstance(y, list):
        assert len(x) == len(y), path
        for i, (u, v) in enumerate(zip(x, y)):
            equivalent(u, v, path + f"[{i}]")
        return
    if isinstance(x, (bool, int)) or isinstance(y, (bool, int)):
        raise AssertionError((path, x, y))
    try:
        if abs(F(str(x)) - F(str(y))) < F(1, 10**7):
            return
    except (ValueError, ZeroDivisionError):
        pass
    raise AssertionError((path, str(x)[:95], str(y)[:95]))


def test_birth(d):
    b = run(d)
    a = json.loads(overview(json.dumps(d)))
    for x, y in zip(a["dasha"], b["dasha"], strict=True):
        assert x[0] == y[0] and all(abs(F(t) - F(u)) < F(1, 10**9) for t, u in zip(x[1:], y[1:]))
    diff(a["forecast_dates"], b["forecast_dates"], "forecasts")
    assert len(b["timeline"]) == len(a["timeline"])
    for l, r in zip(a["timeline"], b["timeline"]):
        diff(l[:6], r[:6])
    for k in (
        "life_year",
        "active_sign",
        "cycle",
        "classical_fallback",
        "panchanga",
        "selected_panchanga",
    ):
        diff(a[k], b[k], k)
    for k in ("major", "minor"):
        assert a["kalachakra"][k][0] == b["kalachakra"][k][0]
    for k in (
        "projected_dates",
        "birth_pada",
        "active_pada",
        "rules",
        "index",
        "minor_index",
        "evidence",
    ):
        diff(a["kalachakra"][k], b["kalachakra"][k], k)
    for anchor in range(3):
        for j in range(12):
            x, y = [z["classical_sudarshana"]["rings"][anchor]["houses"][j] for z in (a, b)]
            for k in y:
                diff(x[k], y[k], k)
    for k in ("birth_longitudes", "transit_longitudes"):
        for g, v in b[k].items():
            err = abs(float(F(str(a[k][g]))) - float(v))
            assert err < 1e-8, (g, v, a[k][g], err)
    for k in (
        "mangal",
        "yogas",
        "friendship",
        "ashtakavarga",
        "vargas",
        "rings",
        "sade_sati",
        "rashi_drishti",
        "lunar_yoga",
        "karakas",
        "exchange_evidence",
        "argala_counts",
        "reductions",
        "arudha",
        "master_conditional",
        "next_classical",
        "mythology",
        "mangal_profiles",
        "r3_classical",
        "r4_classical",
        "r5_house_lord_themes",
        "strength_research_ay3",
        "ayurdaya_research",
        "reading_evidence",
        "ghati_audit",
        "subdivision_candidate",
        "compatibility",
        "muhurta",
    ):
        diff(a[k], b[k], k)
    equivalent(a, b)
    diff(a["classical8"]["yoga"]["gajakesari"], b["classical8"]["yoga"]["gajakesari"])
    return a, b


def xmlcompare(element, obj):
    if isinstance(obj, dict):
        keys = [
            (
                ("H" if element.tag == "argala_counts" else "D") + k
                if k.isnumeric()
                else ("N108_blades" if k == "108_blades" else k)
            )
            for k in obj
        ]
        assert [e.tag for e in element] == keys, element.tag
        for e, v in zip(element, obj.values()):
            xmlcompare(e, v)
    elif isinstance(obj, list):
        assert len(obj) == len(element) and all(e.tag == "item" for e in element)
        for e, v in zip(element, obj):
            xmlcompare(e, v)
    elif isinstance(obj, float):
        assert abs(float(element.text) - obj) < 1e-11
    else:
        assert element.text == (
            "null" if obj is None else str(obj).lower() if isinstance(obj, bool) else str(obj)
        ), (element.tag, element.text, obj)


def test_wire():
    for d in [*births(8), *charts(72), dict(moon=30)]:
        xmlcompare(run(d, "xml"), run(d))
    print("81 JSON / XML cross-checks passed")
    for d in list(requests())[:100]:
        for places in (0, 2, 6, 10, 18):
            dob = "1980-06-15T20:00:00+05:30"
            a = ref.projected_dates(
                ref.timing(**d), datetime.fromisoformat(dob), fraction_digits=places
            )
            b = run(dict(d, birth=dob, fraction_digits=places))
            diff(flat(a), b["projected_dates"])
    print("500 projected date uncertainty checks passed")
    invalid = [
        b"",
        b'{"moon":0,"moon":1}',
        b'{"moon":1e}',
        b'{"moon":1,"frame":"tropical"}',
        b'{"moon":1.}',
        b'{"moon":"1/0"}',
        b'{"moon":0,"elapsed":-1}',
        b'{"moon":000}',
        b'{"moon":0}junk',
        b'{"moon":0,"policy":"bad"}',
        b'{"moon":9223372036854775808}',
        b"<request><moon>10</Sun></request>",
        b"<request><moon>10</moon><moon>20</moon></request>",
        b"<!DOCTYPE request><request><moon>10</moon></request>",
        b"<request><moon>&foo;</moon></request>",
        b"<request><moon>0</moon></request>X",
        b'{"moon":12,"birth":"2024-02-31"}',
    ]
    for msg in invalid:
        res = subprocess.run(
            [os.environ.get("KALA_BIN", "build/kala")], input=msg, capture_output=True
        )
        assert res.returncode == 1 and b"error" in res.stdout, msg
    print(len(invalid), "malformed or unsupported messages rejected")
    for p in range(108):
        for m in ("actual", "mean15"):
            q = dict(
                moon=str(F(10 * p, 3)),
                elapsed=87,
                balance=dict(method=m, elapsed=15 * (p % 4) + 1, total=60),
            )
            diff(flat(ref.timing(**q)), run(q))
            xmlcompare(run(q, "xml"), run(q))
    print("216 time-balance checks passed")


if __name__ == "__main__":
    test_wire()
    for d in [json.load(open("examples/birth.json")), *births(120)]:
        if "variant" in d:
            d.update(partner_moon="156.456", sunrise="05:40", sunset="18:49")
        try:
            a, b = test_birth(d)
        except Exception:
            print("birth error", d)
            raise
    print("121 birth charts passed")
    for d in charts(1000):
        assert flat(ref.from_positions(**d)) == run(d), diff(flat(ref.from_positions(**d)), run(d))
    print("1000 supplied charts passed")
    for d in requests():
        a = flat(ref.timing(**d))
        b = run(d)
        if a != b:
            print(d)
            diff(a, b)
            raise AssertionError("unexpected extra field")
    print("11000 timing results passed")
