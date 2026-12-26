.586P													; система подкоманд(процессор Pentium)
.MODEL FLAT, STDCALL									
includelib kernel32.lib																	
includelib user32.lib

ExitProcess PROTO :DWORD								
MessageBoxA PROTO :DWORD, :DWORD, :DWORD, :DWORD		

.STACK 4096												

.DATA													
		myBytes		BYTE	10h, 20h, 30h, 40h
		myWords		WORD	8Ah, 3Bh, 44h, 5Fh, 99h
		myDoubles	DWORD	1, 2, 3, 4, 5, 6, 7
		SUM			DWORD   0

		str0		db		"Мирон Никита, курс 2, ПИ 6 ", 0			
		str1		db		"Массив содержит 0 ", 0
		str2		db		"Массив не содержит 0 ", 0

.CODE													
main PROC												
start:	
		mov ESI, OFFSET myWords							
		mov AX, [ESI + 2]
		mov BX, [ESI + 0]

		mov edi, OFFSET myDoubles						
		mov ecx, lengthof myDoubles										
CYCLE:													
		mov eax, [edi]
		add SUM, eax
		add edi, type myDoubles
loop CYCLE												

		mov edi, OFFSET myDoubles						
		mov ecx, lengthof myDoubles									
CYCLE_2:
		mov eax, [edi]									
		add edi, type myDoubles							
		
		cmp eax, 0				
		jz  EXIT										

		loop CYCLE_2
		
		EXIT_2:													
		mov eax, SUM									
		mov EBX, 1
		invoke MessageBoxA, 0, offset str2, offset str0, 0	
		push 0											
		call ExitProcess								


		EXIT:													
		mov eax, SUM									
		mov EBX, 0
		invoke MessageBoxA, 0, offset str1, offset str0, 0	
		push 0											
		call ExitProcess								


main ENDP												

end main												