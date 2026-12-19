// Smoke-test the staged files under the same URL prefix as the public project.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const { readFile } = require('node:fs/promises')
const { extname } = require('node:path')
const startLinux = require('./linux-service.cjs')
let linux
const mime = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.json': 'application/json',
}
const server = createServer(async (req, res) => {
  const useLinux = req.url === '/khagola/linux-test'
  const path = req.url === '/khagola/' || useLinux ? '/khagola/index.html' : req.url
  if (path === '/favicon.ico') return res.writeHead(204).end()
  if (!/^\/khagola\/(?:icons\/)?[\w-]+\.[\w]+$/.test(path)) return res.writeHead(404).end()
  try {
    let data = await readFile('build' + path)
    // Simulate a configured release without ever posting to a public server.
    if (useLinux) data = data.toString().replace(/data-api="[^"]*"/, 'data-api="' + linux.url + '"')
    res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'text/plain' }).end(data)
  } catch {
    res.writeHead(404).end()
  }
})
async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    isMobile: width < 600,
    hasTouch: width < 600,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok()) errors.push(r.status() + ' ' + r.url())
  })
  page.on('requestfailed', (r) => errors.push(r.url()))
  page.setDefaultTimeout(15000)
  const origin = 'http://127.0.0.1:' + server.address().port
  await page.goto(origin + '/khagola/')
  await page.locator('#results').waitFor({ state: 'visible' })
  assert.equal(await page.locator('#areas details').count(), 10)
  assert.equal(await page.locator('#wheel path').count(), 36)
  for (const tab of ['homeBtn', 'labBtn']) {
    await page.locator('#' + tab).click()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    assert.equal(overflow, 0, tab + ' overflow at ' + width)
  }
  assert.match(await page.locator('#engineStatus').innerText(), /Calculated locally/)
  await page.locator('#edit').click()
  await page.locator('#city').fill('Bhubaneswar')
  await page.locator('#matches button').first().click()
  assert.match(await page.locator('#zone').innerText(), /Asia\/Kolkata/)
  await page.locator('#closeBtn').click()
  const posts = []
  page.on('request', (req) => {
    if (req.method() === 'POST') posts.push(req.url())
  })
  await page.goto(origin + '/khagola/linux-test')
  await page.locator('#results').waitFor({ state: 'visible' })
  assert.deepEqual(posts, [])
  await page.locator('#switchEngine').click()
  await page.waitForFunction(() =>
    document.querySelector('#engineStatus').textContent.includes('Calculated on Linux')
  )
  assert.deepEqual(posts, [linux.url + '/v1/calculate'])
  assert.equal(await page.locator('#areas details').count(), 10)
  assert.equal(await page.locator('#wheel path').count(), 36)
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    ),
    0
  )
  await page.locator('#switchEngine').click()
  await page.waitForFunction(() =>
    document.querySelector('#engineStatus').textContent.includes('Calculated locally')
  )
  assert.equal(posts.length, 1)
  // The standalone Linux executable serves the whole UI and calculates
  // both the initial sample and subsequent user edits on its own origin.
  posts.length = 0
  const resources = []
  page.on('request', (req) => resources.push(req.url()))
  await page.goto(linux.url + '/')
  await page.locator('#results').waitFor({ state: 'visible' })
  assert.equal(await page.locator('#switchEngine').isVisible(), false)
  assert.match(await page.locator('#engineNotice').innerText(), /Linux server active/)
  assert.equal(await page.locator('#areas details').count(), 10)
  assert.equal(await page.locator('#wheel path').count(), 36)
  assert.deepEqual(posts, [linux.url + '/v1/calculate'])
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    ),
    0
  )
  await page.locator('#labBtn').click()
  await page.locator('input[name="latitude"]').fill('19.5')
  const changed = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url() === linux.url + '/v1/calculate'
  )
  await page.locator('#f button').click()
  const result = await changed
  assert.equal(result.status(), 200)
  assert.equal(Number(result.request().postDataJSON().latitude), 19.5)
  await page.waitForFunction(() =>
    document.querySelector('#engineStatus').textContent.includes('Calculated on Linux')
  )
  assert.equal(await page.evaluate(() => typeof localEngine), 'undefined')
  assert.deepEqual(posts, [linux.url + '/v1/calculate', linux.url + '/v1/calculate'])
  assert(
    resources.every((url) => url.startsWith(linux.url + '/') && !/\.wasm|khagola\.mjs/.test(url))
  )
  console.log(width + 'px passed: embedded Linux UI, two native responses, no browser engine')
  assert.deepEqual(errors, [])
  console.log(width + 'px passed: chart, research, city search and asset loading')
  await page.close()
}
// Exercise the organization host without depending on the production site.
// The remote and bundled paths must both calculate on the user's device.
async function checkOrganization(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    isMobile: width < 600,
    hasTouch: width < 600,
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(12000)
  let offline = false
  const revision = (await readFile('build/khagola/revision.txt', 'utf8')).trim()
  const sha = revision === 'local' ? 'a'.repeat(40) : revision
  await page.route('https://jayakumarpommala.github.io/khagola/**', async (route) => {
    if (offline) return route.abort()
    const path = new URL(route.request().url()).pathname
    assert(['/khagola/revision.txt', '/khagola/vedic.js', '/khagola/cities.json'].includes(path))
    let body = await readFile('build' + path, 'utf8')
    if (revision === 'local') body = body.replace('local', sha)
    return route.fulfill({
      body,
      contentType: mime[extname(path)] || 'text/plain',
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  })
  for (const source of ['release', 'snapshot']) {
    offline = source === 'snapshot'
    await page.goto('http://127.0.0.1:' + server.address().port + '/khagola/organization.html')
    await page.locator('#results').waitFor({ state: 'visible' })
    assert.equal(await page.locator('html').getAttribute('data-source'), source)
    assert.equal(await page.locator('html').getAttribute('data-revision'), offline ? revision : sha)
    assert.equal(await page.locator('#wheel path').count(), 36)
    assert.equal(await page.locator('#areas details').count(), 10)
    assert.match(await page.locator('#engineStatus').innerText(), /Calculated locally/)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.locator('#edit').click()
    await page.locator('#city').fill('Bhubaneswar')
    await page.locator('#matches button').first().click()
    assert.match(await page.locator('#zone').innerText(), /Asia\/Kolkata/)
    assert.deepEqual(errors, [])
  }
  console.log(width + 'px passed: VedicAstronomy release and local snapshot')
  await page.close()
}

async function run() {
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(0, '127.0.0.1', resolve)
  )
  linux = await startLinux('http://127.0.0.1:' + server.address().port)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, headless: true })
  try {
    for (const width of [1440, 390, 320]) {
      await check(browser, width)
      await checkOrganization(browser, width)
    }
  } finally {
    await browser.close()
  }
}
run()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    server.close()
    if (linux) await linux.stop()
  })
