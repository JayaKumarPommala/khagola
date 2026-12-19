execute:
    cld
    push rbp
    push rbx
    push r12
    push r13
    push r14
    push r15
    mov rbp,rsp
    sub rsp,KHFRAME
    mov r14,rsp
    mov r15d,offset mem
    mov rdi,r15
    xor eax,eax
    mov ecx,256
    rep stosq
    lea rdi,[r15+2056]
    mov ecx,255
    rep stosq
.if PASS < 2
    lea rdi,[r15+70000]
    mov ecx,16000
    rep stosq
.else
    # Parsed fields, dynamic strings and events have a dominating write.
    mov byte ptr [r15+190000],0
.endif
    mov rdi,r14
    mov ecx,KHFRAME/8
    rep stosq
    mov rax,[r15+2048]
    mov byte ptr [r15+4096+rax],0
    mov r12d,6000000
    call kh_entry
    xor eax,eax
.Lreturn:
    mov rsp,rbp
    pop r15
    pop r14
    pop r13
    pop r12
    pop rbx
    pop rbp
    mov [status],eax
    mov edx,[mem+2056]
    mov esi,offset mem+200000
    test eax,eax
    jz 3f
    mov esi,offset invalid
    mov edx,offset ilen
    cmp byte ptr [mem+2064],0
    je 3f
    mov esi,offset invalidxml
    mov edx,offset xlen
3: ret
