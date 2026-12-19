import fs from 'node:fs'
import assert from 'node:assert/strict'
import { readers } from '../../clients/chart/chart.mjs'
import { createKhagola } from '../../khagola.mjs'
const bytes = fs.readFileSync('../../generated/varga.wasm')
const { vargas: v } = await createKhagola(bytes)
const {
  instance: { exports: api },
} = await WebAssembly.instantiate(bytes)
const input = new Uint8Array(20),
  state = new Uint8Array(10),
  out = new Uint8Array(160)
const methods = readers(api, v, true)
const names = ['known', 'partial', 'unknown', 'not_computed', 'inhibited', 'error']
let good = 0,
  known = 0
for (let code = 0; code < 65536; code++) {
  input[0] = code
  input[1] = code >> 8
  let ref
  try {
    ref = v.decode(input.subarray(0, 2))
  } catch (e) {
    assert(e instanceof RangeError)
  }
  if (ref) {
    good++
    if (ref.status === 'known') known++
  }
  for (const m of methods)
    for (const f of [m.formula, m.lookup]) {
      if (!ref) {
        assert.throws(() => f(input, out, state), RangeError)
        continue
      }
      f(input, out, state)
      assert.equal(names[state[0]], ref.status)
      m.cols.forEach((col, j) => assert.equal(out[j], ref.signs[col] ?? 15))
    }
}
assert.equal(good, 18322)
assert.equal(known, 1800)
console.log({ known, good, invalid: 65536 - good })
for (const file of ['charts', 'intervals']) {
  const pairs = new Uint8Array(fs.readFileSync(file + '.bin'))
  let h = 2166136261
  const ref = fs.readFileSync('interval-signs.bin')
  for (let i = 0; i < pairs.length; i += 20) {
    methods[2].reference(pairs.subarray(i, i + 20), out, state)
    if (file === 'intervals')
      assert.deepEqual(out, new Uint8Array(ref.subarray(i * 8, i * 8 + 160)))
    for (const array of [out, state]) for (const x of array) h = Math.imul(h ^ x, 16777619) >>> 0
  }
  console.log(file, h)
}
