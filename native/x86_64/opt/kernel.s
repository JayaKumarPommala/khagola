.global kh_eval
kh_eval:
    push rbp
    push rbx
    push r12
    push r13
    push r14
    push r15
    mov rbp,rsp
    sub rsp,KHFRAME
    mov r14,rsp
    mov r15,rdi
    mov r13,rsi
    xor eax,eax
    mov rdi,r14
    mov ecx,KHFRAME/8
    rep stosq
    mov rdi,r13
    mov ecx,128
    rep stosq
    mov r12d,10000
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
    ret
