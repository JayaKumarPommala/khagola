// Generate one revision-bound module for the VedicAstronomy Pages site.
// Loading the module has no side effects. Only mount() starts the application,
// so a slow release cannot overwrite the local copy after a timeout.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function organization(dir, revision) {
  const read = (file, format = 'utf8') => readFileSync(join(dir, file), format)
  const icons = Object.fromEntries(
    readdirSync(join(dir, 'icons')).map((file) => [
      file.slice(0, -4),
      'data:image/svg+xml;base64,' + read('icons/' + file, 'base64'),
    ])
  )
  const html = read('index.html')
  const styles = [...html.matchAll(/<link rel="stylesheet" href="([\w.-]+)"\s*\/>/g)]
    .map(([, file]) => read(file))
    .join('\n')
  const scripts = []
  const body = html
    .match(/<body>([\s\S]*?)<\/body>/)[1]
    .replace(/<script src="([\w.-]+)"><\/script>/g, (_, file) => {
      scripts.push(file)
      return ''
    })
    .replace(/icons\/([\w-]+)\.svg/g, (_, name) => {
      assert(icons[name])
      return icons[name]
    })
  assert(styles && !body.includes('<script') && scripts[0] === 'local.js')
  // Preserve the original loader and transport, substituting only asset paths.
  const local = read(scripts.shift())
    .replace("'icons/' + name + '.svg'", 'iconURLs[name]')
    .replace(
      "fetch('cities.json')",
      "fetch(new URL('./cities.json', import.meta.url)).catch(() => fetch('./cities.json'))"
    )
    .replace(
      /const localEngine = import\([\s\S]*?(?=async function localChart)/,
      'const localEngine = createKhagola(Uint8Array.from(atob("' +
        read('kala.wasm', 'base64') +
        '"), c => c.charCodeAt(0)))\n'
    )
  assert(local.includes('iconURLs[name]') && local.includes('const localEngine = createKhagola'))
  const module = [
    'export const revision = ' + JSON.stringify(revision),
    read('khagola.mjs'),
    'export function mount() {',
    'document.documentElement.dataset.revision = revision',
    'const css = document.createElement("style")',
    'css.textContent = ' + JSON.stringify(styles),
    'document.head.append(css)',
    'document.body.innerHTML = ' + JSON.stringify(body),
    'const iconURLs = ' + JSON.stringify(icons),
    local,
    ...scripts.map((file) => read(file)),
    '}',
  ].join('\n;\n')
  writeFileSync(join(dir, 'vedic.js'), module)
  writeFileSync(join(dir, 'organization.html'), readFileSync('tools/organization.html'))
}
