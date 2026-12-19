// Checked adapter cost. Warm inputs, output allocation excluded for selectInto.
import { createKhagola } from '../khagola.mjs'
import fs from 'node:fs'
const { vargas: v } = await createKhagola(fs.readFileSync('generated/varga.wasm'))
const now = process.hrtime.bigint
const output = new Uint8Array(16)
const runs = ['one', 'three', 'all', 'legacy']
let sum = 0
console.log('suite,api,trial,ns_per_body')
for (const suite of ['point', 'boundary', 'interval']) {
  const data = fs.readFileSync('build/' + suite + '.KH')
  const pairs = Array.from(
    { length: 8192 },
    (_, i) => new Uint8Array(data.buffer, data.byteOffset + 2 * i, 2)
  )
  function run(name) {
    const m = name === 'one' ? 32 : name === 'three' ? 37 : 65535
    let s = 0
    if (name === 'legacy') {
      for (const p of pairs) s += v.decode(p).signs[0] ?? 15
    } else
      for (const p of pairs) {
        v.selectInto(p, m, output)
        s += output[0]
      }
    sum += s
  }
  for (let i = 0; i < 10; i++) {
    for (let k = 0; k < 4; k++) {
      const op = runs[(i + k) % 4]
      const t = now()
      run(op)
      const dt = Number(now() - t)
      if (i >= 3) console.log([suite, op, i - 2, dt / 8192].join(','))
    }
  }
}
if (!sum) throw Error('no results')
