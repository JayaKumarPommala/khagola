// Local calculations remain the default. Only a button click can opt into
// the fixed API origin in a configured Pages build. No URL parameters.
async function remoteChart(origin, payload) {
  let response
  try {
    response = await fetch(origin + '/v1/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(90000),
    })
  } catch {
    throw Error('Linux server unavailable. Choose this device to calculate locally.')
  }
  if (response.status === 422) throw Error('The engine could not process these inputs.')
  if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/json')
    throw Error('Linux server unavailable. Choose this device to calculate locally.')
  return response.json()
}

const localEngine = import('../khagola.mjs').then(async ({ createKhagola }) =>
  createKhagola(await (await fetch('../generated/kala.wasm')).arrayBuffer())
)
const iconPath = (name) => 'icons/' + name + '.svg'
async function loadCities() {
  return (await fetch('cities.json')).json()
}
async function localChart(payload) {
  const result = JSON.parse((await localEngine).request(JSON.stringify(payload)))
  if (result.error) throw Error(result.error)
  return result
}
