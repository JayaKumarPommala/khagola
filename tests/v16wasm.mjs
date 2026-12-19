import { createKhagola } from '../khagola.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const load = (f) => fs.readFileSync(f)
const bytes = load('generated/varga.wasm')
const {
  instance: { exports: k },
} = await WebAssembly.instantiate(bytes)
assert.equal(WebAssembly.Module.imports(new WebAssembly.Module(bytes)).length, 0)
const rows = load('build/packets.bin'),
  valid = new Set([108, 109, 110, 111])
assert.equal(rows.length, 271800 * 18)
for (let i = 0; i < rows.length; i += 18) {
  const l = rows.readUInt32LE(i),
    r = rows.readUInt32LE(i + 4),
    w = rows.readUInt16LE(i + 8)
  const p = k.vxarc(BigInt(l), BigInt(r))
  assert.equal(Number(p), w)
  assert.equal(k.vxdecode(p), rows.readBigInt64LE(i + 10))
  valid.add(w)
}
for (let i = 0; i < 65536; i++) assert.equal(Boolean(k.vxvalid(BigInt(i))), valid.has(i))
const app = await createKhagola(load('generated/kala.wasm'))
const solo = await createKhagola(bytes)
for (const client of [solo.vargas, app.vargas]) {
  assert.equal(client.version, 'V16/1')
  assert.equal(client.decode(client.encode([30, 1])).signs[0], 1)
  assert.equal(client.decode(client.encode([359, 1], [1, 1])).status, 'partial')
  assert.equal(client.decode(client.encode([0, 1], [360, 1])).status, 'unknown')
  assert.throws(() => client.decode(Uint8Array.of(127, 0)))
}
const D = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]
for (const suffix of ['json', 'xml']) {
  const data = load('examples/birth.' + suffix)
  const pairs = app.chartBytes(data)
  assert.deepEqual(Buffer.from(pairs), execFileSync('build/kala', ['--vargas'], { input: data }))
  const out = JSON.parse(app.request(load('examples/birth.json')))
  for (const [i, row] of Object.values(out.vargas).entries()) {
    assert.deepEqual(
      app.vargas.decode(pairs.slice(2 * i, 2 * i + 2)).signs,
      D.map((d) => row[d])
    )
  }
  assert.equal(app.vargas.decode(pairs.slice(18)).status, 'known')
}
console.log(
  'WASM: 271800 records, 65536 code checks, 0 standalone imports. Birth JSON/XML to 20 bytes matched native and all nine JSON Varga rows.'
)
