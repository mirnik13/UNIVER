// lab07b.cpp
#include <iostream>
#include <ctime>

double get_time(clockid_t clk_id) {
    struct timespec ts;
    clock_gettime(clk_id, &ts);
    return ts.tv_sec + ts.tv_nsec * 1e-9;
}

int main() {
    unsigned long long count = 0;
    double start_cpu = get_time(CLOCK_PROCESS_CPUTIME_ID);
    double start_real = get_time(CLOCK_REALTIME);

    bool five = false, ten = false;

    while (true) {
        count++;
        double current_cpu = get_time(CLOCK_PROCESS_CPUTIME_ID) - start_cpu;

        if (current_cpu >= 5.0 && !five) {
            std::cout << "5 sec (CPU): " << count << " iterations" << std::endl;
            five = true;
        }
        if (current_cpu >= 10.0 && !ten) {
            std::cout << "10 sec (CPU): " << count << " iterations" << std::endl;
            ten = true;
        }
        if (current_cpu >= 15.0) {
            std::cout << "Total 15 sec (CPU): " << count << " iterations" << std::endl;
            break;
        }
    }

    double end_real = get_time(CLOCK_REALTIME);
    std::cout << "Real time elapsed: " << end_real - start_real << " seconds" << std::endl;

    return 0;
}