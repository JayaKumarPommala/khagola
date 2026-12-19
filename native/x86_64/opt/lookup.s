# All compared keys lie in the padded literal pool or the request arena.
kh_find:
    mov rcx,[r14+V_fields]
    test ecx,ecx
    jz .Labsent
    lea r8,[r15+70000]
    movzx eax,byte ptr [rsi]
1: cmp [r8],rdi
    jne 4f
    mov r9,[r8+8]
    cmp [r9],al
    jne 4f
    xor edx,edx
2: mov r10b,[rsi+rdx]
    cmp [r9+rdx],r10b
    jne 4f
    inc edx
    test r10b,r10b
    jne 2b
    mov rdi,[r8+16]
    ret
4: add r8,24
    dec ecx
    jne 1b
.Labsent:
    xor edi,edi
    ret
kh_listed:
    xor edx,edx
1: mov al,[rsi+rdx]
    test al,al
    je 2f
    cmp al,124
    je 2f
    cmp al,[rdi+rdx]
    jne 3f
    inc edx
    jmp 1b
2: cmp byte ptr [rdi+rdx],0
    je 6f
3: add rsi,rdx
4: mov al,[rsi]
    inc rsi
    cmp al,124
    je kh_listed
    test al,al
    jnz 4b
    xor edi,edi
    ret
6: mov edi,1
    ret
