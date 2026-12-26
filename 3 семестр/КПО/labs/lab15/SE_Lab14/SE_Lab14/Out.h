#pragma once

#include "In.h"
#include "Parm.h"
#include "Error.h"

namespace Out {

    struct OUT {
        std::ofstream* stream;   
        wchar_t outfile[256];    // Массив для хранения имени выходного файла (до 256 символов)
    };

    // Функция для инициализации структуры OUT и открытия файла для записи
    OUT getout(const wchar_t* outfile);

    // Функция для записи данных из структуры In::IN в выходной файл
    void WriteOut(OUT& out, const In::IN& in);

    // Функция для записи информации об ошибках в выходной файл
    void WriteError(OUT& out, const Error::ERROR& error);

    // Функция для закрытия выходного файла и освобождения ресурсов
    void Close(OUT& out);
}

