// Presentation bridge only. The same native program handles CLI and browser requests.
async function localChart(payload) {
  const reply = await fetch('/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const chart = await reply.json()
  if (!reply.ok || chart.error) throw Error(chart.error || 'Calculation failed')
  return chart
}
