// Verify the single-file app with DOM stubs, real embedded WebAssembly and no networking.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict')
function element() {
  return {
    value: '',
    textContent: '',
    hidden: false,
    children: [],
    style: {},
    selectedOptions: [{ textContent: 'Family' }],
    setAttribute() {},
    append(...els) {
      this.children.push(...els)
    },
    replaceChildren() {
      this.children = []
    },
    showModal() {},
    close() {},
  }
}
const els = {},
  get = (id) => (els[id] ??= element())
const form = get('f'),
  keys = [
    'birth',
    'selected',
    'latitude',
    'longitude',
    'offset',
    'variant',
    'partner_moon',
    'matching_role',
    'sunrise',
    'sunset',
    'kala_policy',
  ]
const sample = JSON.parse(fs.readFileSync('examples/birth.json'))
for (const k of keys) {
  form[k] = element()
  form[k].value = String(sample[k] ?? '')
}
form.elements = form
form.variant.value = '535'
form.matching_role.value = 'bride'
els.kcp = form.kala_policy
get('kcb').value = 'angular'
get('frameChoice').value = 'lahiri'
get('mode').value = 'sign'
const context = vm.createContext({
  console,
  Intl,
  Date,
  URL,
  Blob,
  window: { scrollTo() {} },
  document: { getElementById: get, createElement: element },
  Uint8Array,
  TextEncoder,
  TextDecoder,
  atob,
  FormData: class {
    *[Symbol.iterator]() {
      for (const k of keys) if (!form[k].disabled) yield [k, form[k].value]
    }
  },
})
async function main() {
  const html = fs.readFileSync('Khagola-Offline.html', 'utf8')
  assert(!html.includes('fetch('))
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  assert.equal(scripts.length, 6)
  for (const [, code] of scripts) vm.runInContext(code.replace(/goToday\(\);?\s*$/, ''), context)
  await get('edit').onclick()
  assert.equal(vm.runInContext('cities.length', context), 135233)
  for (const policy of ['family', 'zodiac', 'triad', 'star', 'repeat', 'tutorial']) {
    get('kcp').value = policy
    await vm.runInContext('run()', context)
    assert.equal(get('err').textContent, '')
    assert.equal((get('wheel').innerHTML.match(/<path/g) || []).length, 36)
    assert.ok(get('areas').innerHTML.includes('Career'))
    assert.ok(get('kcdate').textContent.includes('Pāda'))
    assert.equal(vm.runInContext('data.personal_forecast.length', context), 10)
    assert.equal(vm.runInContext('data.kalachakra.policy', context), policy)
  }
  const engine = await vm.runInContext('localEngine', context)
  assert(
    engine.request('<request><moon>30</moon></request>').includes('<birth_pada>10</birth_pada>')
  )
  assert(engine.request('{"moon":1,"moon":2}').includes('error'))
  assert.equal(JSON.parse(engine.request('{"moon":30}')).birth_pada, 10)
  console.log(
    'Offline bundle passed with DOM stubs, 6 policies, 36 sectors, 10 cards, 135233 cities, JSON/XML, rejection and recovery'
  )
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
