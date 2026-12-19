// Run after make generate. Decode ten positions into reusable, disjoint buffers.
import { readFile } from 'node:fs/promises'
import { createKhagola } from '../khagola.mjs'
import { readers } from '../clients/chart/chart.mjs'

const load = (path) => readFile(new URL(path, import.meta.url))
const engine = await createKhagola(await load('../generated/kala.wasm'))
const chart = engine.chartBytes(await load('birth.json'))
const [d9, trio, all] = readers(engine.api, engine.vargas)
const signs = new Uint8Array(160)
const status = new Uint8Array(10)

for (const reader of [d9, trio, all]) {
  reader.formula(chart, signs, status)
  const width = reader.cols.length
  console.log(
    'First position',
    reader.cols.map((i) => 'D' + engine.vargas.divisions[i])
  )
  console.log('Sun', signs.slice(0, width), 'status', status[0])
}
