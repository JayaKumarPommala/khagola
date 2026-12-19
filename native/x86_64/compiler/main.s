.intel_syntax noprefix
.bss
.lcomm mem,2400000
.lcomm lines,65536
.text
.global _start
_start:
    xor r14d,r14d
    xor r15d,r15d
    cmp qword ptr [rsp],1
    je stdin
    mov rsi,[rsp+16]
    mov edi,offset serveflag
    mov ecx,8
    repe cmpsb
    je server
    mov rsi,[rsp+16]
    mov edi,offset linesflag
    mov ecx,8
    repe cmpsb
    jne fail
    mov dword ptr [streaming],1
stdin:
    mov esi,offset mem+4096
    mov edx,65536
    cmp dword ptr [streaming],0
    je read
nextlinebyte:
    cmp r14,r15
    jb got
    push rsi
    mov esi,offset lines
    mov edx,65536
    xor edi,edi
    xor eax,eax
    syscall
    pop rsi
    test eax,eax
    js fail
    jz eof
    mov r14d,offset lines
    lea r15,[r14+rax]
got:
    mov al,[r14]
    inc r14
    mov [rsi],al
    inc rsi
    cmp rsi,offset mem+4096+65536
    jae fail
    cmp al,10
    jne nextlinebyte
    jmp eof
read:
    xor eax,eax
    xor edi,edi
    syscall
    test rax,rax
    js fail
    jz eof
    add rsi,rax
    cmp rsi,offset mem+4096+65536
    jae fail
    cmp dword ptr [streaming],0
    je 1f
    cmp byte ptr [rsi-1],10
    je eof
    jmp read
1: sub rdx,rax
    jmp read
eof:
    sub rsi,offset mem+4096
    jnz 4f
    cmp dword ptr [streaming],0
    jne success
4: mov [mem+2048],rsi
    call execute
    mov edi,1
    call send
    cmp dword ptr [streaming],0
    jne stdin
    cmp dword ptr [status],0
    jne fail
success:
    xor edi,edi
    jmp exit
fail:
    mov edi,1
exit:
    mov eax,60
    syscall
send:
    mov eax,1
    syscall
    test rax,rax
    jle 2f
    add rsi,rax
    sub rdx,rax
    jnz send
2: ret
invoke:
    lea rsi,[rdi+256]
    jmp kh_eval
.include "compiler/rational.s"
execute:
    cld
    mov edi,offset mem
    xor eax,eax
    mov ecx,256
    rep stosq
    mov edi,offset mem+2056
    mov ecx,255
    rep stosq
    mov edi,offset mem+70000
    mov ecx,16000
    rep stosq
    mov rax,[mem+2048]
    mov byte ptr [mem+4096+rax],0
    sub rsp,10248
    mov r8,rsp
    mov rdi,rsp
    xor eax,eax
    mov ecx,1280
    rep stosq
    mov edi,offset mem
    mov qword ptr [mem+2072],offset sumratio
    mov esi,offset invoke
    lea r9,[rsp-8]
    mov r10d,6000000
    call app
    add rsp,10248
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
app:
.incbin "build/app.bin"
.bss
.lcomm status,4
.lcomm streaming,4
.section .rodata
serveflag: .asciz "--serve"
linesflag: .asciz "--lines"
invalid: .ascii "{\"error\":\"Invalid request or arithmetic limit\"}\n"
.set ilen,.-invalid
invalidxml: .ascii "<response><error>Invalid request or arithmetic limit</error></response>\n"
.set xlen,.-invalidxml
.text
.include "compiler/http.s"
.section .note.GNU-stack,"",@progbits
