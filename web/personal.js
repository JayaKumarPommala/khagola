const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
$('lotus').innerHTML =
  repeat(
    12,
    (i) =>
      '<path transform="rotate(' +
      i * 30 +
      ')" d="M0 -20Q-11 -9 0 0Q11 -9 0 -20Z" stroke="#5f4899" fill="none" stroke-width="1.25"/>'
  ) + '<circle r="4" fill="#c79141"/>'
function dial(y) {
  const gold = '#f7d598'
  $('dial').innerHTML =
    '<g fill="none" stroke="' +
    gold +
    '">' +
    [77, 82, 121, 149, 153, 166]
      .map((r) => '<circle opacity=".58" r="' + r + '" stroke-width=".7"/>')
      .join('') +
    repeat(
      144,
      (i) =>
        '<path transform="rotate(' +
        i * 2.5 +
        ')" opacity=".7" d="M0 -154v' +
        (i % 6 ? 3 : 9) +
        '" stroke-width=".7"/>'
    ) +
    repeat(
      12,
      (i) =>
        '<g transform="rotate(' +
        i * 30 +
        ')"><path opacity=".58" stroke-width=".8" d="M0 -123Q-49 -91 0 -82Q49 -91 0 -123ZM0 -123Q-29 -97 0 -83Q29 -97 0 -123ZM0 -121V-83M0 -107L5 -101L0 -95L-5 -101Z"/><path transform="rotate(15)" d="M0 -148V-121L-8 -103L0 -86L8 -103L0 -121" opacity=".45"/><circle r="2" cy="-166" fill="' +
        gold +
        '"/>' +
        (i === y - 1 ? '<circle r="13" cy="-135" fill="' + gold + '"/>' : '') +
        '<text transform="translate(0 -135) rotate(' +
        -i * 30 +
        ')" text-anchor="middle" y="5" font-size="15" stroke="none" fill="' +
        (i === y - 1 ? '#251f40' : '#ffe8bd') +
        '">' +
        (i + 1) +
        '</text></g>'
    ) +
    '</g><g fill="' +
    gold +
    '" text-anchor="middle"><text y="-37" font-size="10" letter-spacing="3">YEAR</text><text y="21" font-size="66" font-family="Georgia">' +
    y +
    '</text><text y="46" font-size="12" letter-spacing="2">OF 12</text></g>'
}
let sample = true,
  place = 'Bhubaneswar, India',
  range = 1,
  cities,
  chosen
const dateText = (iso) =>
  new Date(iso.slice(0, 10) + 'T12:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const shift = () => f.birth.value.slice(-6)
function now() {
  const z = shift()
  return (
    new Date(Date.now() + (z[0] === '-' ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(-2)) * 60000)
      .toISOString()
      .slice(0, 19) + z
  )
}
function goToday() {
  f.selected.value = now()
  run()
}
function busy() {
  $('message').textContent = onServer
    ? 'Calculating on Linux. A sleeping server may take a minute to start…'
    : 'Calculating on this device…'
  $('results').hidden = true
}
function showError(msg) {
  $('message').textContent = onServer
    ? msg
    : msg + ' Check the birth details, date or Research settings.'
  $('results').hidden = true
}
function renderPersonal(date) {
  const y = ((data.life_year - 1) % 12) + 1,
    k = data.kalachakra,
    t = topics[y - 1]
  $('day').value = date.slice(0, 10)
  $('day').min = f.birth.value.slice(0, 10)
  $('profile').innerHTML = sample ? '<b>Sample chart</b>' : ''
  $('profile').append(dateText(f.birth.value) + ' · ' + f.birth.value.slice(11, 16) + ' · ' + place)
  $('phase').textContent = '✧  Year ' + y + ' of 12  ·  Cycle ' + data.cycle
  dial(y)
  $('periods').innerHTML = ['major', 'minor']
    .map(
      (m, i) =>
        '<div><span>' +
        (i ? 'Short period' : 'Long period') +
        '</span><strong>' +
        k[m][0] +
        '</strong><small>Until ' +
        dateText(k.projected_dates[m][1]) +
        '</small></div>'
    )
    .join('')
  forecast(date)
  $('anchors').innerHTML = data.chakra_bitmap.natal.anchors
    .map(
      (s, i) =>
        '<div><img alt="" src="' +
        iconPath(['sunrise', 'moon', 'sun'][i]) +
        '"><b>' +
        ['Rising sign', 'Moon', 'Sun'][i] +
        ' · ' +
        signs[s] +
        '</b><small>' +
        [
          'The sign rising at birth sets the starting point for your annual cycle.',
          'Your Moon’s position at birth sets the starting point for the long and short periods.',
          'Your Sun sign starts the outer circle, a second way to look at the year alongside the Moon.',
        ][i] +
        '</small></div>'
    )
    .join('')
  $('convention').textContent =
    $('frameValue').textContent +
    ' Period rule · “' +
    $('kcp').selectedOptions[0].textContent +
    '” rule. Adjust these in Research. The period rule can change dates. The reference offset can change the rising sign and house readings.'
  timeline()
  $('message').textContent = ''
  $('results').hidden = false
}
function timeline() {
  if (!data) return
  Array.from($('ranges').children).forEach((b, i) => b.setAttribute('aria-pressed', i === range))
  const a = num(data.kalachakra.elapsed_years),
    b = f.birth.value.slice(0, 10),
    today = $('day').value,
    events = [],
    life = range === 3
  const ann = (d, n) =>
    new Date(Date.UTC(+d.slice(0, 4) + n, +d.slice(5, 7) - 1, +d.slice(8)))
      .toISOString()
      .slice(0, 10)
  const end = [
    new Date(Date.parse(today) + 30 * 864e5).toISOString().slice(0, 10),
    ann(today, 1),
    ann(today, 12),
    ann(b, 120),
  ][range]
  if (!life)
    events.push([
      today,
      'Year ' + (((data.life_year - 1) % 12) + 1) + ' · ' + $('headline').textContent,
      'Long period in ' +
        data.kalachakra.major[0] +
        ' · Short period in ' +
        data.kalachakra.minor[0],
    ])
  for (let n = data.life_year; !life && n < 120 && ann(b, n) <= end; n++)
    events.push([ann(b, n), 'Year ' + ((n % 12) + 1) + ' begins', topics[n % 12][0]])
  let last = ''
  for (const [major, minor, start, finish, from, to, age] of data.timeline) {
    if (life) {
      if (last !== start)
        events.push([
          age === 0 ? b : start,
          major + ' · Long period',
          'Until ' + dateText(finish) + (age === 0 ? ' · Active at birth' : ''),
        ])
      last = start
    } else if (age > a && from <= end && from < ann(b, 120))
      events.push([
        from,
        (start === from ? major + ' long period begins · ' : '') + minor + ' short period',
        'Until ' + dateText(to),
      ])
  }
  events.sort((x, y) => x[0].localeCompare(y[0]))
  $('events').innerHTML =
    events
      .map(
        ([d, title, s]) =>
          '<div><span>' + dateText(d) + '</span><b>' + title + '</b><small>' + s + '</small></div>'
      )
      .join('') +
    (life
      ? '<small>Long periods starting within the first 120 years. This is not a lifespan estimate.</small>'
      : events.length === 1
        ? '<small>No annual or period changes through ' + dateText(end) + '.</small>'
        : '')
  $('events').scrollTop = 0
}
Array.from($('ranges').children).forEach(
  (b, i) =>
    (b.onclick = () => {
      range = i
      timeline()
    })
)
function modeView(lab) {
  $('personal').hidden = lab
  $('research').hidden = !lab
  $('labBtn').setAttribute('aria-pressed', lab)
  $('homeBtn').setAttribute('aria-pressed', !lab)
  window.scrollTo(0, 0)
}
$('homeBtn').onclick = () => modeView(false)
$('labBtn').onclick = () => modeView(true)
$('today').onclick = goToday
$('day').onchange = () => {
  let d = $('day').value
  if (d) {
    f.selected.value =
      d === now().slice(0, 10)
        ? now()
        : d === f.birth.value.slice(0, 10)
          ? f.birth.value
          : d + 'T12:00:00' + shift()
    run()
  }
}
const countries = new Intl.DisplayNames('en', { type: 'region' })
const clean = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const aliases = {
  bangalore: 'bengaluru',
  bhubaneswar: 'bhubaneshwar',
  bombay: 'mumbai',
  madras: 'chennai',
  calcutta: 'kolkata',
}
function search() {
  let q = clean($('city').value.trim())
  $('matches').replaceChildren()
  if (!cities || q.length < 2) return
  let count = 0
  for (const c of cities) {
    const n = clean(c[0])
    if (!n.startsWith(q) && n !== aliases[q] && aliases[n] !== q) continue
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.textContent =
      c[0] + ', ' + countries.of(c[1]) + ' · ' + c[2].toFixed(2) + ', ' + c[3].toFixed(2)
    btn.onclick = () => {
      chosen = c
      $('city').value = c[0] + ', ' + countries.of(c[1])
      $('matches').replaceChildren()
      $('lat').value = c[2]
      $('lon').value = c[3]
      $('custom').open = false
      updateZone()
    }
    $('matches').append(btn)
    if (++count === 12) break
  }
  if (!count) $('matches').textContent = 'Try another spelling or enter the location below.'
}
function offsetAt(zone) {
  if (!$('dob').value || !$('tob').value) return ''
  const wall = Date.parse($('dob').value + 'T' + $('tob').value + 'Z')
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'longOffset' })
  let off = '+00:00',
    instant = wall
  for (let i = 0; i < 4; i++) {
    off =
      fmt
        .formatToParts(instant)
        .find((p) => p.type === 'timeZoneName')
        .value.slice(3) || '+00:00'
    const next = Date.parse($('dob').value + 'T' + $('tob').value + off)
    if (next === instant) return off
    instant = next
  }
  return ''
}
function updateZone() {
  if (!chosen) return
  let z = ''
  try {
    z = offsetAt(chosen[4])
  } catch {}
  $('utc').value = z
  $('zone').textContent =
    chosen[4] +
    ' · ' +
    (z
      ? 'Estimated UTC' + z + ' at birth. Check if clocks changed that day.'
      : 'Check the local time and offset.')
}
$('dob').onchange = $('tob').onchange = updateZone
$('city').oninput = () => {
  chosen = null
  $('zone').textContent = ''
  $('lat').value = $('lon').value = $('utc').value = ''
  search()
}
$('edit').onclick = async () => {
  $('modal').showModal()
  if (!cities)
    try {
      cities = await loadCities()
      if (!chosen) search()
    } catch {
      $('warning').textContent = 'City list unavailable. Use manual coordinates.'
    }
}
$('closeBtn').onclick = () => $('modal').close()
$('entry').onsubmit = (e) => {
  e.preventDefault()
  const z = $('utc').value.trim(),
    b = $('dob').value + 'T' + $('tob').value + ($('tob').value.length === 5 ? ':00' : '') + z
  if (
    !$('lat').value ||
    !$('lon').value ||
    !/^[-+](0\d|1[0-4]):[0-5]\d$/.test(z) ||
    !Number.isFinite(Date.parse(b))
  )
    return ($('warning').textContent =
      'Choose a city from the list or supply coordinates and a UTC offset.')
  if (Date.parse(b) > Date.now() || Date.now() - Date.parse(b) > 120 * 365.2425 * 864e5)
    return ($('warning').textContent = 'Enter a birth date within the last 120 years.')
  f.birth.value = b
  f.latitude.value = $('lat').value
  f.longitude.value = $('lon').value
  place = $('city').value
  sample = false
  $('warning').textContent = ''
  $('modal').close()
  $('kcb').value = 'angular'
  $('kctime').hidden = true
  f.sunrise.value = f.sunset.value = f.partner_moon.value = ''
  modeView(false)
  goToday()
}
for (const key of ['birth', 'latitude', 'longitude'])
  f.elements[key].oninput = () => {
    sample = false
    place = 'Custom location'
  }

function setFrame() {
  const auto = $('frameChoice').value === 'lahiri'
  f.offset.disabled = auto
  $('manualFrame').style.display = auto ? 'none' : 'grid'
}
$('frameChoice').onchange = () => {
  setFrame()
  run()
}
setFrame()
goToday()
