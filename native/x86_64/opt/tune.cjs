// Retain the original guarded reduction for large products.
module.exports = ({ emit, custom, procs, pass }) => {
  let w = procs.get('positions').words
  let start = w.join(' ').indexOf('num den gcd ->')
  if (start < 0) throw Error('balance shape')
  w.splice(
    w.slice(0, w.indexOf('gcd') - 2).length,
    w.indexOf('combine') - (w.indexOf('gcd') - 2),
    ...require('fs').readFileSync('opt/balance.kha', 'utf8').replace(/#.*/g, '').trim().split(/\s+/)
  )
  if (pass >= 12) require('./extra.cjs')({ emit, custom, procs, pass })
}
