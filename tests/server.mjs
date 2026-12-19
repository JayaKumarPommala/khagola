// Every successful response is compared byte-for-byte with the native CLI.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { request } from 'node:http'
import start from './linux-service.cjs'

const origin = 'https://jayakumarpommala.github.io'
const json = 'application/json'
const xml = 'application/xml'
const bin = 'application/octet-stream'
const calc = '/v1/calculate'
const vargas = '/v1/vargas'
const kernel = '/v1/kernel'
const service = await start(origin)
const sample = '{"moon":30}'

async function post(path, type, body, expected = 200, extra = {}) {
  const r = await fetch(service.url + path, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': type, ...extra },
    body,
    signal: AbortSignal.timeout(10000),
  })
  assert.equal(r.status, expected, path + ' status ' + r.status)
  assert.equal(r.headers.get('access-control-allow-origin'), expected === 403 ? null : origin)
  assert.equal(r.headers.get('cache-control'), 'no-store')
  if (expected === 200)
    assert.equal(r.headers.get('content-type'), path === calc ? type.split(';')[0] : bin)
  return Buffer.from(await r.arrayBuffer())
}

const cases = []
function add(path, type, body, flags = []) {
  const want = execFileSync('build/kala', flags, { input: body })
  cases.push(async () => assert.deepEqual(await post(path, type, body), want))
  return want
}
try {
  assert.equal(await (await fetch(service.url + '/healthz')).text(), 'ok\n')
  const home = await fetch(service.url + '/')
  assert.equal(home.status, 200)
  assert.match(home.headers.get('content-type'), /^text\/html/)
  const html = await home.text()
  assert.match(html, /data-engine="linux"/)
  assert.doesNotMatch(html, /WebAssembly|on this device/)
  const transport = await (await fetch(service.url + '/local.js')).text()
  assert.match(transport, /v1\/calculate/)
  assert.doesNotMatch(transport, /import\(|\.wasm|khagola\.mjs/)
  for (const path of ['/kala.wasm', '/khagola.mjs', '/server/main.c', '/.git/config']) {
    const response = await fetch(service.url + path)
    assert.equal(response.status, 404)
    await response.text()
  }
  const same = await fetch(service.url + calc, {
    method: 'POST',
    headers: { Origin: service.url, 'Content-Type': json },
    body: sample,
  })
  assert.equal(same.status, 200)
  assert.equal((await same.json()).birth_pada, 10)
  const preflight = await fetch(service.url + calc, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  })
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
  assert.match(preflight.headers.get('access-control-allow-headers'), /Content-Type/i)
  assert.equal((await fetch(service.url + calc)).status, 405)
  await post('/missing', json, sample, 404)
  await post(calc, json, sample, 403, { Origin: 'https://other.example' })
  await post(calc, 'text/plain', sample, 415)
  await post(calc, json, sample, 415, { 'Content-Encoding': 'gzip' })
  await post(calc, xml, sample, 400)
  await post(calc, json, sample + '\0', 400)
  await post(calc, json, sample.padEnd(65536), 413)
  await post(calc, json, '{"moon":30,"moon":31}', 422)
  await post(calc, xml, '<request><moon>30</request>', 422)
  await post(vargas, json, sample, 422)
  await post(kernel, bin, Buffer.alloc(255), 400)
  const boundary = await post(calc, json + '; charset=UTF-8', sample.padEnd(65535))
  assert.equal(JSON.parse(boundary).birth_pada, 10)
  // The restricted HTTP profile requires a known length, even for streams.
  await new Promise((resolve, reject) => {
    const req = request(
      service.url + calc,
      { method: 'POST', headers: { 'Content-Type': json, 'Transfer-Encoding': 'chunked' } },
      (r) => {
        r.resume()
        if (r.statusCode !== 411) reject(Error('missing upload limit'))
        else resolve()
      }
    )
    req.on('error', reject)
    req.end(sample)
  })
  for (const name of ['timing', 'chart', 'birth']) {
    for (const [ext, type] of [
      ['json', json],
      ['xml', xml],
    ])
      add(calc, type, readFileSync('examples/' + name + '.' + ext))
  }
  const a = add(vargas, json, readFileSync('examples/birth.json'), ['--vargas-v1'])
  const b = add(vargas, xml, readFileSync('examples/birth.xml'), ['--vargas-v1'])
  assert.equal(a.length, 20)
  assert.deepEqual(a, b)
  const numeric = Buffer.alloc(256)
  for (const [i, x] of [30, 1, 0, 1, 0, 0, 0, 0, 0, 4].entries())
    numeric.writeBigInt64LE(BigInt(x), 8 * i)
  const success = add(kernel, bin, numeric, ['--binary'])
  assert.equal(success.length, 1032)
  assert.equal(success.readBigInt64LE(), 0n)
  assert.equal(success.readBigInt64LE(8), 10n)
  assert.notEqual(add(kernel, bin, Buffer.alloc(256), ['--binary']).readBigInt64LE(), 0n)
  add(calc, json, sample)
  add(calc, json, '{"moon":"299999999/10000000"}')
  // Include large overlapping writes from distinct workers and smaller responses.
  for (let round = 0; round < 20; ++round) await Promise.all(cases.map((test) => test()))
  console.log(
    cases.length * 20,
    'native HTTP vs CLI comparisons passed, plus framing, limits, CORS and error recovery'
  )
} finally {
  const log = await service.stop()
  assert.doesNotMatch(log, /moon|1996|latitude|longitude/i)
  console.log(log.trim())
}
