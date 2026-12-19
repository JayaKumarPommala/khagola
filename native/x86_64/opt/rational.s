# Exact signed a/b + c/d, for response materialization only.
# Inputs on the Khagola stack. The caller supplies the end of a 96-byte buffer.
# Products use 128 bits. Binary GCD and long division avoid a host bignum library.
.text
sumratio:
    push rbx
    push rbp
    push r12
    push r13
    push r14
    push r15
    push rsi
    push rdi
    mov rdi,[rsp+72]
    mov rax,[rsp+88]
    imul qword ptr [rsp+96]
    mov r12,rax
    mov r13,rdx
    mov rax,[rsp+104]
    imul qword ptr [rsp+80]
    add r12,rax
    adc r13,rdx
    mov rbp,r13
    test rbp,rbp
    jns 1f
    neg r12
    adc r13,0
    neg r13
1: mov rax,[rsp+80]
    mul qword ptr [rsp+96]
    mov r14,rax
    mov r15,rdx
    mov rax,r12
    or rax,r13
    jnz 1f
    dec rdi
    mov byte ptr [rdi],48
    jmp fractiondone
1: mov rax,r12
    mov rdx,r13
    mov rsi,r14
    mov rbx,r15
    xor ecx,ecx
2: test al,1
    jnz 3f
    test sil,1
    jnz 3f
    shrd rax,rdx,1
    shr rdx,1
    shrd rsi,rbx,1
    shr rbx,1
    inc ecx
    jmp 2b
3: test al,1
    jnz 4f
    shrd rax,rdx,1
    shr rdx,1
    jmp 3b
4: test sil,1
    jnz 5f
    shrd rsi,rbx,1
    shr rbx,1
    jmp 4b
5: cmp rdx,rbx
    ja 6f
    jb 7f
    cmp rax,rsi
    je 8f
    ja 6f
7: sub rsi,rax
    sbb rbx,rdx
    jmp 4b
6: sub rax,rsi
    sbb rdx,rbx
    jmp 3b
8: test ecx,ecx
    jz 2f
1: shld rbx,rsi,1
    shl rsi,1
    loop 1b
2: mov rax,r14
    mov rdx,r15
    call quotient
    test rdx,rdx
    jnz 3f
    cmp rax,1
    je 4f
3: call print128
    dec rdi
    mov byte ptr [rdi],47
4: mov rax,r12
    mov rdx,r13
    call quotient
    call print128
    test rbp,rbp
    jns fractiondone
    dec rdi
    mov byte ptr [rdi],45
fractiondone:
    mov rax,rdi
    pop rdi
    pop rsi
    pop r15
    pop r14
    pop r13
    pop r12
    pop rbp
    pop rbx
    ret
quotient:
    test rbx,rbx
    jnz 2f
    push rax
    mov rax,rdx
    xor edx,edx
    div rsi
    mov r9,rax
    mov rax,[rsp]
    mov [rsp],r9
    div rsi
    pop rdx
    ret
2: xor r14d,r14d
    xor r15d,r15d
    mov ecx,128
1: shl rax,1
    rcl rdx,1
    rcl r14,1
    rcl r15,1
    cmp r15,rbx
    jb 3f
    ja 4f
    cmp r14,rsi
    jb 3f
4: sub r14,rsi
    sbb r15,rbx
    inc rax
3: loop 1b
    ret
print128:
    mov r11d,10
1: push rax
    mov rax,rdx
    xor edx,edx
    div r11
    xchg rax,[rsp]
    div r11
    dec rdi
    add dl,48
    mov [rdi],dl
    pop rdx
    test rdx,rdx
    jnz 1b
    test rax,rax
    jnz 1b
    ret
