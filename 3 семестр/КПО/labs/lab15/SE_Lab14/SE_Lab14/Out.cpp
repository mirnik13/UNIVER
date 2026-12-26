#include "stdafx.h"
#include "Out.h"
#include "In.h"
#include "Error.h"

using namespace std;

namespace Out
{
    // Функция для инициализации структуры вывода и открытия файла для записи
    OUT getout(const wchar_t* outfile) {
        OUT out;
        // Открываем поток файла на запись в текстовом режиме с перезаписью содержимого
        out.stream = new std::ofstream(outfile, std::ios::out | std::ios::trunc);
        if (!out.stream->is_open()) {  
            delete out.stream;         
            throw ERROR_THROW(112);   
        }
        // Копируем имя выходного файла в поле 'outfile' структуры 'OUT'
        wcscpy_s(out.outfile, _countof(out.outfile), outfile);
        return out;
    }

    // Функция для записи содержимого из структуры 'in' в выходной файл
    void WriteOut(OUT& out, const In::IN& in) {
        if (out.stream && out.stream->is_open()) {  // Проверяем, открыт ли поток файла
            // Преобразуем unsigned char* в char* и записываем в файл
            for (size_t i = 0; i < in.size; ++i) {
                *out.stream << static_cast<char>(in.text[i]);
            }
        }
    }

    // Функция для записи информации об ошибках в выходной файл
    void WriteError(OUT& out, const Error::ERROR& error) {
        if (out.stream && out.stream->is_open()) {  // Проверяем, открыт ли поток файла
            *out.stream << "--- Ошибки --- " << endl;  // Записываем заголовок ошибки
            *out.stream << "Ошибка " << error.id << ": " << error.message << endl;  // Записываем ID и сообщение об ошибке

            // Если указана строка и позиция ошибки, записываем их
            if (error.inext.line != -1) {
                *out.stream << "Строка " << error.inext.line << " позиция: " << error.inext.col << endl << endl;
            }
        }
    }

    // Функция для закрытия выходного файла и освобождения ресурсов
    void Close(OUT& out) {
        if (out.stream) {  // Проверяем, был ли создан поток файла
            if (out.stream->is_open()) {  // Если файл открыт, закрываем его
                out.stream->close();
            }
            delete out.stream;  // Удаляем объект потока
            out.stream = nullptr;  // Обнуляем указатель на поток
        }
    }
}

