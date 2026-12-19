// Publish only the static application. The offline bundle uses a different loader.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { createKhagola } from '../khagola.mjs'
import { organization } from './organization.mjs'

const revision = process.argv[2] ?? 'local'
assert(/^(local|[a-f0-9]{40})$/.test(revision), 'Expected a commit SHA')
const dir = 'build/khagola'
rmSync(dir, { recursive: true, force: true })
mkdirSync(join(dir, 'icons'), { recursive: true })

// Reject links, dotfiles and unexpected code or data in the public directory.
function stage(subdir, pattern) {
  for (const entry of readdirSync(join('web', subdir), { withFileTypes: true })) {
    if (subdir === '' && entry.name === 'icons' && entry.isDirectory()) continue
    assert(entry.isFile() && pattern.test(entry.name), 'Review web asset ' + entry.name)
    cpSync(join('web', subdir, entry.name), join(dir, subdir, entry.name))
  }
}
stage('', /^(?:[\w-]+\.(?:js|css)|index\.html|cities\.json|credits\.txt)$/)
stage('icons', /^[\w-]+\.svg$/)
cpSync('khagola.mjs', join(dir, 'khagola.mjs'))
cpSync('generated/kala.wasm', join(dir, 'kala.wasm'))
// A trusted operator configures a single HTTPS origin at build time.
// Reject paths, credentials, redirects via parameters and non-HTTPS URLs.
const origin = process.env.KH_API_ORIGIN || ''
if (origin) {
  const url = new URL(origin)
  assert(
    url.protocol === 'https:' &&
      url.origin === origin &&
      /^https:\/\/[a-z0-9.-]+(:[0-9]+)?$/.test(origin),
    'Expected an HTTPS API origin'
  )
  const index = join(dir, 'index.html')
  const html = readFileSync(index, 'utf8')
  assert(html.includes('data-api=""'))
  writeFileSync(index, html.replace('data-api=""', 'data-api="' + origin + '"'))
}
const loader = join(dir, 'local.js')
const source = readFileSync(loader, 'utf8')
const hosted = source
  .replace('../khagola.mjs', './khagola.mjs')
  .replace('../generated/kala.wasm', './kala.wasm')
assert(
  hosted.includes('./khagola.mjs') && hosted.includes('./kala.wasm') && !hosted.includes('../')
)
writeFileSync(loader, hosted)
writeFileSync(join(dir, '.nojekyll'), '')
writeFileSync(join(dir, 'revision.txt'), revision + '\n')

organization(dir, revision)

// Check the actual module copied to Pages with both wire formats.
const app = await createKhagola(readFileSync(join(dir, 'kala.wasm')))
const json = app.chartBytes(readFileSync('examples/birth.json'))
const xml = app.chartBytes(readFileSync('examples/birth.xml'))
assert.equal(json.length, 20)
assert.deepEqual(json, xml)
assert.equal(JSON.parse(app.request('{"moon":30}')).birth_pada, 10)
console.log('Validated Pages bundle for', revision)
