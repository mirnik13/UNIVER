#include <tchar.h>
#include <iostream>
#include <locale>
#include <cwchar>
#include "FST.h"
#define RETURN 'R'
#define SPACE 'S'
#define CALC 'C'
#define PRINT 'P'
#define END 'E'
#define LAMBDA 'L'
#define POINT ';'

int _tmain(int argc, _TCHAR* argv[])
{
    setlocale(LC_ALL, "rus");
    FST::FST fst11(
        "R;SLC;SLE;",
        9,
        FST::NODE(1, FST::RELATION(RETURN, 1)),//0
        FST::NODE(1, FST::RELATION(POINT, 2)),//1
        FST::NODE(2, FST::RELATION(SPACE, 2), FST::RELATION(LAMBDA, 3)),//2
        FST::NODE(2, FST::RELATION(CALC, 4), FST::RELATION(PRINT, 4)),//3
        FST::NODE(2, FST::RELATION(POINT, 5), FST::RELATION(POINT, 3)),//4
        FST::NODE(2, FST::RELATION(SPACE, 5), FST::RELATION(LAMBDA, 6)),//5
        FST::NODE(1, FST::RELATION(END, 7)),//6
        FST::NODE(1, FST::RELATION(POINT, 8)),//7
        FST::NODE()//8
    );

    
    if (FST::execute(fst11))
        std::cout << fst11.string << " распознана\n";
    else
        std::cout << fst11.string << " не распознана\n";
    FST::FST fst12(
        "abcdebh",
        10,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(2, FST::RELATION('c', 3), FST::RELATION('b', 2)), //2
        FST::NODE(2, FST::RELATION('d', 4), FST::RELATION('f', 5)), //3
        FST::NODE(3, FST::RELATION('b', 8), FST::RELATION('c', 3), FST::RELATION('e', 6)), //4
        FST::NODE(1, FST::RELATION('g', 7)), //5
        FST::NODE(3, FST::RELATION('b', 8), FST::RELATION('c', 3), FST::RELATION('e', 6)), //6
        FST::NODE(3, FST::RELATION('g', 7), FST::RELATION('b', 8), FST::RELATION('c', 3)), //7
        FST::NODE(2, FST::RELATION('b', 8), FST::RELATION('h', 9)), //8
        FST::NODE() //9
    );
    if (FST::execute(fst12))
        std::cout << fst12.string << " распознана\n";
    else
        std::cout << fst12.string << " не распознана\n";
    FST::FST fst13(
        "abbbcdeecfgggcdbbbh",
        10,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(2, FST::RELATION('c', 3), FST::RELATION('b', 2)), //2
        FST::NODE(2, FST::RELATION('d', 4), FST::RELATION('f', 5)), //3
        FST::NODE(3, FST::RELATION('b', 8), FST::RELATION('c', 3), FST::RELATION('e', 6)), //4
        FST::NODE(1, FST::RELATION('g', 7)), //5
        FST::NODE(3, FST::RELATION('b', 8), FST::RELATION('c', 3), FST::RELATION('e', 6)), //6
        FST::NODE(3, FST::RELATION('g', 7), FST::RELATION('b', 8), FST::RELATION('c', 3)), //7
        FST::NODE(2, FST::RELATION('b', 8), FST::RELATION('h', 9)), //8
        FST::NODE() //9
    );
    if (FST::execute(fst13))
        std::cout << fst13.string << " распознана\n";
    else
        std::cout << fst13.string << " не распознана\n";
    FST::FST fst14(
        "abefg",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)
    );
    if (FST::execute(fst14))
        std::cout << fst14.string << " распознана\n";
    else
        std::cout << fst14.string << " не распознана\n";
    FST::FST fst15(
        "abefg",
        9,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2), FST::RELATION('b', 1)), //1
        FST::NODE(1, FST::RELATION('c', 3)), //2
        FST::NODE(2, FST::RELATION('d', 4), FST::RELATION('f', 5)), //3
        FST::NODE(3, FST::RELATION('b', 7), FST::RELATION('c', 3), FST::RELATION('e', 5)), //4
        FST::NODE(4, FST::RELATION('g', 6), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('b', 7)), //5
        FST::NODE(3, FST::RELATION('g', 6), FST::RELATION('b', 7), FST::RELATION('c', 3)), //6
        FST::NODE(2, FST::RELATION('b', 7), FST::RELATION('h', 8)), //7
        FST::NODE() //8 
    );
    if (FST::execute(fst15))
        std::cout << fst15.string << " распознана\n";
    else
        std::cout << fst15.string << " не распознана\n";
    FST::FST fst16(
        "abefg",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)
    );
    if (FST::execute(fst16))
        std::cout << fst16.string << " распознана\n";
    else
        std::cout << fst16.string << " не распознана\n";
    FST::FST fst17(
        "abefg",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)
    );
    if (FST::execute(fst17))
        std::cout << fst17.string << " распознана\n";
    else
        std::cout << fst17.string << " не распознана\n";
    FST::FST fst18(
        "abefg",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)
    );
    if (FST::execute(fst18))
        std::cout << fst18.string << " распознана\n";
    else
        std::cout << fst18.string << " не распознана\n";
    FST::FST fst19(
        "rsppesr",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)
    );
    if (FST::execute(fst19))
        std::cout << fst19.string << " распознана\n";
    else
        std::cout << fst19.string << " не распознана\n";
    FST::FST fst110(
        "rspsps;",
        8,
        FST::NODE(1, FST::RELATION('a', 1)), //0
        FST::NODE(1, FST::RELATION('b', 2)), //1
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //2
        FST::NODE(5, FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //3
        FST::NODE(5, FST::RELATION('e', 5), FST::RELATION('c', 3), FST::RELATION('d', 4), FST::RELATION('f', 6), FST::RELATION('b', 6)), //4
        FST::NODE(5, FST::RELATION('d', 4), FST::RELATION('c', 3), FST::RELATION('e', 5), FST::RELATION('f', 6), FST::RELATION('b', 6)), //5
        FST::NODE(1, FST::RELATION('g', 7)), //6
        FST::NODE() //7 (конечное состояние)

    );

    if (FST::execute(fst110))
        std::cout << "Цепочка " << fst110.string << " распознана";
    else std::cout << "Цепочка " << fst110.string << " не распознана";
}