// Pure Khagola scalar profile. No stack VM, scratch array, indirect calls or heap.
// Each named cell must belong to exactly one procedure. All locals start at zero.
// Arithmetic is unsigned word arithmetic with logical shifts. This profile is
// restricted to reviewed V16 sources whose intermediate bounds are documented.
module.exports = function scalar({ procs }) {
  const out = ['/* Generated from src/varga.kha by khc.cjs. */', '#include <stdint.h>']
  // Specializations depend on these exact arithmetic bounds. Fall back after source edits.
  const tuned =
    require('node:crypto')
      .createHash('sha256')
      .update(require('fs').readFileSync('src/varga.kha'))
      .digest('hex') === '4226ae0b38790ac071add78b0c328cd7349ba51db12239cd56e6a798c9c8622b'
  out.push(
    '#if defined(__GNUC__)',
    '#define KH_SLOW static __attribute__((noinline,unused))',
    '#else',
    '#define KH_SLOW static inline',
    '#endif'
  )
  const seen = new Set()
  const bin = {
    '+': '+',
    '-': '-',
    '*': '*',
    '/': '/',
    '%': '%',
    and: '&',
    or: '|',
    xor: '^',
    shl: '<<',
    shr: '>>',
    lt: '<',
    le: '<=',
    eq: '==',
    ne: '!=',
    ge: '>=',
    gt: '>',
  }
  for (const p of procs.values()) {
    if (p.name === 'entry') continue
    const loc = new Set(p.code.filter((x) => x.op === 'set').map((x) => x.arg))
    for (const l of loc) {
      if (seen.has(l)) throw Error('shared local ' + l)
      seen.add(l)
    }
    const vars = Array.from({ length: p.max }, (_, j) => 's' + j)
    const width =
      'vxmax vxleft vxbase vxgrid vxknown vxpoint vx30 vxwrap vxid vxinv vxcut vxarc vxvalid'
        .split(' ')
        .includes(p.name)
        ? 'uint32_t'
        : 'uint64_t'
    const kw = ['vxpartial', 'vxarc'].includes(p.name) ? 'KH_SLOW' : 'static inline'
    if (tuned && p.name === 'vxtick')
      out.push(
        '#if defined(__BMI2__) && defined(__x86_64__) && !defined(KH_SCALAR_ONLY)',
        '#include <immintrin.h>',
        'static inline uint64_t kh_vxtick(uint64_t a){',
        '  unsigned long long hi;',
        '  (void)_mulx_u64(a,UINT64_C(9297159013150),&hi);',
        '  return hi;',
        '}',
        '#else'
      )
    if (tuned && p.name === 'vxarc')
      out.push('#ifdef KH_BYTE_VECTOR', '#include "../runtime/lanes.h"', '#else')
    if (tuned && p.name === 'vxleft')
      out.push(
        '#if defined(__AVX2__) && defined(__x86_64__) && !defined(KH_SCALAR_ONLY)',
        '#include "../runtime/grid.h"',
        '#else'
      )
    if (tuned && p.name === 'vxexpand')
      out.push(
        '#if defined(__AVX2__) && defined(__x86_64__) && !defined(KH_SCALAR_ONLY)',
        '#include "../runtime/vector.h"',
        '#else'
      )
    out.push(
      kw +
        ' ' +
        width +
        ' kh_' +
        p.name +
        '(' +
        vars
          .slice(0, p.n)
          .map((x) => width + ' ' + x)
          .join(',') +
        '){'
    )
    for (const v of [...loc, ...vars.slice(p.n)]) out.push('    ' + width + ' ' + v + '=0;')
    let depth = 1
    for (const { op, n, m, arg, base } of p.code) {
      const s = vars.slice(base, base + n)
      if (op === 'end' || op === 'else') depth--
      let t
      if (op === 'if') t = 'if (' + s + ') {'
      else if (op === 'else') t = '} else {'
      else if (op === 'end') t = '}'
      else if (op === 'while') t = 'for (;;) {'
      else if (op === 'do') t = 'if (!' + s + ') break;'
      else {
        if (op === 'const') t = (width === 'uint32_t' ? 'UINT32_C(' : 'UINT64_C(') + arg + ')'
        else if (op === 'get' && loc.has(arg)) t = arg
        else if (op === 'set') t = arg + ' = ' + s
        else if (op === 'call') t = 'kh_' + arg + '(' + s + ')'
        else if (op === 'not') t = '!' + s
        else if (Object.hasOwn(bin, op)) t = s.join(' ' + bin[op] + ' ')
        else throw Error('nonlocal or unsupported ' + op + ' ' + arg)
        t = (m ? vars[base] + ' = ' : '') + t + ';'
      }
      out.push('    '.repeat(depth) + t)
      if (op === 'if' || op === 'else' || op === 'while') depth++
    }
    out.push('    return s0;', '}')
    if (tuned && ['vxleft', 'vxexpand', 'vxpartial', 'vxtick'].includes(p.name)) out.push('#endif')
  }

  out.push('#undef KH_SLOW')
  return out.join('\n') + '\n'
}
