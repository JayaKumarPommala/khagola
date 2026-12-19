import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { createKhagola } from '../khagola.mjs'
for (const file of ['generated/varga.wasm', 'generated/kala.wasm']) {
  const { vargas: v } = await createKhagola(read(file))
  const tmp = new Uint8Array(18)
  let n = 0
  for (let p = 0; p < 65536; p++) {
    const pair = Uint8Array.of(p, p >> 8)
    let ref
    try {
      ref = v.decode(pair)
    } catch {
      assert.throws(() => v.selectInto(pair, 37, tmp))
      continue
    }
    for (let k = 0; k < 16; k++) {
      assert.equal(v.selectInto(pair, 1 << k, tmp, 1), ref.status)
      assert.equal(tmp[1], ref.signs[k] ?? 15)
    }
    for (const m of [37, 0x9515, 0xffff, 1 + (p % 65535)]) {
      tmp.fill(99)
      const status = v.selectInto(pair, m, tmp, 1)
      assert.equal(status, ref.status)
      let i = 1
      for (let j = 0; j < 16; j++) if ((m >> j) & 1) assert.equal(tmp[i++], ref.signs[j] ?? 15)
      assert.equal(tmp[0], 99)
      assert.equal(tmp[i], 99)
    }
    n++
  }
  assert.equal(n, 18322)
  assert.equal(v.maskFor(1, 3, 9), 37)
  for (const x of [0, -1, 65536, 1.5]) assert.throws(() => v.select(Uint8Array.of(0, 0), x))
  assert.throws(() => v.maskFor(81))
  assert.throws(() => v.selectInto(Uint8Array.of(0, 0), 37, new Uint8Array(2)))
  console.log(
    file,
    n,
    'canonical packets, every single and 4 masks per packet, malformed inputs rejected'
  )
}
