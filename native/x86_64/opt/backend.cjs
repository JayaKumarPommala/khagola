// Khagola register backend. The bootstrap khc separately checks source shape.
// This optional build tool emits standalone x86-64. No host interpreter is linked.
const fs = require('fs'),
  pass = +process.argv[2],
  app = process.argv[3] == 'app'
const files = app
  ? fs
      .readdirSync('src')
      .filter((x) => /^\d.*\.kha$/.test(x))
      .sort()
  : ['kalachakra.kha']
let tokens = files.flatMap((x) =>
  fs
    .readFileSync((pass >= 9 && x == '10_timeline.kha' ? 'opt/' : 'src/') + x, 'utf8')
    .match(/#[^\n]*|"[^"]*"|\S+/g)
    .filter((t) => t[0] != '#')
)
// Reassociate pure OR comparisons to bound the live register set.
tokens = tokens
  .join(' ')
  .replace(/(?:occupied \d+ eq ){8}or or or or or or or/g, (s) =>
    s.match(/occupied \d+ eq/g).reduce((a, b) => a + ' ' + b + ' or')
  )
  .match(/"[^"]*"|\S+/g)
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
const procs = new Map(),
  cells = new Map(),
  strings = new Map()
let name,
  fn,
  body,
  bank,
  seq = 0
for (let i = 0; i < tokens.length; i++) {
  const t = tokens[i]
  if (Object.hasOwn(kinds, t)) {
    name = t == 'engine' ? 'entry' : tokens[++i]
    let [n, m] = kinds[t]
    fn = { n, m, words: [] }
    procs.set(name, fn)
  } else {
    fn.words.push(t)
    if (t == '->') {
      let v = tokens[++i]
      fn.words.push(v)
      if (!cells.has(v)) cells.set(v, cells.size * 8)
    }
  }
}
bank = pass >= 2 ? Math.ceil(cells.size / 8) * 64 : 8192
const frame = bank + 2048
const code = [],
  emit = (...s) => code.push(...s),
  label = () => '.Lbranch' + seq++
const regs = ['rdi', 'rsi', 'r8', 'r9', 'r10', 'r11', 'rbx']
function d(x) {
  return { rdi: 'edi', rsi: 'esi', rbx: 'ebx', rax: 'eax', rdx: 'edx', rcx: 'ecx' }[x] || x + 'd'
}
function reg(n) {
  if (!regs[n]) throw Error('register pressure ' + name + ' ' + n)
  return regs[n]
}
function cell(s) {
  if (!cells.has(s)) throw Error('undefined ' + s)
  return '[r14+' + cells.get(s) + ']'
}
function str(t) {
  if (!strings.has(t)) strings.set(t, '.Lstr' + strings.size)
  return strings.get(t)
}
const bin = { '+': 'add', '-': 'sub', '*': 'imul', and: 'and', or: 'or', xor: 'xor' }
const tests = { eq: 'e', ne: 'ne', lt: 'l', le: 'le', gt: 'g', ge: 'ge' }
const inv = { eq: 'ne', ne: 'e', lt: 'ge', le: 'g', gt: 'le', ge: 'l' }
const maps = { get: 0, result: 32, pos: 100, occ: 76, asp: 88, nat: 180, tr: 190, anchor: 200 }
let depth, scopes
function push() {
  return reg(depth++)
}
function pop() {
  return reg(--depth)
}
function top() {
  return reg(depth - 1)
}
function move(r, v) {
  if (r != v) emit('mov ' + r + ',' + v)
}
function literal(r, v) {
  if (v == '0') emit('xor ' + d(r) + ',' + d(r))
  else if (v.startsWith('"')) move(d(r), 'offset ' + str(v))
  else move(BigInt(v) <= 4294967295n ? d(r) : r, v)
}
function call(dest, n, m) {
  const base = depth - n
  for (let j = 0; j < base; j++) emit('push ' + reg(j))
  for (let j = 0; j < n; j++) move(reg(j), reg(base + j))
  emit('call ' + dest)
  if (m) move(reg(base), 'rdi')
  for (let j = base - 1; j >= 0; j--) emit('pop ' + reg(j))
  depth = base + m
}
function cc(cond, r) {
  emit('set' + cond + ' al', 'movzx ' + d(r) + ',al')
}
function op(t, r, b) {
  if (bin[t]) {
    emit(bin[t] + ' ' + r + ',' + b)
    if ('+-*'.includes(t)) emit('jo .Loverflow')
  } else if (t in tests) {
    emit('cmp ' + r + ',' + b)
    cc(tests[t], r)
  } else if (t == '/' || t == '%') {
    emit(
      'test ' + b + ',' + b,
      'jle .Loverflow',
      'mov rax,' + r,
      'cqo',
      'idiv ' + b,
      'test rdx,rdx',
      'jns 1f',
      t == '/' ? 'dec rax' : 'add rdx,' + b,
      '1:'
    )
    move(r, t == '/' ? 'rax' : 'rdx')
  } else if (t == 'shl' || t == 'shr')
    emit('cmp ' + b + ',63', 'ja .Loverflow', t + 'x ' + r + ',' + r + ',' + b)
  else throw Error(t)
}
// Signed Euclidean floor by positive constant. q(abs) via unsigned reciprocal.
// For negative x use floor(x/d) = ~floor((~x)/d).
function divconst(r, v, rem) {
  const v0 = BigInt(v),
    k = v0.toString(2).length - 1,
    p = 1n << BigInt(k)
  if (v0 == p) {
    if (rem) emit('and ' + r + ',' + (v0 - 1n))
    else if (k) emit('sar ' + r + ',' + k)
    return
  }
  const big = 1n << 64n
  let mult = (big * p + v0 - 1n) / v0,
    correction = mult * v0 - big * p >= p
  if (correction) mult = (2n * big * p + v0 - 1n) / v0 - big
  emit('mov rcx,' + r, 'sar rcx,63', 'mov rax,' + r, 'xor rax,rcx', 'mov rdx,' + mult, 'mul rdx')
  if (correction) emit('mov rax,' + r, 'xor rax,rcx', 'sub rax,rdx', 'shr rax,1', 'add rdx,rax')
  if (k) emit('shr rdx,' + k)
  emit('xor rdx,rcx')
  if (rem) emit('imul rdx,rdx,' + v, 'sub ' + r + ',rdx')
  else move(r, 'rdx')
}
function condition(t, branch) {
  if (t == 'require') {
    emit('j' + branch + ' .Linvalid')
    return
  }
  if (t == 'if') scopes.push({ end: label(), depth })
  emit('j' + branch + ' ' + scopes.at(-1).end)
}
function compile(words) {
  for (let i = 0; i < words.length; i++) {
    let t = words[i],
      next = words[i + 1],
      r,
      b
    if (t == '->') {
      let v = words[++i]
      r = pop()
      if (pass >= 7 && app && v == 'out') move('r13', r)
      else move(cell(v), r)
      if (pass >= 3 && words[i + 1] == v) {
        push()
        i++
      }
    } else if (t == 'while') {
      const loop = label()
      scopes.push({ loop, end: label(), depth })
      emit(loop + ':', 'dec r12d', 'js .Lfuel')
    } else if (t == 'else') {
      let q = scopes.at(-1),
        to = label()
      emit('jmp ' + to, q.end + ':')
      q.end = to
      q.merge = depth
      depth = q.depth
    } else if (t == 'end') {
      if (!scopes.length) break
      let q = scopes.pop()
      if (depth != (q.merge ?? q.depth)) throw Error(name + ' merge')
      if (q.loop) emit('jmp ' + q.loop)
      emit(q.end + ':')
    } else if (['if', 'require', 'do'].includes(t)) {
      r = pop()
      emit('test ' + r + ',' + r)
      condition(t, 'z')
    } else if (/^\d+$/.test(t)) {
      let small = +t <= 2147483647
      if (pass >= 3 && app && small && Object.hasOwn(maps, next)) {
        move(push(), '[r15+' + 8 * (+t + maps[next]) + ']')
        i++
      } else if (
        pass >= 3 &&
        small &&
        ((next == 'input' && +t < 32) || (next == 'fetch' && +t < 256))
      ) {
        move(push(), next == 'input' ? '[r15+' + 8 * t + ']' : '[r14+' + (bank + 8 * t) + ']')
        i++
      } else if (
        pass >= 3 &&
        small &&
        ((next == 'emit' && +t < 128) || (next == 'store' && +t < 256) || (app && next == 'set'))
      ) {
        move(
          next == 'emit'
            ? '[r13+' + 8 * t + ']'
            : next == 'store'
              ? '[r14+' + (bank + 8 * t) + ']'
              : '[r15+' + 8 * t + ']',
          pop()
        )
        i++
      } else if (pass >= 3 && small && next == '->' && !(app && words[i + 2] == 'out')) {
        emit('mov qword ptr ' + cell(words[i + 2]) + ',' + t)
        i += 2
      } else if (
        pass >= 4 &&
        small &&
        next in tests &&
        ['if', 'require', 'do'].includes(words[i + 2])
      ) {
        emit('cmp ' + pop() + ',' + t)
        condition(words[i + 2], inv[next])
        i += 2
      } else if (pass >= 3 && small && (next in bin || next in tests)) {
        op(next, top(), t)
        i++
      } else if (pass >= 5 && small && +t > 0 && (next == '/' || next == '%')) {
        divconst(top(), t, next == '%')
        i++
      } else if (pass >= 3 && +t < 64 && (next == 'shr' || next == 'shl')) {
        emit(next + ' ' + top() + ',' + t)
        i++
      } else literal(push(), t)
    } else if (t.startsWith('"')) literal(push(), t)
    else if (cells.has(t)) move(push(), pass >= 7 && app && t == 'out' ? 'r13' : cell(t))
    else if (app && pass >= 3 && Object.hasOwn(maps, t)) {
      r = top()
      move(r, '[r15+' + r + '*8+' + 8 * maps[t] + ']')
    } else if (pass >= 3 && app && t == 'set') {
      b = pop()
      move('[r15+' + b + '*8]', pop())
    } else if (pass >= 4 && ['if', 'require', 'do'].includes(next) && (t in tests || t == 'not')) {
      if (t == 'not') {
        r = pop()
        emit('test ' + r + ',' + r)
        condition(next, 'nz')
      } else {
        b = pop()
        r = pop()
        emit('cmp ' + r + ',' + b)
        condition(next, inv[t])
      }
      i++
    } else if (t in bin || t in tests || ['/', '%', 'shl', 'shr'].includes(t)) {
      b = pop()
      op(t, top(), b)
    } else if (t == 'memory') move(push(), 'r15')
    else if (t == 'peek') {
      r = top()
      emit('movzx ' + d(r) + ',byte ptr [' + r + ']')
    } else if (t == 'load') {
      r = top()
      move(r, '[' + r + ']')
    } else if (t == 'poke' || t == 'put') {
      b = pop()
      r = pop()
      if (t == 'poke') emit('mov rax,' + r, 'mov [' + b + '],al')
      else move('[' + b + ']', r)
    } else if (t == 'not') {
      r = top()
      emit('test ' + r + ',' + r)
      cc('z', r)
    } else if (t == 'count') {
      r = top()
      emit('popcnt ' + r + ',' + r)
    } else if (t == 'input' || t == 'fetch' || t == 'emit' || t == 'store') {
      let write = t == 'emit' || t == 'store',
        limit = t == 'input' ? 31 : t == 'emit' ? 127 : 255
      r = write ? pop() : top()
      emit('cmp ' + r + ',' + limit, 'ja .Linvalid')
      const ptr =
        '[' + (t == 'input' ? 'r15' : t == 'emit' ? 'r13' : 'r14+' + bank) + '+' + r + '*8]'
      if (write) move(ptr, pop())
      else move(r, ptr)
    } else if (t == 'gcd') call('.Lgcd', 2, 1)
    else if (t == 'muldiv' || t == 'mulrem') {
      let div = pop()
      b = pop()
      r = top()
      emit(
        'test ' + div + ',' + div,
        'jle .Loverflow',
        'mov rax,' + b,
        'or rax,' + r,
        'js .Loverflow',
        'mov rax,' + r,
        'mul ' + b,
        'cmp rdx,' + div,
        'jae .Loverflow',
        'div ' + div,
        'test rax,rax',
        'js .Loverflow'
      )
      move(r, t == 'muldiv' ? 'rax' : 'rdx')
    } else if (t == 'below') {
      let y = pop(),
        x = pop(),
        v = pop(),
        u = top()
      emit(
        'test ' + v + ',' + v,
        'jle .Loverflow',
        'test ' + y + ',' + y,
        'jle .Loverflow',
        'mov rax,' + u,
        'imul ' + y,
        'mov ' + u + ',rax',
        'mov ' + y + ',rdx',
        'mov rax,' + x,
        'imul ' + v,
        'sub ' + u + ',rax',
        'sbb ' + y + ',rdx'
      )
      cc('l', u)
    } else if (t == 'sumratio') {
      for (let j = depth - 5; j < depth; j++) emit('push ' + reg(j))
      emit('call sumratio', 'add rsp,40')
      depth -= 5
      move(push(), 'rax')
    } else if (t == 'decimal') call('.Ldec', 2, 1)
    else if (t == 'same') call('.Lsame', 2, 1)
    else if (t == 'calculate')
      emit('mov rdi,r15', 'lea rsi,[r15+256]', 'call kh_eval', 'test eax,eax', 'jnz .Lreturn')
    else if (t == 'pi') literal(push(), '4614256656552045848')
    else if (t == 'real' || t == 'round') {
      r = top()
      emit(
        t == 'real' ? 'cvtsi2sd xmm0,' + r : 'movq xmm0,' + r,
        t == 'real' ? 'movq ' + r + ',xmm0' : 'cvtsd2si ' + r + ',xmm0'
      )
    } else if (['f+', 'f-', 'f*', 'f/', 'atan2', 'sqrt', 'abs', 'sin', 'cos'].includes(t)) {
      if (t.startsWith('f') || t == 'atan2') b = pop()
      r = top()
      // Match the bootstrap extended precision and store to binary64 per operator.
      emit('mov [rsp-8],' + r, 'fld qword ptr [rsp-8]')
      if (b) emit('mov [rsp-8],' + b)
      if (t == 'atan2') emit('fld qword ptr [rsp-8]', 'fpatan')
      else if (b)
        emit({ 'f+': 'fadd', 'f-': 'fsub', 'f*': 'fmul', 'f/': 'fdiv' }[t] + ' qword ptr [rsp-8]')
      else emit('f' + t)
      emit('fstp qword ptr [rsp-8]', 'mov ' + r + ',[rsp-8]')
    } else if (procs.has(t)) {
      if (pass >= 6 && !app && ['weight', 'sign'].includes(t)) {
        r = push()
        emit(
          'mov ecx,[r14+V_slot]',
          'shl ecx,2',
          'mov ' + r + ',[r14+V_word]',
          'shrx ' + r + ',' + r + ',rcx',
          'and ' + d(r) + ',15'
        )
        if (t == 'weight')
          emit('lea rax,[rip+.Lweights]', 'movzx ' + d(r) + ',byte ptr [rax+' + r + ']')
        continue
      }
      const p = procs.get(t)
      if (
        pass >= 4 &&
        !app &&
        [
          'frog',
          'lion',
          'monkey',
          'partial_leap',
          'contains',
          'both_affected',
          'reconciles',
          'opposes',
          'sign',
          'weight',
          'vim_years',
          'vim_lord',
        ].includes(t)
      )
        compile(p.words.slice(0, -1))
      else if (
        pass >= 4 &&
        app &&
        ['c', 'advance', 'startstr', 'finishstr', 'append', 'title'].includes(t)
      )
        compile(p.words.slice(0, -1))
      else if (pass >= 4 && app && t == 'digit') {
        r = top()
        emit('sub ' + r + ',48', 'cmp ' + r + ',9')
        cc('be', r)
      } else if (pass >= 4 && app && t == 'bit') {
        r = top()
        emit('cmp ' + r + ',63', 'ja .Loverflow', 'mov eax,1', 'shlx ' + r + ',rax,' + r)
      } else call('kh_' + t, p.n, p.m)
    } else throw Error(name + ' ' + t)
  }
}
emit(
  '.intel_syntax noprefix',
  '.text',
  '.set KHFRAME,' + frame,
  '.set BANK,' + bank,
  '.set PASS,' + pass
)
for (const [v, n] of cells) emit('.set V_' + v + ',' + n)
emit('.include "opt/' + (app ? 'entry' : 'kernel') + '.s"', '.include "opt/common.s"')
const custom = new Set()
if (pass >= 6 && !app) require('./packed.cjs')({ emit, custom, pass, procs })
if (pass >= 7 && app) require('./writer.cjs')({ emit, custom, pass, procs, str })
for (const [key, p] of procs) {
  if (custom.has(key)) continue
  name = key
  depth = p.n
  scopes = []
  emit('kh_' + name + ':')
  compile(p.words)
  if (depth != p.m) throw Error(name + ' depth ' + depth)
  if (
    p.m &&
    p.n == 0 &&
    tokens.includes('neuron') &&
    [
      'frog',
      'lion',
      'monkey',
      'partial_leap',
      'both_affected',
      'reconciles',
      'opposes',
      'contains',
    ].includes(name)
  )
    emit('cmp rdi,1', 'ja .Linvalid')
  emit('ret')
}
emit('.section .rodata')
for (const [t, l] of strings) {
  const s = t.slice(1, -1),
    parts = s.split('|')
  if (pass >= 8 && parts.length > 1) {
    let a = 0,
      offsets = parts.map((p) => {
        let x = a
        a += Buffer.byteLength(p) + 1
        return x
      })
    if (a > 65535) throw Error('long table')
    emit('.short ' + offsets.reverse().join(','), '.short ' + parts.length)
  }
  emit(l + ': .asciz ' + JSON.stringify(s))
}
emit('.zero 32', '.text')
let output = code.join('\n') + '\n'
fs.writeFileSync(process.argv[4], output)
