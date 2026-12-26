#include <iostream>
#include <unistd.h>
#include <stdlib.h>
#include <cstring>
using namespace std;

int main(int argc, char** argv) {
    int iter = -1;
    if (argc < 2) {


        const char* envParm = getenv("ITER_NUM");
        iter = atoi(envParm);
        cout << "env parameter: " << iter << endl;

    }
    else {

        iter = atoi(argv[1]);
        cout << "cmd parm: " << iter << endl;

    }
    if (iter > 0) {
        for (int i = 0; i < iter; i++) {
            cout << "PID: " << getpid() << endl;
            usleep(500000);
        }
    }
    else {
        cout << "parm is less than 0 or not found" << endl;
        exit(1);
    }
    return 0;
}
