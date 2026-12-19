import hashlib, subprocess, sys, os
from pathlib import Path


def run(program, flag, source):
    cmd = [program] if not program.endswith(".mjs") else ["node", program]
    with open("build/" + source, "rb") as f:
        return subprocess.check_output(cmd + [flag], stdin=f)


def check(program, source):
    binary = source.endswith(".bin")
    if program == "oracle" and binary:
        with open("build/" + source, "rb") as f:
            buf = subprocess.check_output([os.environ["KH_ORIGINAL_KERNEL"]], stdin=f)
    else:
        buf = run(
            os.environ["KH_ORIGINAL_WIRE"] if program == "oracle" else program,
            "--binary" if binary else "--lines",
            source,
        )
    if binary:
        assert len(buf) == (os.stat("build/" + source).st_size // 256) * 1032
        buf = bytearray(buf)
        for i in range(0, len(buf), 1032):
            if any(buf[i : i + 8]):
                buf[i + 8 : i + 1032] = bytes(1024)
    return hashlib.sha256(buf).hexdigest()


for f in ("boundary.bin", "stress.bin", "wire.txt", "extra.txt"):
    h = check(sys.argv[1], f)
    print(f, h, flush=True)
    if sys.argv[1] != "oracle":
        assert (
            h
            == dict(line.split() for line in Path("tests/oracle.sha256").read_text().splitlines())[
                f
            ]
        )
