    # Stein reduction after validation. Common powers of two are restored.
    test rsi,rsi
    jz 3f
    test rdi,rdi
    jnz 1f
    mov rdi,rsi
    ret
1:
    tzcnt r8,rax
    tzcnt rcx,rdi
    shrx rdi,rdi,rcx
2:
    tzcnt rcx,rsi
    shrx rsi,rsi,rcx
    mov rdx,rdi
    sub rdx,rsi
    mov rax,rsi
    cmovb rax,rdi
    sub rsi,rdi
    cmovb rsi,rdx
    mov rdi,rax
    jnz 2b
    shlx rdi,rdi,r8
3: ret
