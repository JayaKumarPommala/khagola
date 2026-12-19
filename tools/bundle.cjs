// Bundle all local assets. Remote textual references remain ordinary links.
const fs = require('node:fs')
const read = (path) => fs.readFileSync(path, 'utf8')
const base64 = (path) => fs.readFileSync(path).toString('base64')
const icons = Object.fromEntries(
  fs
    .readdirSync('web/icons')
    .map((file) => [file.slice(0, -4), 'data:image/svg+xml;base64,' + base64('web/icons/' + file)])
)

// Keep the hosted page and offline page on the same client implementation.
// Only the module loader, city loader, and icon URL resolver change.
function inline(file) {
  let source = read('web/' + file)
  if (file === 'local.js') {
    const adapter = read('khagola.mjs').replace(/^export /gm, '')
    const start = source.indexOf('async function localChart')
    if (start < 0) throw Error('missing local chart entry')
    const cities = read('web/cities.json').replaceAll('<', '\\u003c')
    source = [
      adapter,
      'const iconURLs = ' + JSON.stringify(icons),
      'const iconPath = name => iconURLs[name]',
      'async function loadCities(){return ' + cities + '}',
      'const localEngine = createKhagola(Uint8Array.from(atob("' +
        base64('generated/kala.wasm') +
        '"), c => c.charCodeAt(0)))',
      source.slice(start),
    ].join('\n')
  }
  return '<script>' + source.replace(/<\/script/gi, '<\\/script') + '</script>'
}
const html = read('web/index.html')
  .replace(
    /<link\s+rel="?stylesheet"?\s+href="([\w.-]+)"\s*\/?>/g,
    (_, file) => '<style>' + read('web/' + file) + '</style>'
  )
  .replace(/icons\/([\w-]+)\.svg/g, (_, name) => icons[name])
  .replace(
    'href="credits.txt"',
    'download="credits.txt" href="data:text/plain;base64,' + base64('web/credits.txt') + '"'
  )
  .replace(/<script src="([\w.-]+)"><\/script>/g, (_, file) => inline(file))
if (/icons\/|fetch\(|<script src=|<link\s+rel="stylesheet"/.test(html))
  throw Error('unresolved local asset')
fs.writeFileSync('Khagola-Offline.html', html)
