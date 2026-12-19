from validate import *
from oracle import Ds, oracle
import ctypes as c

lib = c.CDLL("./build/v16.so")
lib.v16_decode.argtypes = [c.c_char_p, c.POINTER(c.c_uint64)]
count = 0
with open("build/births.jsonl", "wb") as jfile, open("build/births.xml", "wb") as xfile:
    for d in births(121):
        j, x = [encode(d, s) for s in ("json", "xml")]
        jfile.write(j + b"\n")
        xfile.write(x + b"\n")
        ref = json.loads(subprocess.check_output(["build/kala"], input=j), parse_float=F)
        packets = [subprocess.check_output(["build/kala", "--vargas"], input=m) for m in (j, x)]
        assert len(packets[0]) == 20 and packets[0] == packets[1]
        signs = [[row[str(n)] for n in Ds] for row in ref["vargas"].values()]
        signs.append(oracle(F(str(ref["frame_audit"]["lagna"]))))
        for i, row in enumerate(signs):
            result = c.c_uint64()
            assert lib.v16_decode(packets[0][2 * i : 2 * i + 2], c.byref(result)) == 0
            assert row == [(result.value >> 4 * k) & 15 for k in range(16)], (i, row, result.value)
            count += 1
print(
    "121 paired JSON/XML birth charts,",
    count,
    "positions,",
    count * 16,
    "signs including Lagna verified",
)
