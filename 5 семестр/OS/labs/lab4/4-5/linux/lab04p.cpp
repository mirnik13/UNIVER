void* ThreadFunc(void* parm)
{
    int* range = (int*)parm;
    int start = range[0];
    int end = range[1];
    delete[] range;

    pthread_once(&once_control, InitTLS);

    int* tlsBuff = new int[MAX_PRIMES_PER_THREAD];
    int lCount = 0;
    pthread_setspecific(tls_key, tlsBuff);
    for (int i = start; i <= end; i++)
    {
        if (IsPrime(i))
        {
            if (lCount < MAX_PRIMES_PER_THREAD)
            {
                tlsBuff[lCount++] = i;
            }
            else break;

        }
    }
    pthread_mutex_lock(&cs);
    for (int i = 0; i < lCount; i++)
    {
        primes[primesCount++] = tlsBuff[i];
    }
    pthread_mutex_unlock(&cs);
    delete[] tlsBuff;
    pthread_setspecific(tls_key, nullptr);

    return nullptr;
}
