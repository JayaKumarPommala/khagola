const fs = require('fs')
const src = ['../../khagola.mjs', '../../clients/chart/chart.mjs', 'run.mjs']
  .map((f) =>
    fs
      .readFileSync(f, 'utf8')
      .replace(/^import .*$/gm, '')
      .replace(/^export /gm, '')
  )
  .join('\n')
const bin = ['../../generated/varga.wasm', 'charts.bin', 'intervals.bin']
  .map((f) => JSON.stringify(fs.readFileSync(f).toString('base64')))
  .join(',')
fs.writeFileSync(
  'Khagola-Browser-Benchmark.html',
  fs
    .readFileSync('template.html', 'utf8')
    .replace('/*LIB*/', () => src)
    .replace('/*INPUT*/', bin)
)
