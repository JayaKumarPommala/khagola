# Khagola integer profile, bootstrap compiler, Linux x86-64.
# stdin: whitespace-delimited .kha. stdout: position-independent function.
# Compiler registers: r12 source, r13 output, r14 data depth, r15 open scopes.
# Compiled code: rdi input, rsi output, r8 cells, r9 saved stack, r10 fuel.
.intel_syntax noprefix
.section .bss
.lcomm source,131073
.lcomm code,8388608
.lcomm names,65536
.lcomm scopes,16384
.lcomm cells,8
.lcomm symbols,8
.lcomm kind,8
.lcomm entry,8
.lcomm pending,8
.lcomm last,8

.section .rodata
# Each dictionary record has a NUL-terminated name, consumed and produced
# stack counts, and a byte length followed by machine code. A leading 255
# instead of the consumed count denotes a compiler directive.
.macro directive name, target
    .asciz "\name"
    .byte 255
    .quad \target
.endm
.macro prim name, take, give
    .asciz "\name"
    .byte \take, \give
    .short 2f-1f
1:
.endm
.macro done
2:
.endm
.macro failcode status
    mov eax,\status
    mov rsp,r9
    ret
.endm
.macro guard ok, status=2
    \ok 5f
    failcode \status
5:
.endm
.macro binary name,op
    prim \name,2,1
    pop rcx
    pop rax
    \op rax,rcx
    push rax
    done
.endm
.macro checked name,op
    prim \name,2,1
    pop rcx
    pop rax
    \op rax,rcx
    guard jno
    push rax
    done
.endm
.macro comparison name,cond
    prim \name,2,1
    pop rcx
    pop rax
    cmp rax,rcx
    \cond al
    movzx eax,al
    push rax
    done
.endm
.macro divrem name,reg
    prim \name,2,1
    pop rcx
    pop rax
    test rcx,rcx
    guard jg
    cqo
    idiv rcx
    test rdx,rdx
    jns 4f
    add rdx,rcx
    dec rax
4: push \reg
    done
.endm
dictionary:
    directive sink,defsink
    directive map,defmap
    directive pair,defpair
    directive fn,defn
    directive engine,defengine
    prim memory,0,1
    push rdi
    done
    prim calculate,0,0
    push r8
    push r9
    push r10
    push rdi
    push rsi
    call rsi
    pop rsi
    pop rdi
    pop r10
    pop r9
    pop r8
    test eax,eax
    jz 6f
    mov rsp,r9
    ret
6:
    done
    prim peek,1,1
    pop rcx
    movzx eax,byte ptr [rcx]
    push rax
    done
    prim poke,2,0
    pop rcx
    pop rax
    mov [rcx],al
    done
    prim load,1,1
    pop rax
    push qword ptr [rax]
    done
    prim put,2,0
    pop rcx
    pop rax
    mov [rcx],rax
    done
    prim real,1,1
    fild qword ptr [rsp]
    fstp qword ptr [rsp]
    done
    prim round,1,1
    fld qword ptr [rsp]
    fistp qword ptr [rsp]
    done
.macro floatop name,op
    prim \name,2,1
    fld qword ptr [rsp+8]
    \op qword ptr [rsp]
    add rsp,8
    fstp qword ptr [rsp]
    done
.endm
    floatop f+,fadd
    floatop f-,fsub
    floatop f*,fmul
    floatop f/,fdiv
.macro unary name,op
    prim \name,1,1
    fld qword ptr [rsp]
    \op
    fstp qword ptr [rsp]
    done
.endm
    unary sin,fsin
    unary cos,fcos
    unary sqrt,fsqrt
    unary abs,fabs
    prim atan2,2,1
    fld qword ptr [rsp+8]
    fld qword ptr [rsp]
    fpatan
    add rsp,8
    fstp qword ptr [rsp]
    done
    prim pi,0,1
    fldpi
    sub rsp,8
    fstp qword ptr [rsp]
    done
    prim same,2,1
    pop rax
    pop rcx
3: mov dl,[rax]
    cmp dl,[rcx]
    jne 4f
    inc rax
    inc rcx
    test dl,dl
    jnz 3b
4: sete al
    movzx eax,al
    push rax
    done
    prim sumratio,5,1
    call [rdi+2072]
    add rsp,40
    push rax
    done
    prim wide,4,1
    pop rcx
    pop r11
    pop rdx
    pop rax
    imul rdx
    push rdi
    mov rdi,r11
    sar rdi,63
    add rax,r11
    adc rdx,rdi
    mov rdi,rdx
    test rdx,rdx
    jns 4f
    neg rax
    adc rdx,0
    neg rdx
4: mov r11d,10
3: push rax
    mov rax,rdx
    xor edx,edx
    div r11
    xchg rax,[rsp]
    div r11
    add dl,48
    dec rcx
    mov [rcx],dl
    pop rdx
    test rdx,rdx
    jnz 3b
    test rax,rax
    jnz 3b
    test rdi,rdi
    jns 5f
    dec rcx
    mov byte ptr [rcx],45
5: pop rdi
    push rcx
    done
    prim decimal,2,1
    pop rcx
    pop rax
    mov r11d,10
3: xor edx,edx
    div r11
    add dl,48
    dec rcx
    mov [rcx],dl
    test rax,rax
    jnz 3b
    push rcx
    done
    directive stage,defstage
    directive formula,defformula
    directive neuron,defneuron
    directive if,if_open
    directive else,otherwise
    directive while,loop_open
    directive do,condition
    directive end,finish
    directive ->,assign
    checked +,add
    checked -,sub
    checked *,imul
    binary and,and
    binary or,or
    binary xor,xor
    prim store,2,0
    pop rcx
    pop rax
    cmp rcx,255
    guard jbe,1
    mov [r8+8*rcx+8192],rax
    done
    prim fetch,1,1
    pop rax
    cmp rax,255
    guard jbe,1
    push qword ptr [r8+8*rax+8192]
    done
    comparison eq,sete
    comparison ne,setne
    comparison lt,setl
    comparison le,setle
    comparison gt,setg
    comparison ge,setge
    divrem /,rax
    divrem %,rdx
# Floor and remainder of nonnegative a*b/c without a narrow product.
.macro scaled name,reg
    prim \name,3,1
    pop rcx
    pop r11
    pop rax
    test rcx,rcx
    guard jg
    test r11,r11
    guard jns
    test rax,rax
    guard jns
    mul r11
    cmp rdx,rcx
    guard jb
    div rcx
    test rax,rax
    guard jns
    push \reg
    done
.endm
    scaled muldiv,rax
    scaled mulrem,rdx
    prim not,1,1
    pop rax
    test rax,rax
    sete al
    movzx eax,al
    push rax
    done
    prim shl,2,1
    pop rcx
    pop rax
    cmp rcx,63
    guard jbe
    shl rax,cl
    push rax
    done
    prim shr,2,1
    pop rcx
    pop rax
    cmp rcx,63
    guard jbe
    shr rax,cl
    push rax
    done
    prim below,4,1
    # a b c d -> (a*d < c*b), signed full 128-bit products.
    pop rcx
    pop r11
    pop rdx
    pop rax
    test rcx,rcx
    guard jg
    test rdx,rdx
    guard jg
    push rdx
    imul rcx
    mov rcx,rax
    mov rax,r11
    mov r11,rdx
    pop rdx
    imul rdx
    sub rcx,rax
    sbb r11,rdx
    setl al
    movzx eax,al
    push rax
    done
    prim gcd,2,1
    pop rcx
    pop rax
    test rcx,rcx
    guard jns
    test rax,rax
    guard jns
3: test rcx,rcx
    jz 4f
    xor edx,edx
    div rcx
    mov rax,rcx
    mov rcx,rdx
    jmp 3b
4: push rax
    done
    prim input,1,1
    pop rax
    cmp rax,31
    guard jbe,1
    push qword ptr [rdi+8*rax]
    done
    prim emit,2,0
    pop rcx
    pop rax
    cmp rcx,127
    guard jbe,1
    mov [rsi+8*rcx],rax
    done
    prim require,1,0
    pop rax
    test rax,rax
    guard jnz,1
    done
    prim count,1,1
    pop rax
    xor ecx,ecx
3: test rax,rax
    jz 4f
    lea rdx,[rax-1]
    and rax,rdx
    inc ecx
    jmp 3b
4: push rcx
    done
    .byte 0
error: .ascii "khc: invalid token or stack/control shape near: "
.set errlen,.-error
newline: .byte 10

.text
.global _start
_start:
    mov r12,offset source
read:
    xor edi,edi
    mov rsi,r12
    mov edx,offset source+131072
    sub rdx,r12
    jz bad
    xor eax,eax
    syscall
    test rax,rax
    js bad
    jz compile
    add r12,rax
    jmp read
compile:
    # Reject embedded NULs rather than accepting a truncated source.
    mov rcx,r12
    sub rcx,offset source
    jz bad
    mov rdi,offset source
    xor eax,eax
    repne scasb
    je bad
    mov r12,offset source
    mov r13,offset code
    mov r15,offset scopes
    mov byte ptr [r13],0xe9
    add r13,5
next:
    cmp r13,offset code+8388480
    ja bad
    cmp r14,256
    ja bad
    cmp r15,offset scopes+16320
    ja bad
    mov al,[r12]
    test al,al
    jz eof
    inc r12
    cmp al,32
    jbe next
    cmp al,34
    je string
    cmp al,35
    jne token
comment:
    cmp byte ptr [r12],0
    je eof
    inc r12
    cmp byte ptr [r12-1],10
    jne comment
    jmp next
string:
    call inside
    cmp qword ptr [pending],0
    jne bad
    mov byte ptr [r13],0xe8
    add r13,5
    mov rdx,r13
3: mov al,[r12]
    inc r12
    test al,al
    jz bad
    cmp al,34
    je 4f
    cmp r13,offset code+8388480
    ja bad
    mov [r13],al
    inc r13
    jmp 3b
4: mov byte ptr [r13],0
    inc r13
    mov rax,r13
    sub rax,rdx
    mov [rdx-4],eax
    jmp pushed
token:
    lea rbx,[r12-1]
    mov [last],rbx
3: cmp byte ptr [r12],32
    jbe 4f
    inc r12
    jmp 3b
4: mov rbp,r12
    sub rbp,rbx
    cmp rbp,80
    ja bad
    cmp byte ptr [r12],0
    je 6f
    mov byte ptr [r12],0
    inc r12
6: mov rdx,offset dictionary
lookup:
    mov rsi,rbx
    mov rdi,rdx
    call match
    je builtin
3: cmp byte ptr [rdx],0
    je 4f
    inc rdx
    jmp 3b
4: inc rdx
    cmp byte ptr [rdx],255
    jne 3f
    add rdx,9
    jmp 4f
3: movzx eax,word ptr [rdx+2]
    lea rdx,[rdx+4+rax]
4: cmp byte ptr [rdx],0
    jne lookup
    # Nonnegative literals, decimal only.
    cmp byte ptr [rbx],48
    jb named
    cmp byte ptr [rbx],57
    ja named
    call inside
    cmp qword ptr [pending],0
    jne bad
    xor eax,eax
    mov rsi,rbx
3: movzx ecx,byte ptr [rsi]
    test ecx,ecx
    jz 4f
    sub ecx,48
    cmp ecx,9
    ja bad
    imul rax,rax,10
    jo bad
    add rax,rcx
    jo bad
    inc rsi
    jmp 3b
4: cmp rax,2147483647
    ja 3f
    mov byte ptr [r13],0x68
    mov [r13+1],eax
    add r13,5
    jmp pushed
3: mov word ptr [r13],0xb848
    mov [r13+2],rax
    mov byte ptr [r13+10],0x50
    add r13,11
pushed:
    inc r14
    jmp next
match:
    mov al,[rsi]
    cmp al,[rdi]
    jne 3f
    inc rsi
    inc rdi
    test al,al
    jnz match
3: ret
builtin:
    cmp qword ptr [pending],0
    jne bad
    cmp byte ptr [rdi],255
    je 3f
    call inside
    movzx eax,byte ptr [rdi]
    sub r14,rax
    jc bad
    movzx eax,byte ptr [rdi+1]
    add r14,rax
    movzx ecx,word ptr [rdi+2]
    lea rsi,[rdi+4]
    mov rdi,r13
    rep movsb
    mov r13,rdi
    jmp next
3: jmp [rdi+1]
inside:
    cmp qword ptr [kind],0
    je bad
    ret
# Symbols are [name, kind, value, reserved]. 1=cell, 2=stage, 3=formula, 4=neuron.
named:
    mov rdx,offset names
    mov r11,[symbols]
find:
    test r11,r11
    jz create
    mov rdi,[rdx]
    mov rsi,rbx
    call match
    je found
    add rdx,32
    dec r11
    jmp find
create:
    mov rax,[pending]
    test rax,rax
    jz bad
    cmp qword ptr [symbols],2048
    jae bad
    inc qword ptr [symbols]
    mov [rdx],rbx
    mov [rdx+8],rax
    cmp rax,1
    je newcell
    mov [rdx+16],r13
    mov [kind],rax
    cmp rax,6
    jb 4f
    cmp rax,8
    jb 3f
    mov byte ptr [r13],0x50
    inc r13
    inc r14
3: mov byte ptr [r13],0x51
    inc r13
    inc r14
4: mov qword ptr [pending],0
    jmp next
newcell:
    mov rax,[cells]
    cmp rax,8192
    jae bad
    mov [rdx+16],rax
    add qword ptr [cells],8
found:
    call inside
    mov rax,[pending]
    cmp qword ptr [rdx+8],1
    jne invoke
    # push [r8 + disp32] or pop [r8 + disp32]
    cmp rax,1
    ja bad
    mov byte ptr [r13],0x41
    mov word ptr [r13+1],0xb0ff
    test rax,rax
    jz 3f
    mov word ptr [r13+1],0x808f
    mov qword ptr [pending],0
    test r14,r14
    jz bad
    sub r14,2
3: mov eax,[rdx+16]
    mov [r13+3],eax
    add r13,7
    jmp pushed
invoke:
    test rax,rax
    jnz bad
    mov rax,[rdx+16]
    cmp rax,[entry]
    je bad
    cmp qword ptr [rdx+8],6
    jb 4f
    sub r14,1
    jc bad
    mov byte ptr [r13],0x59
    inc r13
    cmp qword ptr [rdx+8],8
    jb 4f
    sub r14,1
    jc bad
    mov byte ptr [r13],0x58
    inc r13
4: mov byte ptr [r13],0xe8
    add r13,5
    sub rax,r13
    mov [r13-4],eax
    cmp qword ptr [rdx+8],2
    je next
    cmp qword ptr [rdx+8],6
    je next
    cmp qword ptr [rdx+8],8
    je next
    mov byte ptr [r13],0x50
    inc r13
    jmp pushed
assign:
    call inside
    mov qword ptr [pending],1
    jmp next
defsink:
    mov eax,6
    jmp define
defmap:
    mov eax,7
    jmp define
defpair:
    mov eax,8
    jmp define
defn:
    mov eax,9
    jmp define
defstage:
    mov eax,2
    jmp define
defformula:
    mov eax,3
    jmp define
defneuron:
    mov eax,4
define:
    cmp qword ptr [kind],0
    jne bad
    cmp qword ptr [entry],0
    jne bad
    mov [pending],rax
    mov [entry],r13
    jmp next
defengine:
    cmp qword ptr [kind],0
    jne bad
    cmp qword ptr [entry],0
    jne bad
    mov qword ptr [kind],5
    mov [entry],r13
    mov rax,r13
    sub rax,offset code+5
    mov [code+1],eax
    jmp next
# Scope entries contain kind, incoming depth, jump operand, loop head.
loop_open:
    call inside
    mov qword ptr [r15],1
    mov [r15+8],r14
    mov [r15+24],r13
    add r15,32
    # Each loop test consumes one unit of request fuel.
    mov rdi,r13
    mov rsi,offset fueltest
    mov ecx,offset fuelend-fueltest
    rep movsb
    mov r13,rdi
    jmp next
fueltest:
    dec r10
    guard jns,3
fuelend:
condition:
    cmp r15,offset scopes
    je bad
    sub r15,32
    cmp qword ptr [r15],1
    jne bad
    lea rax,[r14-1]
    cmp rax,[r15+8]
    jne bad
    mov qword ptr [r15],2
    jmp cond
if_open:
    call inside
    mov qword ptr [r15],3
cond:
    sub r14,1
    jc bad
    mov [r15+8],r14
    # pop rax, test rax,rax, jz rel32
    mov dword ptr [r13],0xc0854858
    mov word ptr [r13+4],0x840f
    add r13,10
    mov [r15+16],r13
    add r15,32
    jmp next
otherwise:
    cmp r15,offset scopes
    je bad
    cmp qword ptr [r15-32],3
    jne bad
    mov qword ptr [r15-32],4
    mov rax,[r15-24]
    mov [r15-24],r14
    mov r14,rax
    mov byte ptr [r13],0xe9
    add r13,5
    mov rdx,[r15-16]
    mov [r15-16],r13
    jmp patch
finish:
    call inside
    cmp r15,offset scopes
    je close_def
    sub r15,32
    cmp [r15+8],r14
    jne bad
    cmp qword ptr [r15],1
    je bad
    cmp qword ptr [r15],2
    jne 3f
    mov byte ptr [r13],0xe9
    add r13,5
    mov rax,[r15+24]
    sub rax,r13
    mov [r13-4],eax
3: mov rdx,[r15+16]
patch:
    mov rax,r13
    sub rax,rdx
    mov [rdx-4],eax
    jmp next
close_def:
    mov rax,[kind]
    cmp rax,5
    je close_engine
    cmp rax,2
    je close_stage
    cmp rax,6
    je close_stage
    cmp rax,8
    je close_stage
    dec r14
    mov byte ptr [r13],0x58
    inc r13
    cmp rax,4
    jne close_stage
    mov rdi,r13
    mov rsi,offset bitcheck
    mov ecx,offset bitend-bitcheck
    rep movsb
    mov r13,rdi
    jmp close_stage
bitcheck:
    cmp rax,1
    guard jbe,1
bitend:
close_stage:
    mov qword ptr [entry],0
    jmp closed
close_engine:
    mov word ptr [r13],0xc031
    add r13,2
closed:
    test r14,r14
    jnz bad
    mov byte ptr [r13],0xc3
    inc r13
    mov qword ptr [kind],0
    jmp next
eof:
    cmp qword ptr [entry],0
    je bad
    cmp qword ptr [kind],0
    jne bad
    cmp qword ptr [pending],0
    jne bad
    mov rsi,offset code
    mov rdx,r13
    sub rdx,rsi
3: mov eax,1
    mov edi,1
    syscall
    test rax,rax
    jle bad
    add rsi,rax
    sub rdx,rax
    jnz 3b
    xor edi,edi
    jmp exit
bad:
    mov eax,1
    mov edi,2
    mov rsi,offset error
    mov edx,errlen
    syscall
    mov rsi,[last]
    test rsi,rsi
    jz 3f
    mov rdx,rbp
    mov eax,1
    syscall
3: mov eax,1
    mov edi,2
    mov rsi,offset newline
    mov edx,1
    syscall
    mov edi,1
exit:
    mov eax,60
    syscall
