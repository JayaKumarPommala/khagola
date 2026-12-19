import fs from 'node:fs'
import { createKhagola } from '../khagola.mjs'
const bin = process.argv[2] === '--binary'
const k = await createKhagola(
  fs.readFileSync(bin ? 'generated/kernel.wasm' : 'generated/kala.wasm')
)
const data = fs.readFileSync(0)
if (bin) {
  if (data.length % 256) throw new Error('truncated input')
  for (let i = 0; i < data.length; i += 256)
    process.stdout.write(k.binary(data.subarray(i, i + 256)))
} else if (process.argv[2] === '--lines') {
  for (let i = 0; i < data.length;) {
    let j = data.indexOf(10, i)
    if (j < 0) j = data.length - 1
    process.stdout.write(k.request(data.subarray(i, j + 1)))
    i = j + 1
  }
} else process.stdout.write(k.request(data))
