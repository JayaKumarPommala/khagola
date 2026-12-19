const $ = (id) => document.getElementById(id),
  f = $('f')
let data
let previewYear
const themes = [
  'Identity and self',
  'Wealth and family',
  'Skills and initiative',
  'Home and property',
  'Education and children',
  'Service and obligations',
  'Partnership',
  'Transformation and research',
  'Learning and dharma',
  'Career and standing',
  'Gains and networks',
  'Expenditure and reflection',
]
const signs =
  'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(
    ' '
  )
function num(v) {
  let x = String(v).split('/')
  return Number(x[0]) / (x.length === 2 ? Number(x[1]) : 1)
}
function pt(r, a) {
  return [300 + r * Math.cos((a * Math.PI) / 180), 300 + r * Math.sin((a * Math.PI) / 180)]
}
function draw() {
  if (!data) return
  let s = ''
  const R = [45, 125, 205, 285],
    h = ((previewYear - 1) % 12) + 1,
    activeSign = (data.chakra_bitmap.natal.anchors[0] + h - 1) % 12,
    read = []
  const bm = data.chakra_bitmap
  const decode = (mask) => bm.natal.graha_order.filter((p, i) => mask & (1 << i))
  $('preview_status').textContent =
    'Natal annual preview: year ' +
    previewYear +
    '. Transit, Dasha and other date-based module results remain at ' +
    data.chakra_concepts.selected_utc +
    '. Use recalculate to update them.'
  for (let j = 0; j < 3; j++) {
    let ring = data.rings[j]
    for (let i = 0; i < 12; i++) {
      let c = ring[i],
        a = i * 30 - 105,
        b = a + 30,
        active = $('mode').value === 'sign' ? i === activeSign : c.house === h
      let r = R[j],
        q = R[j + 1]
      s += `<path d="M${pt(r, a)} L${pt(q, a)} A${q} ${q} 0 0 1 ${pt(q, b)} L${pt(r, b)} A${r} ${r} 0 0 0 ${pt(r, a)} Z" fill="${active ? '#efd08a' : ['#e2ebf8', '#e3eee5', '#f8edda'][j]}" stroke="#aab3b6"/>`
      let [x, y] = pt((r + q) / 2, a + 15)
      let names = []
      if ($('display').value !== 'transit')
        names.push(...decode(bm.natal.occupancy_slots[i]).map((p) => p.slice(0, 2)))
      if ($('display').value !== 'natal')
        names.push(...decode(bm.transit.occupancy_slots[i]).map((p) => 'T' + p.slice(0, 2)))
      s += `<text x="${x}" y="${y - 8}" text-anchor="middle" font-size="12">${signs[i].slice(0, 3)} H${c.house}</text>`
      for (let k = 0; k < names.length; k += 3)
        s += `<text x="${x}" y="${y + 8 + k * 4}" text-anchor="middle" font-size="10">${names.slice(k, k + 3).join(' ')}</text>`
      if (active)
        read.push(
          `${['Lagna', 'Chandra', 'Surya'][j]}: ${signs[i]} H${c.house}, lord ${c.lord}, occupants ${c.occupants.join(', ') || 'none'}, aspects ${c.aspectors.join(', ') || 'none'}`
        )
    }
  }
  $('wheel').innerHTML =
    s + `<text x="300" y="305" text-anchor="middle" font-size="24">${$('slider').value}</text>`
  $('reading').textContent =
    read.join('\n') +
    (data.classical_fallback ? '\nClassical Lagna fallback candidate applies.' : '')
  $('themes').replaceChildren()
  for (const [j, r] of data.classical_sudarshana.rings.entries()) {
    const target = $('mode').value === 'sign' ? activeSign : (bm.natal.anchors[j] + h - 1) % 12
    const ev = r.houses.find((v) => v.sign === target)
    const row = {
      reference: r.reference,
      eligible: r.eligible,
      theme: themes[ev.house - 1],
      evidence: ev,
    }
    {
      let p = document.createElement('p')
      p.textContent =
        row.reference +
        ' — ' +
        row.theme +
        ' · ' +
        (row.eligible
          ? 'Candidate count indication: ' + row.evidence.count_indication
          : 'Classical fallback: display only') +
        ' · Lord ' +
        row.evidence.lord
      $('themes').append(p)
    }
  }
  $('details').replaceChildren()
  for (const k of Object.keys(data).filter((k) => !['rings', 'reading_evidence'].includes(k))) {
    let d = document.createElement('details'),
      t = document.createElement('summary'),
      p = document.createElement('pre')
    t.textContent = k
    p.textContent = JSON.stringify(data[k], null, 2)
    d.append(t, p)
    $('details').append(d)
  }
}
function showKC(r, date) {
  const e = r.evidence,
    c = r.rules,
    grid = $('kcgrid')
  $('kcdate').textContent =
    date +
    ' · ' +
    (r.savya ? 'Savya' : 'Apasavya') +
    ' · Pāda ' +
    r.active_pada +
    ' · Position ' +
    e.slot +
    ' · ' +
    num(r.year_days) +
    ' days/year · ' +
    r.anchor_basis +
    ' anchors'
  grid.replaceChildren()
  function tile(name, title, sub) {
    let d = document.createElement('div')
    for (const [tag, v] of [
      ['small', name],
      ['strong', title],
      ['small', sub],
    ]) {
      let el = document.createElement(tag)
      el.textContent = v
      d.append(el)
    }
    grid.append(d)
  }
  for (const [title, period] of [
    ['Mahādaśā', r.major],
    ['Antardaśā', r.minor],
  ])
    tile(title, period[0], 'Age ' + num(period[1]).toFixed(3) + ' to ' + num(period[2]).toFixed(3))
  if (r.projected_dates)
    for (const [i, key] of ['major', 'minor'].entries()) {
      const dates = document.createElement('small')
      dates.textContent = r.projected_dates[key].join(' → ')
      grid.children[i].append(dates)
    }
  tile(
    'Entry movement',
    r.entry === 'unresolved' ? 'Unresolved boundary' : r.entry || 'Initial position',
    r.deha + ' (Deha) · ' + r.jiva + ' (Jīva)'
  )
  const lines = [
    'Research motifs only. These labels include disputed and incomplete readings. See the source review in Personal.',
    'House ' + c.house[0] + ' from Lagna · ' + c.house[1],
    'Ruler ' + r.lord + ' in ' + r.lord_sign + ' · ' + c.combined,
    'Birth division · ' + c.amsa[0] + ' · ' + (c.amsa[1] || 'Uncertain reading'),
  ]
  lines.push(
    'Natal Deha / Jīva · ' + r.natal_anchors.join(' / '),
    'Active Deha / Jīva · ' + r.active_anchors.join(' / '),
    'Birth table · ' +
      r.birth_table_division +
      ' · Active table · ' +
      r.table_division +
      ' · Major slot ' +
      r.table_slot +
      ' · Minor slot ' +
      r.minor_table_slot,
    'Birth balance · ' +
      r.balance_method +
      ' · ' +
      num(r.birth_elapsed).toFixed(4) +
      ' row years elapsed at birth',
    'House modifier · ' + c.house_modifier + ' · Occupants · ' + c.occupants
  )
  if (c.amsa_status === 'edition-variant')
    lines.push(c.amsa_source + ' · alternate reading for BPHS 46.122')
  if (r.sources.group_46) lines.push('BPHS 46.' + r.sources.group_46.join(' · '))
  if (r.sources.special_102) lines.push('BPHS 46.102 · ' + r.sources.special_102)
  if (r.sources.direction_disputed)
    lines.push(
      '46.110 · Sanskrit and Mishra II v. 58 give Cancer to Leo. English reverses the pair.'
    )
  if (r.savya) {
    for (const k of [49, 65, 64]) {
      let item = e['ch' + k]
      lines.push('BPHS ' + k + '.' + item[0] + ' · ' + (item[1] || 'Reading unresolved'))
    }
    lines.push('Chapters 49 and 65 · ' + e.comparison)
  } else lines.push('Apasavya · Direct-wheel passages withheld. See BPHS 64.56–58.')
  if (e.reverse_parallel) lines.push('BPHS ' + e.reverse_parallel.join(' · '))
  lines.push(...(e.source_notes || []))
  lines.push(
    'Subperiod ruler · ' +
      e.minor_lord +
      ' · ' +
      e.relation +
      ' to ' +
      r.lord +
      ' · ' +
      (['friend', 'enemy'].includes(e.relation)
        ? e.relation === 'friend'
          ? 'favourable under 64.58'
          : 'adverse under 64.58'
        : 'no friendship verdict')
  )
  const h = r.detail,
    t = h.table,
    z = h.rollover,
    d = h.directions
  $('kccompare').hidden = false
  $('kcnxt').textContent = [
    'From ' + z.from_sign + ' at age ' + num(z.at_year).toFixed(5) + ' daśā years',
    ...Object.entries(z.options).map(
      ([name, v]) =>
        (name === r.continuation ? '✓ ' : '') +
        name +
        ' · ' +
        v.first +
        ' → ' +
        v.second +
        ' · ' +
        v.entry +
        ' · pāda ' +
        v.pada
    ),
    'Each option starts from the current row. The check marks the selected rule.',
  ].join('\n')
  $('kcorder').textContent = minorOrder(r)
  $('kcfine').textContent = [
    'Timing only. Jātaka Pārijāta 17.109–110 supports proportional timing through Sūkṣma. The nested sign order and the Prāṇa extension remain model choices.',
    ...h.subperiods.map(
      (v) =>
        v.level +
        ' · ' +
        v.sign +
        ' · slot ' +
        v.slot +
        ' · age ' +
        num(v.start).toFixed(8) +
        ' to ' +
        num(v.end).toFixed(8)
    ),
  ].join('\n')
  const read = [t.basis + ' · ' + t.division + ' · slot ' + t.slot]
  if (!r.savya)
    read.push(
      'Corresponding direct entries are shown for comparison. Their effects on the reverse wheel remain open.'
    )
  for (const k of [49, 65, 64]) {
    const x = t['ch' + k]
    read.push('BPHS ' + k + '.' + x[0] + ' · ' + (x[1] || 'Unassigned'))
  }
  read.push(...t.notes, ...t.saturn_variants.map((v) => v.join(' · ')))
  read.push(
    'Major lord toward minor · ' +
      h.relation_major_to_minor +
      (h.relation_asymmetric ? ' · relation differs by direction' : '')
  )
  if (h.markati.either_direction)
    read.push(
      'Markaṭī tests · contextual ' +
        h.markati.contextual +
        ' · Leo to Cancer ' +
        (h.markati.leo_to_cancer ? 'yes' : 'no') +
        ' · either direction yes'
    )
  $('kctable').textContent = read.join('\n')
  const ctx = [
    'Sign direction · ' + d.sign + ' (' + d.sign_basis + ') · Lord strength · ' + d.lord_strength,
  ]
  for (const [name, dir] of Object.entries(d.occupant_strength))
    ctx.push(name + ' · ' + (dir || 'direction unassigned'))
  if (d.pair_passage) ctx.push('46.114–119 · ' + d.pair_passage)
  c.anchors.forEach((a, i) =>
    ctx.push(
      (i ? 'Jīva' : 'Deha') +
        ' · 46.123 count ' +
        a.count_123 +
        ' · ' +
        a.polarity +
        ' · Moon ' +
        a.diminished_moon +
        (a.competing_lists ? ' · competing lists' : '')
    )
  )
  if (h.yoga_context)
    ctx.push(
      'Basic natal list · ' + (h.yoga_context.basic.join(', ') || 'none'),
      'Qualified Gajakesari · ' + h.yoga_context.qualified.gajakesari.status,
      'Natal yogas are separate from period activation.'
    )
  $('kcctx').textContent = [...ctx, h.reading_scope].join('\n')
  $('kcread').textContent = lines.join('\n')
}
let ticket = 0
$('kcp').onchange = run
$('kcb').onchange = () => {
  $('kctime').hidden = $('kcb').value === 'angular'
  run()
}
$('kcapply').onclick = run
function balanceInput() {
  if ($('kcb').value === 'angular') return {}
  const elapsed = $('kcel').value.trim(),
    total = $('kctotal').value.trim()
  if (!elapsed || !total) throw Error('Enter both birth-star times and choose Apply times.')
  return { kala_balance: { method: $('kcb').value, elapsed, total } }
}
// The native executable serves a renderer with a fixed same-origin API.
const nativeOnly = $('engineChoice').dataset?.engine === 'linux'
const apiOrigin = nativeOnly ? location.origin : $('engineChoice').dataset?.api
let onServer = nativeOnly
if (apiOrigin) {
  const disclosure =
    'Server calculation sends birth time, coordinates, dates and chart settings to ' +
    apiOrigin +
    '.'
  const localPrivacy = $('birthPrivacy').textContent
  function updateChoice() {
    $('switchEngine').setAttribute('aria-pressed', String(onServer))
    $('switchEngine').textContent = onServer ? 'Use this device' : 'Use Linux server'
    $('engineNotice').textContent =
      (onServer ? 'Linux server active. ' : 'Calculating locally. ') + disclosure
    $('birthPrivacy').textContent = onServer ? disclosure : localPrivacy
    $('engineMode').textContent = onServer
      ? 'Khagola · native Linux.'
      : 'Khagola WebAssembly · on this device.'
  }
  updateChoice()
  $('engineChoice').hidden = false
  if (nativeOnly) {
    $('switchEngine').hidden = true
    $('switchEngine').style.display = 'none'
  } else {
    $('switchEngine').onclick = () => {
      onServer = !onServer
      updateChoice()
      run()
    }
  }
}

async function run() {
  let id = ++ticket,
    date = f.selected.value
  busy()
  try {
    $('engineStatus').textContent = $('message').textContent
    const input = { ...injectedInputs(f), ...balanceInput(), overview: true }
    const v = onServer ? await remoteChart(apiOrigin, input) : await localChart(input)
    if (id !== ticket) return
    $('engineStatus').textContent = onServer
      ? 'Calculated on Linux · Khagola'
      : 'Calculated locally · Khagola'
    displayFrame(v)
    showKC(v.kalachakra, date)
    data = v
    let y = data.life_year
    previewYear = y
    $('slider').value = y
    $('yr').textContent = y
    draw()
    renderPersonal(date)
    $('err').textContent = ''
  } catch (e) {
    if (id !== ticket) return
    $('engineStatus').textContent = 'Calculation stopped'
    data = null
    $('kccompare').hidden = true
    $('kcgrid').replaceChildren()
    $('kcdate').textContent = ''
    $('kcread').textContent = e.message
    $('err').textContent = e.message
    showError(e.message)
  }
}
$('export').onclick = () => {
  if (!data) return
  let u = URL.createObjectURL(
      new Blob([JSON.stringify({ ...data, natal_preview_year: previewYear }, null, 2)], {
        type: 'application/json',
      })
    ),
    a = document.createElement('a')
  a.href = u
  a.download = 'sudarshana-result.json'
  a.click()
  URL.revokeObjectURL(u)
}
f.onsubmit = (e) => {
  e.preventDefault()
  run()
}
$('mode').onchange = $('display').onchange = draw
$('slider').oninput = () => {
  previewYear = Number($('slider').value)
  $('yr').textContent = previewYear
  draw()
}
$('sync').onclick = () => {
  let b = f.birth.value,
    y = Number(b.slice(0, 4)) + Number($('slider').value) - 1,
    rest = b.slice(4)
  if (rest.startsWith('-02-29') && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)))
    rest = rest.replace('-02-29', '-03-01')
  f.selected.value = y + rest
  run()
}

function minorOrder(r) {
  // The packed row is 36 bits. Ordinary JS bit shifts discard the last sign.
  const order = Array.from({ length: 9 }, (_, offset) => {
    const slot = (r.index + offset) % 9
    const sign = Math.floor(Number(r.row_bits) / 16 ** slot) % 16
    return signs[sign] + (slot === r.minor_index ? ' (active)' : '')
  })
  return order.join(' → ') + '. Row total: ' + r.row_years + ' years.'
}
