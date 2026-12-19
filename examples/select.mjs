import { readFile } from 'node:fs/promises'
import { createKhagola } from '../khagola.mjs'
const { vargas: v } = await createKhagola(
  await readFile(new URL('../generated/varga.wasm', import.meta.url))
)
const point = v.encode([30, 1])
const interval = v.encode([29999, 1000], [30, 1])
const output = new Uint8Array(3)
console.log(v.select(point, v.maskFor(1, 3, 9)))
console.log(v.select(interval, v.maskFor(1, 2, 10, 24)))
console.log(v.selectInto(point, 0x25, output), output)
