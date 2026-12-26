.586
.MODEL FLAT, STDCALL
includelib libucrt.lib
includelib kernel32.lib
includelib "E:\Универ\3 семестр\КПО\Курсовой проект\MNV-courseproject\MNV-2024\Debug\StaticLibrary.lib"
ExitProcess PROTO :DWORD

casual PROTO : DWORD
printUint PROTO : DWORD
printString PROTO : DWORD
shiftChar PROTO : DWORD, : DWORD, : DWORD
stringCopy PROTO : DWORD, : DWORD
strconcat PROTO : DWORD, :DWORD
STRLEN PROTO : DWORD
BREAKL PROTO

print_error_les_zero PROTO
checkstringconcat PROTO : DWORD, :DWORD
print_error_str_literal_length_exceeded PROTO

foo PROTO : DWORD, : DWORD, : DWORD

.STACK 4096

.CONST


;Константы для предачи в shiftChar
charLeftShift BYTE 1,'['
charRightShift BYTE 1,']'

.data

foo@ch BYTE 252 DUP(0)
foo@str BYTE 252 DUP(0)
foo@number DWORD 0
foo@ui DWORD 0
main@str BYTE 252 DUP(0)

;Чтобы не сбивался счетчик, когда мы заходим в функцию SL
RemECX DWORD 0

.code
main PROC



INVOKE ExitProcess, 0
error_les_zero:
CALL print_error_les_zero
INVOKE ExitProcess, 1
error_str_literal_length_exceeded:
CALL print_error_str_literal_length_exceeded
INVOKE ExitProcess, 2
main ENDP


;-----------FUNCTION foo-----------

foo PROC uses EBX ECX EDX, foo@number_UINT : DWORD, foo@str_STRING : DWORD, foo@ch_CHAR : DWORD
PUSH foo@ch_CHAR
PUSH OFFSET foo@ch
CALL stringCopy
PUSH foo@str_STRING
PUSH OFFSET foo@str
CALL stringCopy
MOV EAX, foo@number_UINT
MOV foo@number, EAX
RET
foo ENDP
END MAIN
