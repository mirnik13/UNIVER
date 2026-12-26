#include <unistd.h>
#include <iostream>
#include <stdio.h>
#include <string>
#include <sys/syscall.h>
#include <pthread.h>

using namespace std;
int main(int argc, char** argv)
{
    int N;
    char name[] = "User-cda69a5b";
    int nameLength = sizeof(name) / sizeof(name[0]);
    int nameIter = 0;
    if (argc <= 1)
    {
        cerr << "usage: ./lab04x {N}" << endl;
        return 1;
    }

    N = atoi(argv[1]);
    if (N <= 0)
    {
        cerr << "N should be more than zero" << endl;
        return 1;
    }
    for (int i = 0; i <= N; i++)
    {
        printf("%d - %ld - %d - %c\n", getpid(), syscall(SYS_gettid), i, name[nameIter]);
        nameIter = (nameIter + 1) % nameLength;
        usleep(300000);
    }
    return 0;
}
