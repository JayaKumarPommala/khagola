import { measure, csv } from './run.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'
const env =
  'Node ' +
  process.version +
  ' V8 ' +
  process.versions.v8 +
  ' ' +
  process.platform +
  ' ' +
  process.arch +
  ' ' +
  os.cpus()[0].model
const result = await measure(
  ...['../../generated/varga.wasm', 'charts.bin', 'intervals.bin'].map(
    (p) => new Uint8Array(readFileSync(p))
  )
)
console.log(env, result.sink)
console.table(result.summary.map(([a, b, c, x, y]) => [a, b, c, x.toFixed(3), y.toFixed(3)]))
writeFileSync('../../build/Node-Results.csv', csv(result, env))
