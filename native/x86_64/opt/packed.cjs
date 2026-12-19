// Pattern selection for the bounded Kala-Chakra integer profile.
module.exports = ({ emit, custom, procs, pass }) => {
  const w = procs.get('weight').words
  if (w.slice(1).join(' ') != 'sign 5 * shr 31 and end') throw Error('weight profile changed')
  const weights = Array.from({ length: 12 }, (_, i) =>
    Number((BigInt(w[0]) >> BigInt(5 * i)) & 31n)
  )
  const tables = procs.get('tables').words,
    rows = []
  for (let i = 2; i < tables.length; i++)
    if (tables[i] == 'store' && +tables[i - 1] < 16) rows[+tables[i - 1]] = BigInt(tables[i - 2])
  for (const row of rows)
    for (let i = 0; i < 9; i++) if (((row >> BigInt(i * 4)) & 15n) > 11n) throw Error('sign')
  emit('.section .rodata', '.Lweights: .byte ' + weights, '.text')
  custom.add('polarity')
  emit(`kh_polarity:
 mov edi,[r14+V_mask]
 mov eax,[r14+V_posbits]
 mov edx,[r14+V_negbits]
 test edi,eax
 setnz cl
 test edi,edx
 setnz ch
 or eax,edx
 not eax
 test eax,edi
 movzx edi,cl
 movzx edx,ch
 lea edi,[rdi+rdx*2]
 mov edx,3
 cmovnz edi,edx
 cmp cx,257
 mov eax,4
 cmove edi,eax
 ret`)
  if (pass >= 8) require('./relations.cjs')({ emit, custom, procs, pass, weights, rows })
  if (pass >= 10) require('./grid.cjs')({ emit, custom, procs, pass, weights, rows })
}
