module.exports = ({ emit, custom, pass, procs, str }) => {
  for (const n of [
    'raw',
    'byte',
    'digitsout',
    'padded',
    'open',
    'close',
    'quote',
    'beginstr',
    'endstr',
    'string',
    'int',
    'object',
    'array',
    'endobj',
    'endarr',
    'null',
    'bool',
    'down',
    'up',
  ])
    custom.add(n)
  emit(
    '.section .rodata',
    '.Ldigits: .ascii "' +
      Array.from({ length: 100 }, (_, i) => ('0' + i).slice(-2)).join('') +
      '"',
    '.Ldecimal: .quad ' + Array.from({ length: 20 }, (_, i) => 10n ** BigInt(i)),
    '.Lbar: .fill 16,1,124',
    '.text'
  )
  const item = str('"item"')
  emit(`.macro reserve n
 lea rax,[r15+2399900-\\n]
 cmp r13,rax
 ja .Linvalid
.endm
.macro append n
 mov byte ptr [r13],\\n
 inc r13
.endm
kh_byte:
 reserve 1
 append dil
 ret
kh_raw:
 # Pad all read-only data by a vector. Runtime numbers have their own terminator.
 lea rcx,[r15+2399900]
 movdqu xmm3,[rip+.Lbar]
 pxor xmm2,xmm2
1:
 cmp r13,rcx
 ja .Linvalid
 movdqu xmm0,[rdi]
 movdqa xmm1,xmm0
 movdqu [r13],xmm0
 pcmpeqb xmm0,xmm2
 pcmpeqb xmm1,xmm3
 por xmm1,xmm0
 pmovmskb eax,xmm1
 test eax,eax
 jnz 2f
 add r13,16
 add rdi,16
 sub r12d,16
 js .Lfuel
 jmp 1b
2:
 bsf eax,eax
 add r13,rax
 sub r12d,eax
 js .Lfuel
 cmp r13,rcx
 ja .Linvalid
 ret
kh_open:
 reserve 8
 mov r8,[r14+V_pending]
 mov qword ptr [r14+V_pending],0
 mov r9,[r14+V_level]
 cmp r9,32
 jae .Linvalid
 cmp byte ptr [r14+V_xml],0
 jne .Lxmlopen
 cmp byte ptr [r14+BANK+r9*8],0
 je 1f
 append 44
1:
 mov byte ptr [r14+BANK+r9*8],1
 test r8,r8
 jz 2f
 append 34
 mov rdi,r8
 call kh_raw
 reserve 2
 mov word ptr [r13],0x3a22
 add r13,2
2: ret
.Lxmlopen:
 append 60
 test r8,r8
 mov edi,offset ${item}
 cmovnz rdi,r8
 mov [r14+BANK+1680+r9*8],rdi
 call kh_raw
 reserve 1
 append 62
 ret
kh_close:
 cmp byte ptr [r14+V_xml],0
 jne .Lxmlclose
 ret
.Lxmlclose:
 reserve 2
 mov word ptr [r13],0x2f3c
 add r13,2
 mov r9,[r14+V_level]
 mov rdi,[r14+BANK+1680+r9*8]
 call kh_raw
 reserve 1
 append 62
 ret
kh_quote:
 cmp byte ptr [r14+V_xml],0
 jne 1f
 reserve 1
 append 34
1: ret
kh_beginstr:
 call kh_open
 jmp kh_quote
kh_endstr:
 call kh_quote
 jmp kh_close
kh_string:
 mov r10,rdi
 call kh_beginstr
 mov rdi,r10
 call kh_raw
 jmp kh_endstr
kh_int:
 mov r10,rdi
 call kh_open
 mov rdi,r10
 call kh_digitsout
 jmp kh_close
kh_bool:
 mov r10,rdi
 call kh_open
 reserve 5
 test r10,r10
 jz 1f
 mov dword ptr [r13],0x65757274
 add r13,4
 jmp kh_close
1:
 mov dword ptr [r13],0x736c6166
 mov byte ptr [r13+4],101
 add r13,5
 jmp kh_close
kh_null:
 call kh_open
 reserve 4
 mov dword ptr [r13],0x6c6c756e
 add r13,4
 jmp kh_close
kh_object:
 call kh_open
 cmp byte ptr [r14+V_xml],0
 jne kh_down
 reserve 1
 append 123
 jmp kh_down
kh_array:
 call kh_open
 cmp byte ptr [r14+V_xml],0
 jne kh_down
 reserve 1
 append 91
kh_down:
 mov rax,[r14+V_level]
 inc eax
 mov [r14+V_level],rax
 mov qword ptr [r14+BANK+rax*8],0
 ret
kh_up:
 dec qword ptr [r14+V_level]
 js .Linvalid
 ret
kh_endobj:
 mov dl,125
 jmp .Lfinishgroup
kh_endarr:
 mov dl,93
.Lfinishgroup:
 dec qword ptr [r14+V_level]
 js .Linvalid
 cmp byte ptr [r14+V_xml],0
 jne .Lxmlclose
 reserve 1
 append dl
 ret
kh_digitsout:
 xor esi,esi
 test rdi,rdi
 jns kh_padded
 neg rdi
 jo .Loverflow
 reserve 1
 append 45
kh_padded:
 reserve 20
 cmp rsi,20
 ja .Linvalid
 cmp rdi,100
 jae .Llarge
 cmp rsi,2
 ja .Llarge
 cmp rdi,10
 jae 1f
 cmp esi,2
 je 1f
 add edi,48
 append dil
 ret
1:
 mov ax,[.Ldigits+2*rdi]
 mov [r13],ax
 add r13,2
 ret
.Llarge:
 mov rax,rdi
 or rax,1
 bsr rax,rax
 inc eax
 imul eax,eax,1233
 shr eax,12
 cmp rdi,[.Ldecimal+rax*8]
 sbb eax,-1
 cmp eax,esi
 cmovb eax,esi
 add r13,rax
 mov r8,r13
 mov ecx,eax
 mov r9,0x28f5c28f5c28f5c3
2:
 mov rax,rdi
 shr rax,2
 mul r9
 shr rdx,2
 imul rax,rdx,100
 sub rdi,rax
 mov ax,[.Ldigits+2*rdi]
 sub r8,2
 mov [r8],ax
 mov rdi,rdx
 sub ecx,2
 cmp ecx,2
 jae 2b
 test ecx,ecx
 jz 3f
 add edi,48
 mov [r8-1],dil
3: ret`)
  if (pass >= 12) {
    custom.add('find')
    custom.add('listed')
    emit('.include "opt/lookup.s"')
  }
  if (pass >= 8) {
    custom.add('pick')
    emit(`kh_pick:
 movzx eax,word ptr [rdi-2]
 cmp rsi,rax
 jae .Linvalid
 neg rsi
 movzx eax,word ptr [rdi+2*rsi-4]
 add rdi,rax
 ret`)
  }
}
