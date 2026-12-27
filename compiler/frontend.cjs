// Source frontend for the portable Astro-Kalachakra profile. No npm packages.
'use strict'
const fs = require('node:fs')
const kinds = {
  map: [1, 1],
  pair: [2, 0],
  fn: [2, 1],
  sink: [1, 0],
  stage: [0, 0],
  neuron: [0, 1],
  formula: [0, 1],
  engine: [0, 0],
}
const ops = new Map()
for (const [n, m, words] of [
  [2, 1, '+ - * / % gcd shl shr eq ne gt ge lt le and or xor'],
  [1, 1, 'count not fetch'],
  [2, 0, 'store'],
  [3, 1, 'muldiv mulrem'],
  [4, 1, 'below'],
  [1, 0, 'require'],
])
  for (const word of words.split(' ')) ops.set(word, [n, m])
function parse(app, moduleFiles = null) {
  const prim = new Map(ops)
  if (app) prim.set('vxfromnano', [1, 1]).set('vxpoint', [1, 1]).set('vxtick', [1, 1])
  if (app) {
    for (const [n, m, words] of [
      [1, 1, 'peek load real round sin cos sqrt abs'],
      [2, 1, 'same decimal atan2 f+ f- f* f/'],
      [0, 1, 'memory pi'],
      [0, 0, 'calculate'],
      [2, 0, 'put poke'],
      [5, 1, 'sumratio'],
    ])
      for (const w of words.split(' ')) prim.set(w, [n, m])
  } else {
    prim.set('input', [1, 1])
    prim.set('emit', [2, 0])
  }
  const files = moduleFiles
    ? moduleFiles
    : app
      ? fs
          .readdirSync('src')
          .filter((x) => /^\d.*\.kha$/.test(x))
          .sort()
      : ['kalachakra.kha']
  const ts = files.flatMap((file) =>
    fs
      .readFileSync('src/' + file, 'utf8')
      .match(/#[^\n]*|"[^"]*"|\S+/g)
      .filter((t) => t[0] != '#')
  )
  const procs = new Map(),
    cells = new Map(),
    strings = new Map(),
    pool = []
  const ident = (x) => {
    if (!x || !/^[A-Za-z_]\w*$/.test(x)) throw Error('invalid identifier ' + x)
    return x
  }
  let p,
    d,
    blocks = [],
    done = false
  // Record each operation at its post-pop stack depth. Both emitters reuse these slots.
  function add(op, n = 0, m = 0, arg) {
    if (d < n) throw Error('stack underflow in ' + p.name + ' ' + op)
    d -= n
    p.code.push({ op, n, m, arg, base: d })
    d += m
    p.max = Math.max(d, p.max)
  }
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i]
    if (!p) {
      if (done || !Object.hasOwn(kinds, t)) throw Error('unexpected ' + t)
      const [n, m] = kinds[t],
        name = t === 'engine' ? 'entry' : ident(ts[++i])
      if (procs.has(name)) throw Error('duplicate ' + name)
      p = { name, n, m, kind: t, code: [], max: n }
      d = n
      continue
    }
    if (t === '->') {
      const x = ident(ts[++i])
      if (!cells.has(x)) cells.set(x, cells.size)
      add('set', 1, 0, x)
    } else if (t === 'if' || t === 'while') {
      add(t, t === 'if' ? 1 : 0)
      blocks.push({ kind: t, d })
    } else if (t === 'do') {
      const b = blocks.at(-1)
      if (b?.kind !== 'while' || d !== b.d + 1) throw Error('bad loop')
      add(t, 1)
      b.kind = 'do'
    } else if (t === 'else') {
      // Rewind to the entry depth before walking the alternate arm.
      const b = blocks.at(-1)
      if (b?.kind !== 'if') throw Error('bad else')
      b.kind = t
      b.then = d
      d = b.d
      add(t)
    } else if (t === 'end') {
      if (blocks.length) {
        const b = blocks.pop()
        if (b.kind === 'while' || d !== (b.then ?? b.d)) throw Error('merge ' + p.name)
        add('end', 0, 0, b.kind)
      } else {
        if (d !== p.m) throw Error('return ' + p.name)
        done = p.kind === 'engine'
        procs.set(p.name, p)
        p = null
      }
    } else if (/^\d+$/.test(t)) {
      if (BigInt(t) > 9223372036854775807n) throw Error('literal out of range')
      add('const', 0, 1, BigInt(t).toString())
    } else if (app && t[0] === '"') {
      if (!strings.has(t)) {
        strings.set(t, 2400000 + pool.length)
        pool.push(...Buffer.from(t.slice(1, -1)), 0)
      }
      add('const', 0, 1, String(strings.get(t)))
    } else if (procs.has(t)) {
      const f = procs.get(t)
      add('call', f.n, f.m, t)
    } else if (cells.has(t)) add('get', 0, 1, t)
    else if (prim.has(t)) add(t, ...prim.get(t))
    else throw Error('unknown ' + t + ' in ' + p.name)
  }
  if (!done || p || cells.size > 1024) throw Error('invalid module')
  return { app, cells, procs, pool }
}
module.exports = { parse }
