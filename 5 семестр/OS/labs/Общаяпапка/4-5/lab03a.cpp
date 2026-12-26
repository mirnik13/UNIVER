#include <iostream>
#include <unistd.h>
#include <sys/wait.h>
#include <stdlib.h>
#include <cstring>

using namespace std;

int main(int argc, char** argv)
{
    pid_t pi1, pi2;
    int waiting;

    pi1 = fork();
    if (pi1 == 0)
    {
        execlp("./lab03x", "./lab03x", "5", NULL);
        cerr << "pi1 fork fail" << endl;
        exit(1);
    }
    else if (pi1 > 0)
    {
        cout << "process pi1 created" << endl;
    }
    else
    {
        cerr << "pi1 failed" << endl;
        exit(1);
    }
    pi2 = fork();
    if (pi2 == 0)
    {
        setenv("ITER_NUM", "5", 1);
        execlp("./lab03x", "./lab03x", NULL);
        cerr << "pi2 fork fail" << endl;
        exit(1);
    }
    else if (pi2 > 0)
    {
        cout << "process pi2 created" << endl;
    }
    else
    {
        cerr << "pi2 failed" << endl;
    }

    cout << "waiting..." << endl;
    if (waitpid(pi1, &waiting, 0) == -1)
    {
        cerr << "error waitpid pi1" << endl;
    }
    else
    {
        cout << "pi1 completed" << endl;
    }

    if (waitpid(pi2, &waiting, 0) == -1)
    {
        cerr << "error waitpid pi2" << endl;
    }
    else
    {
        cout << "pi2 completed" << endl;
    }
    return 0;
}
