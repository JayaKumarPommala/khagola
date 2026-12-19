// Direct binary WebAssembly emitter for the shared checked slot IR.
// Helper notation: integers are i64, lN/sN refer to locals, @name is a call.
// Comparisons produce i32. "extend" converts a condition to a Khagola word.
'use strict'
const fs = require('node:fs'),
  { core, app, varga } = require('./khc.cjs')
// Signed LEB128 terminates only when the remaining sign extension is redundant.
function leb(x, signed = false) {
  let a = [],
    n = BigInt(x)
  for (;;) {
    let b = Number(n & 127n)
    n >>= 7n
    if (signed ? (n === 0n && !(b & 64)) || (n === -1n && b & 64) : n === 0n) return a.concat(b)
    a.push(b | 128)
  }
}
const vec = (a) => [...leb(a.length), ...a.flat()],
  str = (x) => vec([...Buffer.from(x)])
const section = (i, a) => [i, ...vec(a)]
const inst = {
  block: [2, 64],
  loop: [3, 64],
  if: [4, 64],
  else: 5,
  end: 11,
  again: [12, 0],
  leave: [13, 1],
  return: 15,
  trap: 0,
  drop: 26,
  select: 27,
  load: [41, 0, 0],
  peek: [49, 0, 0],
  put: [55, 0, 0],
  poke: [60, 0, 0],
  fill: [252, 11, 0],
  status: [36, 0],
  zero: 80,
  eq: 81,
  ne: 82,
  lt: 83,
  ltu: 84,
  gt: 85,
  gtu: 86,
  le: 87,
  leu: 88,
  ge: 89,
  geu: 90,
  inv: 69,
  band: 113,
  bor: 114,
  pop: 123,
  add: 124,
  sub: 125,
  mul: 126,
  div: 127,
  divu: 128,
  rem: 129,
  remu: 130,
  and: 131,
  or: 132,
  xor: 133,
  shl: 134,
  shr: 136,
  wrap: 167,
  extend: 173,
  trunc: 176,
  float: 185,
  tobits: 189,
  todouble: 191,
  abs: 153,
  nearest: 158,
  sqrt: 159,
  'f+': 160,
  'f-': 161,
  'f*': 162,
  'f/': 163,
}
function moduleFor(wire, solo = false) {
  const funcs = [],
    imports = [],
    names = new Map(),
    types = []
  const sig = (n, m, ty = 126) => {
    const entry = [96, ...vec(Array(n).fill(ty)), ...vec(Array(m).fill(ty))]
    let i = types.findIndex((t) => t.join() == entry.join())
    if (i < 0) {
      i = types.length
      types.push(entry)
    }
    return leb(i)
  }
  if (wire)
    for (const [name, n, ty] of [
      ['sin', 1, 124],
      ['cos', 1, 124],
      ['atan2', 2, 124],
      ['sumratio', 5, 126],
    ]) {
      names.set(name, imports.length)
      imports.push([...str('kh'), ...str(name), 0, ...sig(n, 1, ty)])
    }
  function def(name, n, m, locals, source) {
    if (names.has(name)) throw Error('duplicate ' + name)
    names.set(name, names.size)
    funcs.push({ type: sig(n, m), locals, source })
  }
  function assemble(source) {
    if (!source.trim()) return []
    return source
      .trim()
      .split(/\s+/)
      .flatMap((t) => {
        if (Object.hasOwn(inst, t)) return inst[t]
        if (/^-?\d+$/.test(t)) return [66, ...leb(t, true)]
        if (/^[ls]\d+$/.test(t)) return [t[0] === 'l' ? 32 : 33, ...leb(t.slice(1))]
        if (t[0] === '@' && names.has(t.slice(1))) return [16, ...leb(names.get(t.slice(1)))]
        throw Error('unknown WebAssembly instruction ' + t)
      })
  }
  for (const [id, code] of [
    ['bad', 1],
    ['arith', 2],
    ['limit', 3],
  ])
    def(id, 0, 0, 0, code + ' wrap status trap')
  def('+', 2, 1, 1, 'l0 l1 add s2 l0 l2 xor l1 l2 xor and 0 lt if @arith end l2')
  def('-', 2, 1, 1, 'l0 l1 sub s2 l0 l1 xor l0 l2 xor and 0 lt if @arith end l2')
  def('mag', 1, 1, 0, '0 l0 sub l0 l0 0 lt select')
  def(
    '*',
    2,
    1,
    2,
    `
  l0 @mag s2 l1 @mag s3 l2 zero if 0 return end
  l3 9223372036854775807 l0 l1 xor 0 lt extend add l2 divu gtu if @arith end
  l0 l1 mul`
  )
  def('/', 2, 1, 0, 'l1 0 le if @arith end l0 l1 div l0 l1 rem 0 lt extend sub')
  def('%', 2, 1, 1, 'l1 0 le if @arith end l0 l1 rem s2 l2 l1 add l2 l2 0 lt select')
  for (const op of ['shl', 'shr']) def(op, 2, 1, 0, 'l1 63 gtu if @arith end l0 l1 ' + op)
  def(
    'gcd',
    2,
    1,
    1,
    `
  l0 l1 or 0 lt if @arith end
  block loop l1 zero leave l0 l1 remu s2 l1 s0 l2 s1 again end end l0`
  )
  // High half of a full product via four unsigned 32x32 products.
  def(
    'hi',
    2,
    1,
    6,
    `
  l0 4294967295 and s2 l1 4294967295 and s3 l0 32 shr s4 l1 32 shr s5
  l4 l3 mul l2 l3 mul 32 shr add s6
  l2 l5 mul l6 4294967295 and add s7
  l4 l5 mul l6 32 shr add l7 32 shr add`
  )
  def(
    'below',
    4,
    1,
    4,
    `
  l1 0 le l3 0 le bor if @arith end
  l0 l2 xor 0 lt if l0 0 lt extend return end
  l0 @mag l3 @hi s4 l2 @mag l1 @hi s5
  l0 @mag l3 mul s6 l2 @mag l1 mul s7
  l4 l5 eq if l6 s4 l7 s5 end
  l4 l5 gtu l4 l5 ltu l0 0 lt select extend`
  )
  // Long division starts with the high limb as residue. It remains below d.
  def(
    'scaled',
    4,
    1,
    4,
    `
  l0 l1 or 0 lt l2 0 le bor if @arith end
  l0 l1 @hi s4 l0 l1 mul s5
  l4 l2 geu if @arith end
  l4 zero if l5 l2 divu s6 l5 l2 remu s4
  else
   64 s7
   loop
    l4 1 shl l5 63 shr or s4 l5 1 shl s5 l6 1 shl s6
    l4 l2 geu if l4 l2 sub s4 l6 1 or s6 end
    l7 1 sub s7 l7 zero if l6 0 lt if @arith end l4 l6 l3 wrap select return end
    again
   end
  end
  l6 0 lt if @arith end l4 l6 l3 wrap select`
  )
  def('muldiv', 3, 1, 0, 'l0 l1 l2 0 @scaled')
  def('mulrem', 3, 1, 0, 'l0 l1 l2 1 @scaled')
  def('input', 1, 1, 0, 'l0 31 gtu if @bad end l0 8 mul wrap load')
  def('emit', 2, 0, 0, 'l1 127 gtu if @bad end l1 8 mul 256 add wrap l0 put')
  def('require', 1, 0, 0, 'l0 zero if @bad end')
  if (wire) {
    def('peek', 1, 1, 0, 'l0 ' + (2400000 + app.pool.length) + ' geu if @bad end l0 wrap peek')
    def('poke', 2, 0, 0, 'l1 2400000 geu if @bad end l1 wrap l0 poke')
    def('put', 2, 0, 0, 'l1 2399992 gtu if @bad end l1 wrap l0 put')
    def('load', 1, 1, 0, 'l0 2399992 gtu if @bad end l0 wrap load')
    def(
      'same',
      2,
      1,
      1,
      `
    loop l0 @peek s2 l2 l1 @peek ne if 0 return end l2 zero if 1 return end
    l0 1 add s0 l1 1 add s1 again end 0`
    )
    def(
      'decimal',
      2,
      1,
      0,
      `
    loop l1 1 sub s1 l0 10 remu 48 add l1 @poke l0 10 divu s0
    l0 zero if l1 return end again end 0`
    )
  }
  const base = wire ? Math.ceil((2400000 + app.pool.length) / 8) * 8 : 1280
  function lower(ir, frame, prefix) {
    const { cells, procs } = ir,
      vars = frame + 2056,
      bank = frame + 8
    def(prefix + 'fetch', 1, 1, 0, `l0 255 gtu if @bad end l0 8 mul ${bank} add wrap load`)
    def(prefix + 'store', 2, 0, 0, `l1 255 gtu if @bad end l1 8 mul ${bank} add wrap l0 put`)
    def(
      prefix + 'tick',
      0,
      0,
      1,
      `${frame} wrap load s0 l0 zero if @limit end ${frame} wrap l0 1 sub put`
    )
    for (const p of procs.values()) {
      let out = []
      for (const { op, n, m, base: b, arg } of p.code) {
        const vals = Array.from({ length: n }, (_, i) => 'l' + (b + i))
        let t
        if (op === 'set' || op === 'get') {
          t = vars + 8 * cells.get(arg) + ' wrap ' + (op === 'get' ? 'load' : vals[0] + ' put')
        } else if (op === 'const') t = arg
        else if (op === 'if') t = vals[0] + ' zero inv if'
        else if (op === 'while') t = 'block loop @' + prefix + 'tick'
        else if (op === 'do') t = vals[0] + ' zero leave'
        else if (op === 'else') t = 'else'
        else if (op === 'end') t = arg === 'do' ? 'again end end' : 'end'
        else if (op === 'pi') t = '4614256656552045848'
        else if (op === 'memory') t = '0'
        else if (op === 'vxfromnano' || op === 'vxpoint' || op === 'vxtick')
          t = vals[0] + ' @v_fn_' + op
        else if (op === 'calculate') t = '@kernel'
        else if (['abs', 'sqrt', 'sin', 'cos', 'atan2', 'f+', 'f-', 'f*', 'f/'].includes(op)) {
          t =
            vals.map((x) => x + ' todouble').join(' ') +
            ' ' +
            (['sin', 'cos', 'atan2'].includes(op) ? '@' : '') +
            op +
            ' tobits'
        } else {
          const special = {
            count: 'pop',
            not: 'zero extend',
            real: 'float tobits',
            round: 'todouble nearest trunc',
          }
          let code = Object.hasOwn(special, op)
            ? special[op]
            : ['eq', 'ne', 'lt', 'gt', 'ge', 'le'].includes(op)
              ? op + ' extend'
              : ['or', 'and', 'xor'].includes(op)
                ? op
                : op === 'call'
                  ? '@' + prefix + 'fn_' + arg
                  : '@' + (['fetch', 'store'].includes(op) ? prefix : '') + op
          t = vals.concat(code).join(' ')
        }
        out.push(t)
        if (m) out.push('s' + b)
      }
      if (p.kind === 'neuron') out.push('l0 1 gtu if @bad end')
      if (p.m) out.push('l0')
      def(prefix + 'fn_' + p.name, p.n, p.m, p.max - p.n, out.join(' '))
    }
    const bytes = 2056 + 8 * cells.size
    if (prefix === 'v_') return frame + bytes
    def(
      ir.app ? 'request' : 'kernel',
      0,
      0,
      0,
      `
    0 wrap status
    ${ir.app ? '0 wrap 0 wrap 2048 wrap fill 2056 wrap 0 wrap 2040 wrap fill 190000 wrap 0 poke' : '256 wrap 0 wrap 1024 wrap fill'}
    ${frame} wrap 0 wrap ${bytes} wrap fill
    ${frame} wrap ${ir.app ? 6000000 : 10000} put @${prefix}fn_entry`
    )
    return frame + bytes
  }
  let end = solo ? 0 : lower(core, base, 'k_')
  if (wire) {
    const frame = end
    end = lower(app, end, 'a_')
    def(
      'chart',
      0,
      0,
      0,
      `
   0 wrap status 0 wrap 0 wrap 2048 wrap fill 2056 wrap 0 wrap 2040 wrap fill 190000 wrap 0 poke
   3900 wrap 1 poke ${frame} wrap 0 wrap ${end - frame} wrap fill ${frame} wrap 6000000 put @a_fn_entry`
    )
  }
  if (solo || wire) {
    const frame = end
    end = lower(varga, frame, 'v_')
    for (const [nm, n] of [
      ['vxpoint', 1],
      ['vxarc', 2],
      ['vxvalid', 1],
      ['vxdecode', 1],
      ['vxone', 2],
      ['vxselect', 2],
    ]) {
      def(nm, n, 1, 0, frame + ' wrap 1000 put l0 ' + (n === 2 ? 'l1 ' : '') + '@v_fn_' + nm)
    }
  }
  const pages = leb(Math.ceil(end / 65536))
  const exp = [
    [...str('memory'), 2, 0],
    [...str('status'), 3, 0],
  ]
  if (!solo) exp.push([...str('kernel'), 0, ...leb(names.get('kernel'))])
  if (wire || solo)
    for (const nm of ['vxpoint', 'vxarc', 'vxvalid', 'vxdecode', 'vxone', 'vxselect'])
      exp.push([...str(nm), 0, ...leb(names.get(nm))])
  if (wire) for (const nm of ['request', 'chart']) exp.push([...str(nm), 0, ...leb(names.get(nm))])
  const bodies = funcs.map((f) =>
    vec([...(f.locals ? [1, ...leb(f.locals), 126] : [0]), ...assemble(f.source), 11])
  )
  const bytes = Buffer.from(
    [
      [0, 97, 115, 109, 1, 0, 0, 0],
      section(1, vec(types)),
      section(2, vec(imports)),
      section(3, vec(funcs.map((f) => f.type))),
      section(5, [1, 1, ...pages, ...pages]),
      section(6, [1, 127, 1, 65, 0, 11]),
      section(7, vec(exp)),
      section(10, vec(bodies)),
      wire ? section(11, [1, 0, 65, ...leb(2400000, true), 11, ...vec(app.pool)]) : [],
    ].flat()
  )
  const m = new WebAssembly.Module(bytes)
  console.log(
    bytes.length,
    'bytes',
    WebAssembly.Module.imports(m).map((i) => i.name)
  )
  return bytes
}
fs.writeFileSync('generated/kernel.wasm', moduleFor(false))
fs.writeFileSync('generated/kala.wasm', moduleFor(true))
fs.writeFileSync('generated/varga.wasm', moduleFor(false, true))
