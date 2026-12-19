// Joint quotient/remainder and fixed nine-way scatter. Inputs with multiple
// revolutions still take the exact modulus. The ephemeris is unchanged.
module.exports = ({ emit, custom, procs }) => {
  const replace = (name, first, last, key) => {
    const w = procs.get(name).words
    const i = w.join(' ').split(first)
    if (i.length != 2) throw Error(name)
    const b = i[1].indexOf(last)
    if (b < 0) throw Error(last)
    procs.get(name).words = (i[0] + key + ' ' + i[1].slice(b)).trim().split(/\s+/)
    procs.set(key, { words: ['end'], n: 0, m: 0 })
    custom.add(key)
  }
  replace('positions', 'mn 360 md * % 3 *', 'method if', 'normalize')
  replace('charts', '0 -> planet 11 -> field', 'major_sign lagna -', 'scatter')
  emit(`kh_normalize:
 mov rax,[r14+V_mn]
 mov rsi,[r14+V_md]
 imul rcx,rsi,360
 jo .Loverflow
 cmp rax,rcx
 jb 1f
 xor edx,edx
 div rcx
 mov rax,rdx
1:
 imul rax,rax,3
 jo .Loverflow
 imul rsi,rsi,10
 xor edx,edx
 div rsi
 mov [r14+V_p],rax
 mov [r14+V_birth],rax
 mov [r14+V_num],rdx
 mov [r14+V_den],rsi
 shl eax,4
 lea rcx,[rip+.Lmeta]
 movzx edx,byte ptr [rcx+rax+1]
 mov [r14+V_length],rdx
 movzx eax,byte ptr [rcx+rax]
 mov rax,[r14+BANK+8*rax]
 mov [r14+V_word],rax
 ret
kh_scatter:`)
  for (let j = 0; j < 9; j++) {
    const k = j == 1 ? 0 : j == 0 ? 11 : 9 + j * 2
    emit(`mov rax,[r15+${8 * k}]
 mov rsi,[r15+${8 * k + 8}]
 test rax,rax
 js .Linvalid
 test rsi,rsi
 jle .Linvalid
 imul rcx,rsi,360
 jo .Loverflow
 cmp rax,rcx
 jb 1f
 xor edx,edx
 div rcx
 mov rax,rdx
1:`)
    if (!j) emit('mov [r14+V_sun_n],rax', 'mov [r14+V_sun_d],rsi')
    emit(
      'imul rcx,rsi,30',
      'xor edx,edx',
      'div rcx',
      'mov [r14+BANK+' + 8 * (64 + j) + '],rax',
      'mov [r13+' + 8 * (68 + j) + '],rax',
      'or qword ptr [r14+BANK+256+8*rax],' + (1 << j)
    )
    for (const offset of j >= 7
      ? []
      : j == 2
        ? [6, 3, 7]
        : j == 4
          ? [6, 4, 8]
          : j == 6
            ? [6, 2, 9]
            : [6]) {
      emit(
        'lea ecx,[rax+' + offset + ']',
        'lea edx,[rax+' + (offset - 12) + ']',
        'cmp ecx,12',
        'cmovae ecx,edx',
        'or qword ptr [r14+BANK+352+8*rcx],' + (1 << j)
      )
    }
  }
  emit('lea rsi,[r14+BANK+256]', 'lea rdi,[r13+352]', 'mov ecx,24', 'rep movsq', 'ret')
}
