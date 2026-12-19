from validate import *
import struct


def records():
    for p in range(108):
        w = ref.row(p)
        start = 0
        for s in range(9):
            major = ref.years(ref.at(w, s))
            point = F(start)
            for j in range(9):
                for t in (point, point - F(1, 10**12)):
                    if t < 0:
                        t += sum(ref.years(ref.at(w, k)) for k in range(9))
                    yield [10 * p, 3, t.numerator, t.denominator, 4, 0, 0, 0, 0, 4]
                point += F(
                    major * ref.years(ref.at(w, (s + j) % 9)),
                    sum(ref.years(ref.at(w, k)) for k in range(9)),
                )
            assert point == start + major
            start += major
    r = random.Random(814)
    for j in range(30000):
        v = [
            r.randrange(0, 360000000),
            1000000,
            r.randrange(10**13),
            r.randrange(1, 10**7),
            j % 6,
            0,
            0,
            0,
            0,
            1 if j % 7 == 0 else 4,
            j % 12 + 1,
        ]
        for i in range(8):
            v.extend([r.randrange(72000000), 100000])
        yield v + [j // 6 % 2]
