// A generic house count is not a dated event. Directional rules are kept separate.
const subjects = [
  [
    'briefcase-business',
    'Career & recognition',
    10,
    'Recognition is favoured. A promotion is not established.',
    'Efforts at work may face obstacles.',
    'The evidence does not settle a promotion or job change.',
  ],
  [
    'wallet',
    'Resources & savings',
    2,
    'The reading favours an increase in resources.',
    'The reading indicates pressure on household resources.',
    'There is no clear direction for accumulation.',
  ],
  [
    'wallet',
    'Income & gains',
    11,
    'The reading favours gains.',
    'The indication for gains is weak.',
    'The extent of a gain remains open.',
  ],
  [
    'wallet',
    'Expenditure',
    12,
    'The placement favours spending on constructive purposes.',
    'The reading cautions against wasted expenditure.',
    'The chart does not settle the purpose or size of expenses.',
  ],
  [
    'heart',
    'Marriage & partnerships',
    7,
    'The reading favours harmony in marriage.',
    'The reading suggests strain in a partnership.',
    'The chart does not establish a marriage date.',
  ],
  [
    'house',
    'Home, land & vehicles',
    4,
    'The reading favours comfort from home, land or vehicles.',
    'The indication of domestic ease is weak.',
    'A purchase or move cannot be inferred.',
  ],
  [
    'heart',
    'Children & family',
    5,
    'The reading favours happiness with children.',
    'The family indication is strained.',
    'No conclusion about pregnancy or childbirth follows.',
  ],
  [
    'sprout',
    'Education',
    5,
    'The reading favours learning.',
    'The reading suggests obstacles to study.',
    'An examination result cannot be inferred.',
  ],
  [
    'orbit',
    'Travel & relocation',
    12,
    '',
    '',
    'The chart does not establish a move abroad or permanent residence.',
  ],
  [
    'sprout',
    'Personal well-being',
    1,
    'The reading favours personal ease.',
    'The chart suggests less ease.',
    'The chart gives no single direction for personal well-being.',
  ],
]
function specific(d, i, e) {
  const g = d.graha_details,
    lord = g[e.lord],
    pos = lord.houses[0],
    own = ['own', 'exalted'].includes(lord.dignity)
  const house = (n) => d.classical_sudarshana.rings[0].houses.find((x) => x.house === n)
  const hit = (ch, v, phrase, meaning, kind) => ({
    kind,
    why: meaning,
    ref: source(ch, v, phrase, meaning),
  })
  const where = e.lord + ' rules house ' + e.house + ' and occupies house ' + pos + '. '
  const angle = [1, 4, 7, 10, 5, 9].includes(pos)
  if (i === 0) {
    const seventh = house(7)
    if (
      lord.dignity === 'debilitated' &&
      [e, seventh].every((x) => x.occupants.some((p) => x.planet_natures[p] === 'challenge'))
    )
      return hit(
        21,
        18,
        'कर्मवैकल्यमादिशेत्',
        'The career ruler is debilitated. The tenth and the tenth from it both contain adverse planets. This suggests obstacles to work, without specifying a job loss.',
        'challenge'
      )
    if (
      e.lord !== 'Jupiter' &&
      lord.dignity === 'exalted' &&
      g.Jupiter.sign === lord.sign &&
      g[house(9).lord].houses[0] === 10
    )
      return hit(
        21,
        8,
        'मानैश्वर्यप्रतापवान्',
        'The exalted career ruler shares Jupiter’s sign, with the ninth ruler in the tenth. This supports recognition.',
        'support'
      )
    if (
      lord.dignity === 'exalted' &&
      angle &&
      e.lord !== 'Jupiter' &&
      [...house(pos).occupants, ...house(pos).aspectors].includes('Jupiter')
    )
      return hit(
        21,
        14,
        'कर्मसहितो',
        'The exalted career ruler occupies an angle or trine with Jupiter or its aspect. Santhanam reads this as worthy actions. It does not establish job security.',
        'open'
      )
    if (own)
      return hit(
        21,
        2,
        'सबले',
        'The career ruler is in its own or exaltation sign. The separate strength requirement has not been established.',
        'open'
      )
  }
  if (i === 1 && (angle || pos === 2 || [6, 8, 12].includes(pos)))
    return hit(
      13,
      '1–2',
      'धनवृद्धिकरो',
      where +
        ([6, 8, 12].includes(pos)
          ? 'This placement weighs against accumulation.'
          : 'This placement supports accumulation.'),
      [6, 8, 12].includes(pos) ? 'challenge' : 'support'
    )
  if (i === 2 && (angle || pos === 11))
    return hit(22, 2, 'बहुलाभं', where + 'This placement favours gains.', 'support')
  if (
    i === 3 &&
    own &&
    e.occupants.some((p) => e.planet_natures[p] === 'support') &&
    house(pos).occupants.some((p) => p !== e.lord && house(pos).planet_natures[p] === 'support')
  )
    return hit(
      23,
      '1–2',
      'शुभकार्ये',
      'The ruler is in its own or exaltation sign with benefic company. A benefic occupies the twelfth. Spending may serve a constructive purpose.',
      'support'
    )
  if (i === 4 && own)
    return hit(
      18,
      1,
      'जायाधिपे',
      'The seventh ruler is in its own or exaltation sign. The text favours marital happiness.',
      'support'
    )
  if (i === 5) {
    const ownNinth =
      house(((lord.navamsa - d.chakra_bitmap.natal.anchors[0] + 12) % 12) + 1).lord === e.lord
    if (own || ownNinth)
      return hit(
        15,
        3,
        'भूमियानगृहादीनां',
        'The fourth ruler is ' +
          (own ? 'in its own or exaltation sign' : 'in its own navāṃśa') +
          '. This supports domestic comfort. It does not date a purchase.',
        'support'
      )
  }
  if (i === 6)
    return hit(
      16,
      '1–2',
      'पुत्रसुखं',
      'The opening condition differs across editions. No placement verdict is drawn from this passage. The general fifth-house theme is retained.',
      'open'
    )
  if (i === 7)
    return hit(
      11,
      6,
      'विद्यां',
      'The fifth concerns learning. It does not specify examination marks.',
      'open'
    )
  if (i === 8) {
    const adverse = (x) => x.planet_natures
    const others = house(pos)
    const company =
      others.occupants.some((p) => p !== e.lord && adverse(others)[p] === 'challenge') &&
      e.occupants.some((p) => adverse(e)[p] === 'challenge')
    const match =
      company && [others, e].every((x) => x.aspectors.some((p) => adverse(x)[p] === 'challenge'))
    return hit(
      23,
      11,
      'देशाद्देशान्तरं',
      match
        ? 'The twelfth ruler and the twelfth house both have adverse company and aspect under the stricter reading.'
        : 'This test requires adverse company and aspect for both the twelfth ruler and the twelfth house. The full combination is absent. That does not rule out travel.',
      match ? 'movement' : 'absent'
    )
  }
  return { kind: 'open', why: where, ref: '' }
}
const stampText = (s) => dateText(s) + ' · ' + s.slice(11, 19)
function predictionSet(d, r) {
  const k = d.kalachakra,
    dates = d.forecast_dates
  return subjects.map(([icon, title, h, pos, neg, neutral], i) => {
    const e = d.classical_sudarshana.rings[0].houses.find((x) => x.house === h)
    const natal = houseReading(e),
      rule = specific(d, i, e),
      directions = new Set(),
      reasons = [],
      refs = []
    const labels = {
      support: 'supportive',
      challenge: 'under pressure',
      mixed: 'mixed',
      mixed_or_neutral: 'mixed or neutral',
      unknown: 'uncertain',
      unresolved: 'unresolved',
      reduced: 'qualified support',
      caution: 'reduced caution',
    }
    function add(label, kind) {
      reasons.push(label + ' · ' + (labels[kind] || 'undetermined'))
      if (kind === 'reduced' || kind === 'caution')
        kind = kind === 'reduced' ? 'support' : 'challenge'
      if (['support', 'challenge', 'mixed'].includes(kind)) directions.add(kind)
    }
    const rows = r.rows.filter((row) => row.evidence.house === h)
    const travel = i === 8
    if (!travel) {
      if (['support', 'challenge'].includes(rule.kind)) add('Specific placement', rule.kind)
      for (const row of rows) {
        const ev = row.evidence
        const tied =
          ev.primary_counts.support > 0 && ev.primary_counts.support === ev.primary_counts.challenge
        // A repeated house indication is never a second independent testimony.
        add('Annual count from ' + row.reference, tied ? 'mixed' : ev.count_indication)
        refs.push(
          source(74, '19–22, 26', 'प्रतिवर्षादिजं', 'The annual count is provisional.') +
            houseReading(ev).refs
        )
        reasons.push(houseReading(ev).reason)
      }
      if (r.q === h) {
        add('Long period in ' + k.major[0], r.majorKind)
        refs.push(r.majorRefs)
        reasons.push(r.major)
        if (['friend', 'enemy'].includes(k.evidence.relation)) {
          reasons.push('Subperiod context only · ' + r.minor)
          refs.push(r.minorRefs)
        }
      }
    }
    const mixed = directions.has('mixed') || directions.size > 1
    let summary = mixed
      ? 'Mixed'
      : directions.has('support')
        ? 'Supportive'
        : directions.has('challenge')
          ? 'Under pressure'
          : 'Undetermined'
    let line = mixed || !directions.size ? neutral : directions.has('support') ? pos : neg
    if (!mixed && r.q === h && ['caution', 'reduced'].includes(r.majorKind)) line = r.major
    if (i === 3 && rule.kind !== 'support' && !mixed && r.q !== h) line = neutral
    if (travel) {
      summary = rule.kind === 'movement' ? 'Travel rule matched' : 'Travel rule not matched'
      line =
        rule.kind === 'movement'
          ? 'The text suggests movement between regions. A permanent move is not established.'
          : neutral
      reasons.push(
        'Expenses and relocation are judged separately. The twelfth-house window below is context only.'
      )
    }
    if (!reasons.length)
      reasons.push('No specific directional rule was established for the selected date.')
    const window = dates.windows.find((w) => w.house === h)
    const evidence =
      basis(h) +
      rule.ref +
      refs.join('') +
      source(
        74,
        '21–22, 26',
        'द्वादशानां',
        'Annual dates use the rising sign cycle. Overlaps are an app comparison only.'
      )
    return {
      icon,
      title,
      house: h,
      summary,
      line,
      reasons,
      notes: rule.why,
      natal:
        signs[e.sign] + ' · House ' + h + '. Ruler ' + e.lord + ' in ' + signs[e.lord_sign] + '.',
      refs: evidence,
      window,
    }
  })
}
function renderPredictions(d, r) {
  const set = predictionSet(d, r)
  d.personal_forecast = set.map(({ icon, refs, ...item }) => ({
    ...item,
    verses: [...new Set(Array.from(refs.matchAll(/BPHS ([\d., –]+)/g), (m) => m[1].trim()))],
  }))
  $('areas').innerHTML = set
    .map((t) => {
      const w = t.window
      let time = w
        ? '<b>' +
          (w.house === r.h ? 'Current annual focus · remaining interval' : 'Next annual focus') +
          '</b><br>' +
          dateText(w.start) +
          ' – ' +
          dateText(w.end)
        : 'Beyond the remaining 120-year chart range.'
      if (w)
        time += w.overlap.length
          ? w.overlap
              .map(
                ([a, b, m, n, links]) =>
                  '<br><b>' +
                  links.join(' + ') +
                  ' period match</b> · ' +
                  m +
                  ' / ' +
                  n +
                  '<br>' +
                  dateText(a) +
                  ' – ' +
                  dateText(b)
              )
              .join('')
          : '<br>No matching long or short sign during this annual interval.'
      return (
        '<details><summary><img alt="" src="' +
        iconPath(t.icon) +
        '"><span>' +
        t.title +
        '<small>' +
        t.summary +
        ' · ' +
        (t.window?.house === r.h ? 'Current annual focus' : 'House ' + t.house) +
        '</small></span></summary><p>' +
        t.line +
        '</p><p class="timing">' +
        time +
        '</p><p>' +
        t.reasons.join('<br>') +
        '</p><p>' +
        t.natal +
        ' ' +
        t.notes +
        '</p><div class=natalrefs>' +
        t.refs +
        '</div></details>'
      )
    })
    .join('')
  $('finer').innerHTML =
    d.forecast_dates.fine
      .map((p) => {
        return (
          '<div><b>' +
          p.level +
          ' · ' +
          p.sign +
          '</b><p>House ' +
          p.house +
          ' · Ruler ' +
          p.lord +
          '</p><small>' +
          stampText(p.start) +
          '<br>to ' +
          stampText(p.end) +
          '</small></div>'
        )
      })
      .join('') +
    sourcePanel(
      'Each child interval uses the parent duration multiplied by the sign years and divided by the row total. Below Antardaśā this is a model extension. Times use elapsed time from birth and the birth offset. Tutorial calendar labels elsewhere start at midnight.',
      source(
        51,
        '1–5',
        'प्रत्यन्तरदशादिकाः',
        'Several systems appear here. No recursive Kālachakra sign order is specified in these verses.'
      ) +
        source(61, 1, 'सर्वदशायोगैः', 'The first subdivision uses a proportional duration.') +
        source(62, 1, 'प्रत्यन्तरदशामितिः', 'The worked planetary example uses 120 years.') +
        source(
          63,
          1,
          'प्राणदशामितिः',
          'A planetary calculation. The commentaries differ over generalising the divisor. No finer friendship verdict is issued.'
        )
    )
}
