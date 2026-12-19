// Terms identify passages in the Sanskrit Documents numbering. All English is editorial.
const topics = [
  ['Personal well-being', 'स्वभावञ्च', 'temperament and well-being'],
  ['Resources & family', 'धनधान्यं', 'family resources'],
  ['Initiative & siblings', 'विक्रमं', 'initiative and siblings'],
  ['Home & property', 'गृहं', 'home, land and vehicles'],
  ['Learning & children', 'विद्यां', 'learning and children'],
  ['Disputes', 'शत्रूंश्चैव', 'opposition'],
  ['Marriage & trade', 'वाणिज्यं', 'marriage and trade'],
  ['Inheritance', 'मृतधनं', 'inherited assets'],
  ['Duty & pilgrimage', 'तीर्थयात्रादिकं', 'religious duties and pilgrimage'],
  ['Work & standing', 'मानं', 'livelihood and recognition'],
  ['Gains', 'आयं', 'income and gains'],
  ['Expenses', 'व्ययं', 'expenses'],
]
// Each pair is the favourable-field and adverse-field reading respectively.
// Each direction is independent of the field class. Do not invert a reduced result.
const periods = [
  [
    'सुखं',
    'personal comfort',
    'The period favours personal ease.',
    'The period points to less ease.',
    'support',
    'challenge',
  ],
  [
    'वाक्पटुत्वं',
    'resources, learning and speech',
    'The period favours learning, fluent speech and material gains.',
    'The gains described for this period are less supported.',
    'support',
    'challenge',
  ],
  [
    'भ्रातृसुखं',
    'siblings and courage',
    'The period favours courage and enjoyment of your siblings’ company.',
    'The favourable indications for courage and sibling relations weaken.',
    'support',
    'challenge',
  ],
  [
    'भूमिगृहराज्यसुखाप्तयः',
    'home and land',
    'The period favours comfort from relatives, land or a home.',
    'The text gives less support for domestic comfort.',
    'support',
    'challenge',
  ],
  [
    'मित्रसंगमः',
    'friends, children and learning',
    'The period favours companionship, family happiness and learning.',
    'The text gives less support for ease in family life and study.',
    'support',
    'challenge',
  ],
  [
    'भयं',
    'opposition and anxiety',
    'The text gives a mixed reading for difficulties and opposition.',
    'The period emphasises anxiety about opposition.',
    'mixed',
    'challenge',
  ],
  [
    'पाणिग्रहः',
    'marriage and family',
    'The period favours marriage and family happiness.',
    'The text retains a weaker indication of marital happiness.',
    'support',
    'reduced',
  ],
  [
    'धनक्षयम्',
    'pressure on resources',
    'The text reduces the warning about a decline in resources.',
    'The text warns of pressure on resources.',
    'caution',
    'challenge',
  ],
  [
    'सत्कर्मधर्मसंसिद्धिं',
    'duties and family',
    'The period favours fulfilment of duties and family happiness.',
    'The favourable indication for fulfilling duties is weaker.',
    'support',
    'reduced',
  ],
  [
    'भूपसम्मानं',
    'recognition by authority',
    'The text favours recognition by someone in authority.',
    'The text gives mixed indications for recognition.',
    'support',
    'mixed',
  ],
  [
    'धनवस्त्राप्ति',
    'material gains',
    'The period favours material gains and good company.',
    'The indication of gain is limited.',
    'support',
    'reduced',
  ],
  [
    'उद्योगभङ्ग',
    'expenses and interrupted work',
    'The warning about wasted expenditure and interrupted work is reduced.',
    'The text warns of interrupted work and wasted expenditure.',
    'caution',
    'challenge',
  ],
]
function longPeriod(k) {
  const h = k.rules.house[0],
    p = periods[h - 1],
    c = k.rules
  if (c.combined === 'mixed')
    return ['mixed', 'The sign and its occupants disagree about ' + p[1] + '.']
  if (c.combined === 'unknown' || !['support', 'challenge'].includes(c.field))
    return ['unknown', 'The chart does not establish a direction for ' + p[1] + '.']
  const i = c.field === 'support' ? 0 : 1
  return [p[4 + i], p[2 + i]]
}
function source(ch, v, phrase, meaning) {
  const doc = {
    3: '0110',
    11: '1120',
    13: '1120',
    15: '1120',
    16: '1120',
    18: '1120',
    21: '2130',
    22: '2130',
    23: '2130',
    51: '5160',
    61: '6170',
    62: '6170',
    63: '6170',
    46: '4650',
    64: '6170',
    74: '7180',
  }[ch]
  return (
    '<div class="verse"><a target="_blank" rel="noopener" href="https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par' +
    doc +
    '.html">BPHS ' +
    ch +
    '.' +
    v +
    ' ↗</a> <span lang="sa">' +
    phrase +
    '</span><small>' +
    meaning +
    '</small></div>'
  )
}
const basis = (h) =>
  source(11, h + 1, topics[h - 1][1], 'House ' + h + ' concerns ' + topics[h - 1][2] + '.')
const natureSource = () =>
  source(
    3,
    11,
    'क्रूराः',
    'Traditional planet classes. The engine estimates the Moon’s condition by phase and Mercury’s by company.'
  )
function houseReading(e) {
  const h = e.house,
    t = topics[h - 1],
    kind = e.count_indication
  const name =
    {
      support: 'Supportive',
      challenge: 'Under pressure',
      mixed_or_neutral: 'Mixed or neutral',
      unresolved: 'Unresolved',
    }[kind] || 'Unresolved'
  const line =
    kind === 'support'
      ? 'The annual count favours ' + t[2] + '.'
      : kind === 'challenge'
        ? 'The annual count suggests strain around ' + t[2] + '.'
        : kind === 'mixed_or_neutral'
          ? 'The chart gives no clear advantage or obstacle for ' + t[2] + '.'
          : 'The evidence is insufficient to predict a direction for ' + t[2] + '.'
  const mode = e.occupants.length
    ? 'Occupants'
    : e.aspectors.length
      ? 'Planets aspecting this empty sign'
      : 'No occupant or aspect. The ruler is used'
  const reason =
    signs[e.sign] +
    ' · House ' +
    h +
    ' · ' +
    mode +
    ' — ' +
    e.primary.map((p) => p + ' (' + e.planet_natures[p] + ')').join(', ') +
    '. Ruler ' +
    e.lord +
    ' is in ' +
    signs[e.lord_sign] +
    '.'
  const refs =
    basis(h) +
    (e.occupants.length || e.aspectors.length
      ? source(74, '10–13', 'ग्रहदृष्टिसमं', 'Use occupants first, then aspects for an empty house.')
      : source(74, 14, 'तत्स्वामिवशतः', 'With neither occupants nor aspects, judge by the ruler.')) +
    source(
      74,
      '8–13',
      'शुभाधिके',
      'Compare supportive and adverse influences, allowing for the Sun and exaltation exceptions.'
    ) +
    natureSource()
  return { kind, name, line, reason, refs }
}
function sourcePanel(reason, refs) {
  return (
    '<details class="proof"><summary>Chart evidence & Sanskrit</summary><p>' +
    reason +
    '</p>' +
    refs +
    '<a href="#audit">See source notes and limits</a></details>'
  )
}
function buildForecast(d) {
  const k = d.kalachakra,
    ev = k.evidence,
    rows = d.readings.sign.filter((r) => r.eligible),
    a = rows[0].evidence,
    h = a.house,
    annual = houseReading(a),
    q = k.rules.house[0],
    p = periods[q - 1]
  const annualRefs =
    source(
      74,
      '15–17, 27–28',
      'उभयत्र',
      'This is a provisional count. A final reading also calls for strength, divisional placements and Aṣṭakavarga.'
    ) +
    rows
      .slice(1)
      .map((x) => basis(x.evidence.house))
      .join('') +
    source(
      74,
      '19–22, 26',
      'प्रतिवर्षादिजं',
      'Read the houses in yearly succession. When two anchors coincide, use the rising sign alone.'
    ) +
    annual.refs
  const annualWhy =
    'The active sign is ' +
    signs[a.sign] +
    '. ' +
    rows
      .map(
        (r) =>
          r.reference +
          ' · house ' +
          r.evidence.house +
          ' (' +
          topics[r.evidence.house - 1][0] +
          ')'
      )
      .join(' · ') +
    '. ' +
    (d.classical_fallback
      ? 'Two or more anchors coincide, so only Lagna is used. '
      : 'The headline uses the rising sign. Comparing one sign across circles is a model choice. The other circles describe the same sign from the Moon and Sun. ') +
    annual.reason
  const field = k.rules.field,
    [majorKind, major] = longPeriod(k)
  const occ =
    d.chakra_bitmap.natal.graha_order.filter((_, i) => k.occupants & (1 << i)).join(', ') || 'none'
  const majorWhy =
    k.major[0] +
    ' is house ' +
    q +
    ' from the rising sign. Its ruler is ' +
    k.lord +
    ' in ' +
    k.lord_sign +
    '. Natal occupants — ' +
    occ +
    '. The model uses the ruler to classify the sign (' +
    field +
    ') and checks the occupants (' +
    k.rules.occupants +
    ').'
  const majorRefs =
    source(
      46,
      k.rules.house.slice(2).join('–'),
      p[0],
      'The period of house ' +
        q +
        ' concerns ' +
        p[1] +
        '. The verses qualify the result by the nature of the sign.'
    ) +
    source(
      46,
      '129–130',
      'मिश्रफला',
      'Opposing influences of the sign and its occupants give a mixed result.'
    ) +
    natureSource()
  const rel = ev.relation
  const minor =
    rel === 'friend'
      ? 'The friendship rule favours this subperiod, even with a generally adverse ruler.'
      : rel === 'enemy'
        ? 'The friendship rule weighs against this subperiod, even with a generally favourable ruler.'
        : (rel === 'same'
            ? 'Both periods have the same ruler.'
            : 'The shorter period’s ruler is neutral toward the longer period’s ruler.') +
          ' The friendship rule gives no separate forecast here.'
  const minorWhy =
    k.minor[0] +
    ' is ruled by ' +
    ev.minor_lord +
    '. The engine checks ' +
    ev.minor_lord +
    ' toward ' +
    k.lord +
    ' (' +
    rel +
    '). Following Santhanam, the relationship is read from the shorter ruler toward the longer one. Natural friendship alone is a model choice.' +
    (!k.savya ? ' This is a reverse sequence. Direct sequence examples have been withheld.' : '')
  const minorRefs =
    source(
      64,
      '56–58',
      'सुहृदोऽन्तर्दशा',
      'A friendly ruler favours the subperiod. A hostile one can obstruct it.'
    ) +
    source(
      3,
      '55–57',
      'सुहृदो',
      'Natural friendship is distinct from temporary or combined friendship.'
    ) +
    source(
      51,
      '1–2',
      'आदावन्तर्दशा पाकपतेस्तत्क्रमतोऽपराः',
      'The period ruler comes first. Returning to the first sign of the same row is the app’s interpretation.'
    )
  return {
    annual,
    annualWhy,
    annualRefs,
    majorKind,
    major,
    majorWhy,
    majorRefs,
    minor,
    minorWhy,
    minorRefs,
    h,
    q,
    rows,
  }
}
function forecast(date) {
  const k = data.kalachakra,
    r = buildForecast(data),
    y = data.life_year
  const birthday = new Date(
    Date.UTC(
      +f.birth.value.slice(0, 4) + y,
      +f.birth.value.slice(5, 7) - 1,
      +f.birth.value.slice(8, 10)
    )
  )
    .toISOString()
    .slice(0, 10)
  const next = [birthday, k.projected_dates.minor[1], k.projected_dates.major[1]].sort()[0]
  $('headline').textContent = topics[r.h - 1][0]
  const link = r.h === r.q ? 'The annual and long periods both point to house ' + r.h + '. ' : ''
  $('reflection').textContent = link + r.annual.line + ' ' + r.major
  const card = (title, until, line, why, refs) =>
    '<div><small>' +
    until +
    '</small><h3>' +
    title +
    '</h3><p>' +
    line +
    '</p>' +
    sourcePanel(why, refs) +
    '</div>'
  $('readingCards').innerHTML =
    card(
      'Sudarshana · ' + signs[data.active_sign],
      'Annual focus until ' + dateText(birthday),
      r.annual.name +
        ' · ' +
        r.annual.line +
        (r.rows.length > 1
          ? ' The Moon and Sun also connect this sign to ' +
            r.rows
              .slice(1)
              .map((x) => topics[x.evidence.house - 1][0].toLowerCase())
              .join(' and ') +
            '.'
          : ''),
      r.annualWhy,
      r.annualRefs
    ) +
    card(
      'Mahādaśā · ' + k.major[0],
      'Long period until ' + dateText(k.projected_dates.major[1]),
      r.major,
      r.majorWhy,
      r.majorRefs
    ) +
    card(
      'Antardaśā · ' + k.minor[0],
      'Short period until ' + dateText(k.projected_dates.minor[1]),
      r.minor,
      r.minorWhy,
      r.minorRefs
    )
  $('windowNote').textContent =
    (sample ? 'Example chart. Enter your birth details for your own reading. ' : '') +
    'This combination changes on ' +
    dateText(next) +
    '. These are provisional readings of printed texts. Dates describe periods, not promised events.'
  renderPredictions(data, r)
}
