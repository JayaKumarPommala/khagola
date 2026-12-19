// Evaluate finite-domain Khagola functions over their complete reachable rows.
// Bounded exact integers (all evaluated quantities below 2^53).
module.exports = ({ emit, custom, procs, pass, weights, rows }) => {
  const scratch = []
  const ops = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => Math.floor(a / b),
    '%': (a, b) => a - Math.floor(a / b) * b,
    eq: (a, b) => +(a == b),
    lt: (a, b) => +(a < b),
    ge: (a, b) => +(a >= b),
    or: (a, b) => a | b,
    and: (a, b) => a & b,
    xor: (a, b) => a ^ b,
  }
  function run(k, v) {
    const s = [],
      words = procs.get(k).words
    let active = true,
      conds = []
    for (let i = 0; i < words.length; i++) {
      const t = words[i]
      if (t == 'if') {
        conds.push(active)
        active = active && !!s.pop()
      } else if (t == 'else') active = conds.at(-1) && !active
      else if (t == 'end') {
        if (!conds.length) break
        active = conds.pop()
      } else if (active) {
        if (/^\d+$/.test(t)) s.push(Number(t))
        else if (t == '->') v[words[++i]] = s.pop()
        else if (t == 'store') {
          let n = s.pop()
          scratch[n] = s.pop()
        } else if (t == 'fetch') s.push(scratch[s.pop()])
        else if (ops[t]) {
          let b = s.pop()
          s.push(ops[t](s.pop(), b))
        } else if (procs.has(t)) s.push(run(t, v))
        else if (Object.hasOwn(v, t)) s.push(v[t])
        else throw Error('finite evaluator ' + k + ' ' + t)
        if (s.length && !Number.isSafeInteger(s.at(-1))) throw Error('inexact table')
      }
    }
    return s.pop()
  }
  run('tables', {})
  const range = (n) => Array.from({ length: n }, (_, i) => i),
    meta = [],
    roll = []
  const sign = (w, i) => Number((w >> BigInt(4 * i)) & 15n)
  const index = range(108).map((p) => rows.indexOf(BigInt(run('row', { p }))))
  const prefix = rows.map((w) => {
    let total = 0
    return range(16).map((i) => (i < 9 ? (total += weights[sign(w, i)]) : 127))
  })
  for (let p = 0; p < 108; p++) {
    const row = index[p],
      w = rows[row],
      span = run('span', { p }),
      rev = Math.floor(p / 12) & 1
    if (row < 0 || prefix[row][8] != span) throw Error('span mismatch')
    const next = (direction) => range(5).map((policy) => run('step', { p, direction, policy }))
    const plus = next(1),
      minus = next(-1)
    if ([...plus, ...minus].some((q) => q < 0 || q >= 108)) throw Error('unbounded row')
    meta.push([
      row,
      span,
      rev,
      run('division', { p }),
      sign(w, rev * 8),
      sign(w, 8 - rev * 8),
      ...plus,
      ...minus,
    ])
    for (const q of plus) {
      const u = rows[index[q]],
        v = { before: sign(w, 7), prev: sign(w, 8), cur: sign(u, 0), after: sign(u, 1) }
      roll.push(q + 1, v.cur, v.after, run('transition', v))
    }
  }
  emit(
    '.section .rodata',
    '.balign 16',
    '.Lprefix:',
    ...prefix.map((x) => '.byte ' + x),
    '.Lmeta:',
    ...meta.map((x) => '.byte ' + x),
    '.Lroll: .byte ' + roll,
    '.text'
  )
  for (const name of ['row', 'step', 'span', 'division', 'rollover']) custom.add(name)
  emit(`kh_row:
 mov eax,[r14+V_p]
 shl eax,4
 lea rcx,[rip+.Lmeta]
 movzx eax,byte ptr [rcx+rax]
 mov rdi,[r14+BANK+rax*8]
 ret
kh_step:
 mov eax,[r14+V_p]
 shl eax,4
 add eax,[r14+V_policy]
 lea rcx,[rip+.Lmeta+6]
 cmp qword ptr [r14+V_direction],0
 jns 1f
 add eax,5
1: movzx edi,byte ptr [rcx+rax]
 ret
kh_span:
 mov eax,[r14+V_p]
 shl eax,4
 lea rcx,[rip+.Lmeta+1]
 movzx edi,byte ptr [rcx+rax]
 ret
kh_division:
 mov eax,[r14+V_p]
 shl eax,4
 lea rcx,[rip+.Lmeta+3]
 movzx edi,byte ptr [rcx+rax]
 ret
kh_seek:
 mov eax,[r14+V_p]
 shl eax,4
 lea rcx,[rip+.Lmeta]
 movzx eax,byte ptr [rcx+rax]
 shl eax,4
 lea rsi,[rip+.Lprefix]
 add rsi,rax
 mov rdx,[r14+V_target]
 sub rdx,[r14+V_start]
 vmovd xmm1,edx
 vpbroadcastb xmm1,xmm1
 vmovdqa xmm0,[rsi]
 vpcmpgtb xmm0,xmm0,xmm1
 vpmovmskb eax,xmm0
 tzcnt eax,eax
 mov [r14+V_slot],rax
 test eax,eax
 jz 1f
 movzx edx,byte ptr [rsi+rax-1]
 add [r14+V_start],rdx
 lea ecx,[4*rax-4]
 mov rdi,[r14+V_word]
 shrx rdi,rdi,rcx
 and edi,15
 mov [r14+V_previous],rdi
1: ret
kh_rollover:
 mov eax,[r14+V_active]
 mov ecx,eax
 shl ecx,4
 lea rdx,[rip+.Lmeta]
 movzx ecx,byte ptr [rdx+rcx]
 shl ecx,4
 lea rsi,[rip+.Lprefix]
 add rsi,rcx
 mov rdx,[r13+120]
 mov rcx,[r14+V_major_slot]
 test ecx,ecx
 jz 1f
 movzx ecx,byte ptr [rsi+rcx-1]
 sub rdx,rcx
1: add rdx,[r14+V_length]
 jo .Loverflow
 mov [r13+840],rdx
 imul eax,eax,20
 lea rcx,[rip+.Lroll]
 add rcx,rax`)
  for (let j = 0; j < 5; j++)
    emit(
      'vpmovzxbq ymm0,dword ptr [rcx+' + 4 * j + ']',
      'vmovdqu [r13+' + (848 + j * 32) + '],ymm0'
    )
  emit('vzeroupper', 'ret')
  // Replace the prefix scan only. Keep the actual predecessor across non-invertible edges.
  procs.set('seek', { words: ['end'], n: 0, m: 0 })
  custom.add('seek')
  const major = procs.get('major')
  major.words = ['seek', ...major.words.slice(major.words.indexOf('major_slot') - 2)]
}
