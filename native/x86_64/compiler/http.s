# Single-user loopback HTTP. Only embedded assets and one local calculation route.
.section .rodata
addr: .short 2
.byte 34,61,127,0,0,1
.quad 0
timeout: .quad 4,0
one: .long 1
host: .ascii "host: 127.0.0.1:8765\r\n"
.set hlen,.-host
host2: .ascii "host: localhost:8765\r\n"
length: .ascii "content-length:"
.set llen,.-length
route: .ascii "POST /calculate HTTP/"
.set plen,.-route
get: .ascii "GET "
.macro header name,mime
\name:
.ascii "HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'\r\nContent-Type: \mime\r\n\r\n"
.set len\name,.-\name
.endm
header html,text/html
header css,text/css
header js,text/javascript
header svg,image/svg+xml
header json,application/json
header xmlmime,application/xml
header plain,text/plain
notfound: .ascii "HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n"
.set nlen,.-notfound
.macro asset path,mime,fname
.section .rodata
asset\@:
.ascii "/\path "
.set pathlen\@,.-asset\@
data\@:
.incbin "build/web/\fname"
.set size\@,.-data\@
.text
    mov esi,offset buf+4
    mov edi,offset asset\@
    mov ecx,offset pathlen\@
    repe cmpsb
    jne 5f
    mov esi,offset \mime
    mov edx,offset len\mime
    mov edi,r13d
    call send
    mov esi,offset data\@
    mov edx,offset size\@
    jmp respond
5:
.endm
.bss
.lcomm buf,81920
.text
server:
    mov eax,13
    mov edi,13
    mov esi,offset ignore
    xor edx,edx
    mov r10d,8
    syscall
    mov eax,41
    mov edi,2
    mov esi,1
    xor edx,edx
    syscall
    test eax,eax
    js fail
    mov r12d,eax
    mov edi,eax
    mov eax,54
    mov esi,1
    mov edx,2
    mov r10d,offset one
    mov r8d,4
    syscall
    mov eax,49
    mov edi,r12d
    mov esi,offset addr
    mov edx,16
    syscall
    test eax,eax
    js fail
    mov eax,50
    mov edi,r12d
    mov esi,16
    syscall
    test eax,eax
    js fail
accept:
    mov eax,43
    mov edi,r12d
    xor esi,esi
    xor edx,edx
    syscall
    test eax,eax
    js fail
    mov r13d,eax
    mov edi,eax
    mov eax,54
    mov esi,1
    mov edx,20
    mov r10d,offset timeout
    mov r8d,16
    syscall
    mov eax,54
    mov edx,21
    syscall
    mov r14d,offset buf
    mov ebx,r14d
headers:
    mov esi,r14d
    mov edx,offset buf+16384
    sub edx,esi
    jz reject
    xor eax,eax
    mov edi,r13d
    syscall
    test eax,eax
    jle disconnect
    add r14,rax
scan:
    lea rax,[rbx+4]
    cmp rax,r14
    ja headers
    cmp dword ptr [rbx],0x0a0d0a0d
    je parsed
    inc rbx
    jmp scan
parsed:
    add rbx,4
    mov r15d,offset buf
    xor ebp,ebp
    mov r11,-1
line:
    cmp r15,rbx
    jae dispatch
    mov rsi,r15
    mov edi,offset host
    mov ecx,offset hlen
    call matchci
    je hostok
    mov rsi,r15
    mov edi,offset host2
    mov ecx,offset hlen
    call matchci
    jne checklength
hostok:
    inc ebp
    jmp nextline
checklength:
    mov rsi,r15
    mov edi,offset length
    mov ecx,offset llen
    call matchci
    jne nextline
    cmp r11,-1
    jne reject
    xor r11d,r11d
1: cmp byte ptr [rsi],32
    jne 2f
    inc rsi
    jmp 1b
2: cmp rsi,rbx
    jae reject
    movzx eax,byte ptr [rsi]
    cmp al,13
    je nextline
    sub eax,48
    cmp eax,9
    ja reject
    imul r11,r11,10
    add r11,rax
    cmp r11,65535
    ja reject
    inc rsi
    jmp 2b
nextline:
    cmp r15,rbx
    jae dispatch
    inc r15
    cmp byte ptr [r15-1],10
    jne nextline
    jmp line
matchci:
    mov al,[rsi]
    cmp al,65
    jb 1f
    cmp al,90
    ja 1f
    or al,32
1: inc rsi
    cmp al,[rdi]
    jne 2f
    lea rdi,[rdi+1]
    loop matchci
2: ret
dispatch:
    cmp ebp,1
    jne reject
    mov esi,offset buf
    mov edi,offset route
    mov ecx,offset plen
    repe cmpsb
    je post
    mov esi,offset buf
    mov edi,offset get
    mov ecx,4
    repe cmpsb
    jne reject
    asset ,html,index.html
.include "build/assets.inc"
reject:
    mov esi,offset notfound
    mov edx,offset nlen
    jmp respond
post:
    cmp r11,65535
    ja reject
    mov [mem+2048],r11
    lea r15,[rbx+r11]
1: cmp r14,r15
    jae 2f
    mov rsi,r14
    mov rdx,r15
    sub rdx,rsi
    mov edi,r13d
    xor eax,eax
    syscall
    test eax,eax
    jle disconnect
    add r14,rax
    jmp 1b
2: mov rsi,rbx
    mov edi,offset mem+4096
    mov rcx,[mem+2048]
    rep movsb
    call execute
    push rsi
    push rdx
    mov edi,r13d
    mov esi,offset json
    mov edx,offset lenjson
    cmp byte ptr [mem+2064],0
    je 3f
    mov esi,offset xmlmime
    mov edx,offset lenxmlmime
3: call send
    pop rdx
    pop rsi
respond:
    mov edi,r13d
    call send
disconnect:
    mov edi,r13d
    mov eax,3
    syscall
    jmp accept
.section .rodata
ignore: .quad 1,0,0,0
