// lab07x.cpp
#include <iostream>
#include <ctime>
#include <vector>

bool is_prime(int n) {
    if (n <= 1) return false;
    for (int i = 2; i * i <= n; i++)
        if (n % i == 0) return false;
    return true;
}

int main(int argc, char* argv[]) {
    int run_seconds = (argc > 1) ? std::stoi(argv[1]) : 10;

    struct timespec start, current;
    clock_gettime(CLOCK_MONOTONIC, &start);

    int num = 2;
    int found = 0;

    while (true) {
        if (is_prime(num)) {
            found++;
            std::cout << found << ". " << num << std::endl;
        }
        num++;

        clock_gettime(CLOCK_MONOTONIC, &current);
        double elapsed = (current.tv_sec - start.tv_sec) +
            (current.tv_nsec - start.tv_nsec) * 1e-9;

        if (elapsed >= run_seconds) {
            std::cout << "Process finished. Work time: " << elapsed << " sec" << std::endl;
            break;
        }
    }
    return 0;
}