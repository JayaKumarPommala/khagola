// Layout only. Keep string literals intact and reject any token change before saving.
const fs = require('node:fs')
const paths = process.argv.slice(2)
const tokens = (s) => s.match(/#[^\n]*|"[^"]*"|\S+/g) || []
const header = /^(map|pair|fn|sink|formula|neuron|engine|stage)$/
for (const file of paths) {
  const original = fs.readFileSync(file, 'utf8')
  const lines = []
  let depth = 0,
    row = '',
    level = 0
  function flush() {
    if (row) lines.push('    '.repeat(level) + row)
    row = ''
  }
  function append(t) {
    if (row && row.length + 4 * level + t.length > 100 && !row.endsWith('->')) flush()
    if (!row) level = depth
    row += (row ? ' ' : '') + t
  }
  for (const line of original.split('\n')) {
    const words = tokens(line)
    for (let i = 0; i < words.length; i++) {
      const t = words[i]
      if (t.startsWith('#')) {
        flush()
        append(t)
        flush()
        continue
      }
      if (depth === 0 && header.test(t)) {
        append(t)
        if (t !== 'engine') append(words[++i])
        flush()
        depth++
      } else if (t === 'else' || t === 'end') {
        flush()
        depth--
        append(t)
        flush()
        if (t === 'else') depth++
        if (depth === 0) lines.push('')
      } else if (t === 'if' || t === 'do') {
        append(t)
        flush()
        depth++
      } else {
        if (t === 'while') flush()
        append(t)
      }
    }
    flush()
  }
  const formatted = lines.join('\n').trimEnd() + '\n'
  if (depth !== 0 || JSON.stringify(tokens(original)) !== JSON.stringify(tokens(formatted)))
    throw Error('Token mismatch in ' + file)
  fs.writeFileSync(file, formatted)
}
