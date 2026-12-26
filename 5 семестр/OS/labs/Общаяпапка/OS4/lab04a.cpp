#include <iostream>
#include <unistd.h>
#include <stdio.h>
#include <pthread.h>
#include <sys/syscall.h>
using namespace std;

void* lab04x(void* arg)
{
    int N = *(int*)arg;
    if (N <= 0)
    {
        cerr << "N should be more than 0" << endl;
        return NULL;
    }
    char name[] = "User-cda69a5b";
    int nameLength = sizeof(name) / sizeof(name[0]);
    int nameIter = 0;

    for (int i = 0; i <= N; i++)
    {
        printf("%d - %d - %d - %c\n", getpid(), syscall(SYS_gettid), i, name[nameIter]);
        nameIter = (nameIter + 1) % nameLength;
        usleep(300000);
    }
    return NULL;
}
int main(int argc, char** argv)
{
    int parm1 = 50;
    int parm2 = 125;
    int parm3 = 100;
    pthread_t t1, t2, t3;

    pthread_create(&t1, NULL, lab04x, &parm1);
    pthread_create(&t2, NULL, lab04x, &parm2);

    lab04x(&parm3);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);

    cout << "threads finished" << endl;
    return 0;
}
