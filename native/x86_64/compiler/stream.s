# Fixed-size request and response stream, no libc. Status is the first word.
.intel_syntax noprefix
.bss
.lcomm request,256
.lcomm response,1032
.text
.global _start
_start:
    mov esi,offset request
    mov edx,256
read:
    xor eax,eax
    xor edi,edi
    syscall
    cmp rax,-4
    je read
    test rax,rax
    js error
    jz eof
    add rsi,rax
    sub rdx,rax
    jnz read
    mov edi,offset request
    mov esi,offset response+8
    call kh_eval
    mov [response],rax
    # A rejected record must never expose stale payload bytes from an earlier request.
    test rax,rax
    jz ready
    mov edi,offset response+8
    mov ecx,128
    xor eax,eax
    cld
    rep stosq
ready:
    mov esi,offset response
    mov edx,1032
write:
    mov eax,1
    mov edi,1
    syscall
    cmp rax,-4
    je write
    test rax,rax
    jle error
    add rsi,rax
    sub rdx,rax
    jnz write
    jmp _start
eof:
    cmp edx,256
    jne error
    xor edi,edi
    jmp exit
error:
    mov edi,1
exit:
    mov eax,60
    syscall
.section .note.GNU-stack,"",@progbits
