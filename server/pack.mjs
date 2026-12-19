// Link only the public renderer into the Linux executable. The data section is
// read-only and file-backed. Requests can never select a filesystem path.
import assert from 'node:assert/strict'
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}
const files = [
  'index.html',
  'local.js',
  'chart.js',
  'chart.css',
  'personal.js',
  'personal.css',
  'forecast.js',
  'predictions.js',
  'ayanamsa.js',
  'credits.txt',
  'cities.json',
]
assert(lstatSync('web/icons').isDirectory())
for (const icon of readdirSync('web/icons').sort()) {
  assert(/^[\w-]+\.svg$/.test(icon))
  files.push('icons/' + icon)
}

let offset = 0
const buffers = []
const entries = []
for (const file of files) {
  const path = 'web/' + file
  assert(lstatSync(path).isFile())
  let bytes = readFileSync(path)
  if (file === 'index.html') {
    const html = bytes
      .toString()
      .replace('data-api=""', 'data-engine="linux"')
      .replace('on your device and inspect', 'on this server and inspect')
      .replace('Preparing the example chart on this device', 'Preparing the example chart on Linux')
      .replace('Khagola WebAssembly · on this device.', 'Khagola · native Linux.')
      .replace(
        /Birth details are processed within this browser[^<]+/,
        'Birth details are sent to this server for calculation. Reload to restore the sample.'
      )
    assert(html.includes('data-engine="linux"') && !/WebAssembly|on (this|your) device/.test(html))
    bytes = Buffer.from(html)
  }
  if (file === 'local.js') {
    const js = bytes.toString()
    const cut = js.indexOf('// Browser engine begins here.')
    assert(cut > 0 && js.slice(0, cut).includes('function loadCities'))
    bytes = bytes.subarray(0, Buffer.byteLength(js.slice(0, cut)))
    assert(!/\.wasm|khagola\.mjs|import\(/.test(bytes.toString()))
  }
  entries.push(
    '    {"/' + file + '", "' + types[extname(file)] + '", ' + offset + ', ' + bytes.length + '},'
  )
  buffers.push(bytes)
  offset += bytes.length
}
writeFileSync('build/renderer.bin', Buffer.concat(buffers))
writeFileSync('build/renderer.inc', entries.join('\n') + '\n')
console.log(files.length, 'Linux UI assets embedded,', offset, 'bytes')
