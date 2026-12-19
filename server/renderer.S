// GNU as includes the packed bytes without expanding the city list into C literals.
.section .rodata
.global kh_renderer
.hidden kh_renderer
kh_renderer:
.incbin "build/renderer.bin"
.section .note.GNU-stack,""
