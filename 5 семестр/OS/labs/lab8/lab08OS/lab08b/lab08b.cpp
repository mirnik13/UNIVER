#include <stdio.h>
#include <windows.h>

int main() {
	SYSTEM_INFO sysInfo;
	GetSystemInfo(&sysInfo); // Получение параметров системы (архитектурный размер страницы)

	DWORD dwPageSize = sysInfo.dwPageSize; // Размер одной страницы (обычно 4096 байт)

	// ЭТАП 1: Резервирование адресного пространства (256 страниц)
	// MEM_RESERVE — бронирует адреса, но не выделяет физическую память или файл подкачки
	// PAGE_NOACCESS — запрет на любой доступ к зарезервированному региону
	LPVOID lpBaseAddress = VirtualAlloc(NULL, dwPageSize * 256, MEM_RESERVE, PAGE_NOACCESS);

	printf("-------- 1 stage ------------\n\n");

	if (lpBaseAddress == NULL) {
		printf("Failed to reserve pages");
		return 1;
	}

	printf("Pages address: %p\n\n", lpBaseAddress);
	system("pause");

	printf("-------- 2 stage ------------\n\n");

	// ЭТАП 2: Выделение (Commit) памяти для второй половины региона (128 страниц)
	// MEM_COMMIT — выделяет место в файле подкачки и готовит таблицы страниц
	// PAGE_READWRITE — разрешает чтение и запись в выделенную область
	LPVOID lpCommitAddress = VirtualAlloc((LPBYTE)lpBaseAddress + 128 * dwPageSize, dwPageSize * 128, MEM_COMMIT, PAGE_READWRITE);

	if (lpCommitAddress == NULL) {
		printf("Failed to commit physical memory");
		VirtualFree(lpBaseAddress, 0, MEM_RELEASE);
		return 1;
	}

	printf("Commited physical memory for second half\n");
	system("pause");

	printf("-------- 3 stage ------------\n\n");

	// ЭТАП 3: Доступ к памяти (Demand Paging)
	// Именно здесь происходит фактическое выделение физических кадров (frames) в ОЗУ
	// При первой попытке записи ОС обрабатывает Page Fault и выделяет реальную RAM
	int* ptr = (int*)lpCommitAddress;
	int count = (dwPageSize * 128) / (sizeof(int));

	for (int i = 0; i < count; i++) {
		ptr[i] = i; // Обращение к адресу инициирует подкачку страницы в Working Set
	}

	printf("Pages filled with numbers\n");
	system("pause");

	printf("-------- 4 stage ------------\n\n");

	// ЭТАП 4: Изменение атрибутов защиты
	// VirtualProtect меняет права доступа в таблицах страниц MMU процессора
	// PAGE_READONLY — запрещает любую запись в страницы (попытка записи вызовет падение)
	DWORD oldProtect;
	if (!VirtualProtect(lpCommitAddress, dwPageSize * 128, PAGE_READONLY, &oldProtect)) {
		printf("Failed to change protection");
		VirtualFree(lpBaseAddress, 0, MEM_RELEASE);
		return 1;
	}

	printf("Changed protection to READONLY\n");
	system("pause");

	printf("-------- 5 stage ------------\n\n");

	// ЭТАП 5: Декоммит памяти (освобождение физических ресурсов)
	// MEM_DECOMMIT — освобождает физическую память/файл подкачки
	// Но виртуальные адреса остаются зарезервированными (Reserved)
	if (!VirtualFree(lpCommitAddress, dwPageSize * 128, MEM_DECOMMIT)) {
		printf("Failed to decommit pages\n");
	}
	else {
		printf("Decommited pages\n");
	}

	system("pause");

	printf("-------- 6 stage ------------\n\n");

	// ЭТАП 6: Полное освобождение (Release)
	// MEM_RELEASE — освобождает диапазон виртуальных адресов для использования другими процессами
	// Размер (второй параметр) при RELEASE должен быть равен 0
	if (!VirtualFree(lpBaseAddress, 0, MEM_RELEASE)) {
		printf("Failed to release pages\n");
	}
	else {
		printf("Released pages\n");
	}

	system("pause");

	return 0;
}