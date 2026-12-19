// Start a real loopback worker pool for the HTTP suite and the Chrome test.
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { createServer } = require('node:net')

module.exports = async function start(origin, workers = 2) {
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const port = probe.address().port
  await new Promise((resolve) => probe.close(resolve))
  const child = spawn(process.env.KH_TEST_BIN || 'build/khagola-server', [], {
    env: {
      ...process.env,
      PORT: String(port),
      KH_ORIGIN: origin,
      KH_BIND: '127.0.0.1',
      KH_WORKERS: String(workers),
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let log = ''
  const exit = once(child, 'close')
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill()
      reject(Error('Startup timeout'))
    }, 10000)
    exit.then(() => {
      clearTimeout(timeout)
      reject(Error(log))
    }, reject)
    child.stderr.on('data', (chunk) => {
      log += chunk
      if (log.includes('Khagola listening')) {
        clearTimeout(timeout)
        resolve()
      }
    })
  })
  return {
    url: 'http://127.0.0.1:' + port,
    async stop() {
      child.kill('SIGTERM')
      const [code] = await exit
      if (code !== 0 || !log.includes('Khagola stopped')) throw Error(log)
      return log
    },
  }
}
