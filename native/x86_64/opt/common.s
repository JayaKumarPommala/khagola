.Linvalid:
    mov eax,1
    jmp .Lreturn
.Loverflow:
    mov eax,2
    jmp .Lreturn
.Lfuel:
    mov eax,3
    jmp .Lreturn
.Lgcd:
    mov rax,rdi
    or rax,rsi
    js .Loverflow
.if PASS >= 11
.include "opt/gcd.s"
.endif
    mov rax,rdi
    test rsi,rsi
    jz 2f
1:
    xor edx,edx
    div rsi
    mov rax,rsi
    mov rsi,rdx
    test rdx,rdx
    jnz 1b
2: mov rdi,rax
    ret
.Lsame:
    xor eax,eax
1: mov dl,[rdi+rax]
    cmp dl,[rsi+rax]
    jne 2f
    inc rax
    test dl,dl
    jne 1b
2: sete dil
    movzx edi,dil
    ret
.Ldec:
    mov rax,rdi
    mov ecx,10
1: xor edx,edx
    div rcx
    dec rsi
    add dl,48
    mov [rsi],dl
    test rax,rax
    jnz 1b
    mov rdi,rsi
    ret
