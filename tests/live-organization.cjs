// Check the deployed origin, without request interception or test fixtures.
// An older release or the bundled backup must not count as a successful update.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { setTimeout: delay } = require('node:timers/promises')

async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    isMobile: width < 600,
    hasTouch: width < 600,
  })
  const site = 'https://vedicastronomy.github.io/'
  page.setDefaultTimeout(15000)
  try {
    const response = await page.goto(site, { waitUntil: 'domcontentloaded' })
    assert.equal(response.status(), 200)
    await page.locator('#results').waitFor({ state: 'visible' })
    assert.equal(page.url(), site)
    const root = page.locator('html')
    assert.equal(await root.getAttribute('data-source'), 'release')
    assert.equal(await root.getAttribute('data-revision'), process.env.GITHUB_SHA)
    assert.match(await page.locator('#engineStatus').innerText(), /Calculated locally/)
    assert.equal(await page.locator('#wheel path').count(), 36)
    assert.equal(await page.locator('#areas details').count(), 10)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(site, width, process.env.GITHUB_SHA, 'passed')
  } finally {
    await page.close()
  }
}

async function run() {
  assert.match(process.env.GITHUB_SHA, /^[a-f0-9]{40}$/)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, headless: true })
  try {
    for (const width of [1440, 390, 320]) {
      // Allow time for Pages to propagate the project release between edges.
      for (let attempt = 1; ; attempt++) {
        try {
          await check(browser, width)
          break
        } catch (error) {
          if (attempt >= 4) throw error
          console.warn(error.message)
          await delay(10000)
        }
      }
    }
  } finally {
    await browser.close()
  }
}
run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
