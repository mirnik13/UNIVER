#pragma once

namespace Call {
	
	int _cdecl cdeml(int x, int y, int z) {
		return x + y + z;
	} 
	int _stdcall cstd(int& x, int y, int z) {
		return x + y + z;
	}
	//Хранятся в регистрах, затем помещаются в стек
	int _fastcall cfst(int x, int y, int z, int s) {
		return x + y + z + s;
	}

}

