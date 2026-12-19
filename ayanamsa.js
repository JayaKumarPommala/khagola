// The engine resolves the reference offset from the birth instant.
function injectedInputs(form) {
  const input = Object.fromEntries(new FormData(form))
  if ($('frameChoice').value === 'lahiri') delete input.offset
  else if (!String(input.offset ?? '').trim()) throw Error('Supply a numeric reference offset.')
  return input
}
function displayFrame(v) {
  const value = v.frame_audit
  $('frameValue').textContent =
    (value.method === 'manual' ? 'Manual' : 'Approximate mean Lahiri') +
    ' · ' +
    Number(value.offset_degrees).toFixed(7) +
    '° at birth. Used for Lagna only. Planetary longitudes already use the model’s sidereal frame.'
}
