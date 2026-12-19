// Run with node examples/varga.mjs. Uses only the packaged local wasm and host.
import { readFile } from 'node:fs/promises'
import { createKhagola } from '../khagola.mjs'
const file = (name) => readFile(new URL(name, import.meta.url))
const { vargas } = await createKhagola(await file('../generated/varga.wasm'))
const order = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]
function show(name, pair) {
  const { status, signs } = vargas.decode(pair)
  console.log(
    name,
    [...pair],
    status,
    signs.map((v, i) => 'D' + order[i] + '=' + (v ?? '?')).join(' ')
  )
}
show('Exact 30 degrees', vargas.encode([30, 1]))
show('29.999 to 30 inclusive', vargas.encode([29999, 1000], [30, 1]))
show('Crossing zero', vargas.encode([359, 1], [1, 1]))
show('Whole circle', vargas.encode([0, 1], [360, 1]))
const app = await createKhagola(await file('../generated/kala.wasm'))
const chart = app.chartBytes(await file('birth.json'))
const names = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Rahu',
  'Ketu',
  'Lagna',
]
names.forEach((name, i) => show(name, chart.subarray(i * 2, i * 2 + 2)))
