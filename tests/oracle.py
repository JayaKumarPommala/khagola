from fractions import Fraction as F

Ds = (1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60)
cuts = sorted(
    {F(30 * i, d) for d in Ds if d != 30 for i in range(d)} | set(map(F, [5, 10, 12, 18, 20, 25]))
)
assert len(cuts) == 150
edges = [s * 30 + x for s in range(12) for x in cuts]


def oracle(x):
    s = int(x // 30) % 12
    r = x % 30
    e = s % 2
    ans = []
    for d in Ds:
        j = int(r * d // 30)
        if d == 2:
            sign = (3, 4)[(j + 1 - e) % 2]
        elif d == 30:
            stops, values = (
                ([5, 12, 20, 25, 30], [1, 5, 11, 9, 7])
                if e
                else ([5, 10, 18, 25, 30], [0, 10, 8, 2, 6])
            )
            sign = next(v for cut, v in zip(stops, values) if r < cut)
        else:
            base = {
                7: s + 6 * e,
                9: s + (0, 8, 4)[s % 3],
                10: s + 8 * e,
                16: 4 * (s % 3),
                20: 8 * s,
                24: 4 - e,
                27: 3 * (s % 4),
                40: 6 * e,
                45: 4 * (s % 3),
            }.get(d, s)
            sign = (base + j * {3: 4, 4: 3}.get(d, 1)) % 12
        ans.append(sign)
    return ans


def pack(v):
    return sum(x << (4 * i) for i, x in enumerate(v))


values = list(map(oracle, edges))
assert len(set(map(tuple, values))) == 1800
