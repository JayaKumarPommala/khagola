// For legal slots n <= 100 and weight <= 31. The deepest tick is below 31*10^8.
// floor(floor(x*m*n)/n) = floor(x*m) also at exact ties.
// Use only request-local scratch and reuse both halves of DIV.
module.exports = ({ emit, custom, procs, pass, weights, rows }) => {
  for (const x of ['combine', 'residual', 'children']) custom.add(x)
  emit(`kh_combine:
 mov rax,[r14+V_en]
 xor edx,edx
 div qword ptr [r14+V_ed]
 mov [r14+V_age_tail],rdx
 mov r8,rax
 mov rax,[r14+V_cn]
 xor edx,edx
 div qword ptr [r14+V_cd]
 mov [r14+V_balance_tail],rdx
 add r8,rax
 jo .Loverflow
 mov rcx,[r14+V_cd]
 sub rcx,rdx
 mov rax,[r14+V_age_tail]
 mul qword ptr [r14+V_cd]
 mov rdi,rax
 mov rsi,rdx
 mov rax,rcx
 mul qword ptr [r14+V_ed]
 sub rdi,rax
 sbb rsi,rdx
 setnc al
 movzx eax,al
 mov [r14+V_carry],rax
 add r8,rax
 jo .Loverflow
 mov [r14+V_target],r8
 ret
kh_residual:
 mov rax,[r14+V_age_tail]
 mul qword ptr [r14+V_divisor]
 div qword ptr [r14+V_ed]
 mov rdi,rax
 mov r8,rdx
 mov rax,[r14+V_balance_tail]
 mul qword ptr [r14+V_divisor]
 div qword ptr [r14+V_cd]
 add rdi,rax
 mov rcx,[r14+V_cd]
 sub rcx,rdx
 mov rax,r8
 mul qword ptr [r14+V_cd]
 mov r8,rax
 mov rsi,rdx
 mov rax,rcx
 mul qword ptr [r14+V_ed]
 sub r8,rax
 sbb rsi,rdx
 sbb rdi,-1
 ret
kh_children:
 mov ecx,[r14+V_length]
 mov eax,ecx
 cmp dword ptr [r14+V_levels],1
 je 1f
 imul eax,eax
 imul eax,eax
1:
 mov [r14+V_divisor],rax
 call kh_locate
 mov eax,[r14+V_tick]
 mov ecx,[r14+V_length]
 cmp dword ptr [r14+V_levels],1
 je 1f
 mov [r14+BANK+812],eax
 xor edx,edx
 div ecx
 mov [r14+BANK+808],eax
 xor edx,edx
 div ecx
 mov [r14+BANK+804],eax
 xor edx,edx
 div ecx
1: mov [r14+BANK+800],eax
 mov r8,[r14+V_word]
 mov esi,[r14+V_slot]
 mov rdi,[r14+V_size]
 mov r11d,1
 xor r9d,r9d
 xor r10d,r10d
 lea rbx,[r13+192]
.Ldepth:
 imul r9d,[r14+V_length]
 imul r11d,[r14+V_length]
 xor ecx,ecx
.Lnext:
 lea eax,[rsi*4]
 shrx rdx,r8,rax
 and edx,15
 mov [rbx+8],rdx
 lea rax,[rip+.Lweights]
 movzx eax,byte ptr [rax+rdx]
 imul eax,edi
 lea edx,[r9+rax]
 cmp edx,[r14+BANK+800+4*r10]
 ja .Lhit
 mov r9d,edx
 inc esi
 cmp esi,9
 jne 1f
 xor esi,esi
1:
 inc ecx
 cmp ecx,9
 jb .Lnext
 jmp .Linvalid
.Lhit:
 mov edi,eax
 mov [rbx],rsi
 mov [rbx+16],r9
 mov [rbx+24],rdx
 mov [rbx+32],r11
 test r10d,r10d
 jne 2f
 mov [r13+160],rcx
 mov rdx,[rbx+8]
 mov [r14+V_minor_sign],rdx
 lea eax,[rsi+1]
 mov edx,9
 sub edx,esi
 cmp byte ptr [r14+V_reverse],0
 cmovnz eax,edx
 mov [r13+168],rax
2:
 inc r10d
 add rbx,40
 cmp r10d,[r14+V_levels]
 jb .Ldepth
 ret`)
  if (pass >= 11) require('./tune.cjs')({ emit, custom, procs, pass, weights, rows })
}
