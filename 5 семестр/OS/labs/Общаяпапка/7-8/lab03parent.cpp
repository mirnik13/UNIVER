#include <iostream>
#include <unistd.h>
#include <string.h>
#include <sys/wait.h>
using namespace std;

int main(int argc, char** argv)
{
    int processAmount, from, to;
    if (argc < 4)
    {
        cerr << "usage: {process amount} {from} {to}" << endl;
        return 1;
    }
    processAmount = atoi(argv[1]);
    from = atoi(argv[2]);
    to = atoi(argv[3]);

    if (processAmount <= 0)
    {
        cerr << "process amount is 0 or less" << endl;
        return 1;
    }
    if (to < from)
    {
        cerr << "{to} should be more than {from}" << endl;
        return 1;
    }
    int totalNums = to - from + 1;
    int numsForOneProcess = totalNums / processAmount;
    int numsRemained = totalNums - (numsForOneProcess * processAmount);

    pid_t pids[processAmount];
    int readPipes[processAmount];
    int newFrom = from;

    for (int i = 0; i < processAmount; i++)
    {
        int newTo = newFrom + numsForOneProcess - 1;
        if (i == processAmount - 1)
        {
            newTo += numsRemained;
        }

        int pipes[2];
        if (pipe(pipes) == -1)
        {
            cerr << "create pipe error" << endl;
            return 1;
        }

        pid_t child = fork();
        if (child == 0)
        {
            close(pipes[0]);

            dup2(pipes[1], STDOUT_FILENO);
            dup2(pipes[1], STDERR_FILENO);

            close(pipes[1]);

            string sNewFrom = to_string(newFrom);
            string sNewTo = to_string(newTo);

            char* arguments[] = {
              (char*)"./client", (char*)sNewFrom.c_str(),(char*)sNewTo.c_str(), NULL };

            execvp("./client", arguments);

            cerr << "execvp error for child" << endl;
            exit(1);
        }
        else if (child > 0)
        {
            close(pipes[1]);
            pids[i] = child;
            readPipes[i] = pipes[0];

            cout << "process " << i << " created" << endl;
            newFrom = newTo + 1;
        }
        else
        {
            cerr << "fork fail" << endl;
            return 1;
        }
    }

    for (int i = 0; i < processAmount; i++)
    {
        cout << "process " << i << ": " << endl;

        char buffer[BUFSIZ];
        size_t bytesReaden;

        while ((bytesReaden = read(readPipes[i], buffer, BUFSIZ - 1)) > 0)
        {
            buffer[bytesReaden] = '\0';
            cout << buffer;
        }
        cout << endl;
        close(readPipes[i]);
    }
    for (int i = 0; i < processAmount; i++)
    {
        int waited;
        waitpid(pids[i], &waited, 0);
        if (WIFEXITED(waited))
        {
            cout << "process " << i << " finished" << endl;
        }
    }
    return 0;
}
