# System V x86-64. A failed call resets rsp before returning a status.
.intel_syntax noprefix
.text
.global kh_eval
.type kh_eval,@function
kh_eval:
    sub rsp,10248
    mov r8,rsp
    push rdi
    mov rdi,r8
    xor eax,eax
    mov ecx,1280
    rep stosq
    mov rdi,rsi
    mov ecx,128
    rep stosq
    pop rdi
    lea r9,[rsp-8]
    mov r10d,10000
    call program
    add rsp,10248
    ret
.size kh_eval,.-kh_eval
program:
.incbin "build/engine.bin"
.section .note.GNU-stack,"",@progbits
