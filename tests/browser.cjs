const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('node:url')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    headless: true,
  })
  try {
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', (e) => {
      console.error(e)
      errors.push(e.message)
    })
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    await page.goto(pathToFileURL('Khagola-Offline.html').href)
    await page.waitForFunction(() => document.querySelector('#wheel path') !== null, null, {
      timeout: 6000,
    })
    for (const policy of ['family', 'zodiac', 'triad', 'star', 'repeat', 'tutorial']) {
      const result = await page.evaluate(async (policy) => {
        document.getElementById('kcp').value = policy
        await run()
        return [
          document.querySelectorAll('#wheel path').length,
          data.personal_forecast.length,
          data.kalachakra.policy,
        ]
      }, policy)
      assert.deepEqual(result, [36, 10, policy])
    }
    assert.equal(
      await page.evaluate(async () =>
        (await localEngine)
          .request('<request><moon>30</moon></request>')
          .includes('<birth_pada>10</birth_pada>')
      ),
      true
    )
    await page.click('#edit')
    assert.equal(await page.evaluate(() => cities.length), 135233)
    assert.deepEqual(errors, [])
    console.log(
      'Offline Chromium',
      browser.version(),
      '6 policies, 36 sectors, 10 cards, 135233 cities, exact 30-degree XML check, zero network requests'
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
