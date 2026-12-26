#include <iostream>
#include <string>
#include <queue>
#include <unordered_map>
using namespace std;

/*
1. Разработать приложение для преобразования текста сообщения с помощью алгоритма Хаффмана.
2. Пользователь вводит текст произвольной длины (для тестирования можно использовать в качестве текста ФИО студента полностью).
3. В приложении организовать алгоритм формирования кодовых последовательностей для каждого символа сообщения.
4. Вывести на экран следующую информацию:
   А) Таблицу встречаемости символов в тексте;
   Б) Таблицу соответствия символа и кодовой последовательности;
   В) Выходную последовательность.
*/

// Структура для узла дерева Хаффмана
struct Node
{
    char ch; // Символ
    int freq; // Частота символа
    Node* left; // Указатель на левое поддерево
    Node* right; // Указатель на правое поддерево
};

// Функция для создания нового узла дерева
Node* getNode(char ch, int freq, Node* left, Node* right)
{
    Node* node = new Node(); // Создаем новый узел

    node->ch = ch; // Устанавливаем символ
    node->freq = freq; // Устанавливаем частоту
    node->left = left; // Устанавливаем левое поддерево
    node->right = right; // Устанавливаем правое поддерево

    return node; // Возвращаем созданный узел
}

// Структура для сравнения узлов, используемая в приоритетной очереди
struct comp
{
    // Определяем оператор сравнения для сортировки по частоте
    bool operator()(Node* l, Node* r)
    {
        // Элемент с наивысшим приоритетом имеет наименьшую частоту
        return l->freq > r->freq;
    }
};

// Функция для прохода по дереву и сохранения кодов символов в хэш-таблице
void encode(Node* root, string str,
    unordered_map<char, string>& huffmanCode)
{
    if (root == nullptr)
        return; // Если узел пуст, ничего не делаем

    // Если достигнут лист дерева, сохраняем код символа
    if (!root->left && !root->right) {
        huffmanCode[root->ch] = str; // Сохраняем код символа
    }

    // Рекурсивно проходим по левому и правому поддереву
    encode(root->left, str + "0", huffmanCode); // Добавляем '0' для левого поддерева
    encode(root->right, str + "1", huffmanCode); // Добавляем '1' для правого поддерева
}

// Функция для декодирования закодированной строки
void decode(Node* root, int& index, string str)
{
    if (root == nullptr) {
        return; // Если узел пуст, ничего не делаем
    }

    // Если найден лист дерева, выводим символ
    if (!root->left && !root->right)
    {
        cout << root->ch; // Выводим символ
        return;
    }

    index++; // Увеличиваем индекс

    // Переходим в левое или правое поддерево в зависимости от символа
    if (str[index] == '0')
        decode(root->left, index, str); // Переход в левое поддерево
    else
        decode(root->right, index, str); // Переход в правое поддерево
}

// Функция для построения дерева Хаффмана и декодирования введенного текста
void buildHuffmanTree(string text)
{
    // Подсчет частоты появления каждого символа и сохранение в хэш-таблице
    unordered_map<char, int> freq;
    for (char ch : text) {
        freq[ch]++; // Увеличиваем частоту символа
    }

    // Создание приоритетной очереди для хранения узлов дерева Хаффмана
    priority_queue<Node*, vector<Node*>, comp> pq;

    // Создаем узел для каждого символа и добавляем в приоритетную очередь
    for (auto pair : freq) {
        pq.push(getNode(pair.first, pair.second, nullptr, nullptr)); // Добавляем узел с символом и частотой
    }

    // Цикл продолжается, пока в очереди больше одного узла
    while (pq.size() != 1)
    {
        // Извлечение двух узлов с наименьшей частотой
        Node* left = pq.top(); pq.pop(); // Левый узел
        Node* right = pq.top(); pq.pop(); // Правый узел

        // Создаем новый внутренний узел с этими двумя узлами и частотой равной сумме частот
        int sum = left->freq + right->freq; // Сумма частот
        pq.push(getNode('\0', sum, left, right)); // Добавляем новый узел в очередь
    }

    // root хранит адрес корня дерева Хаффмана
    Node* root = pq.top();

    // Проход по дереву Хаффмана, сохранение и вывод кодов
    unordered_map<char, string> huffmanCode;
    encode(root, "", huffmanCode); // Заполняем хэш-таблицу кодов

    // Вывод кодов Хаффмана
    cout << "Huffman Codes are :\n" << '\n';
    for (auto pair : huffmanCode) {
        cout << pair.first << " " << pair.second << '\n'; // Выводим символ и его код
    }

    // Вывод оригинальной строки
    cout << "\nOriginal string was :\n" << text << '\n';

    // Формируем закодированную строку
    string str = "";
    for (char ch : text) {
        str += huffmanCode[ch]; // Конкатенируем коды символов
    }

    // Вывод закодированной строки
    cout << "\nEncoded string is :\n" << str << '\n';

    // Декодирование закодированной строки
    int index = -1; // Индекс для декодирования
    cout << "\nDecoded string is: \n";
    while (index < (int)str.size() - 2) {
        decode(root, index, str); // Декодируем строку
    }
}

// Главная функция
int main()
{
    string text;
    text = "мама мыла раму"; // Тестовая строка
    /*cout << "Input text: ";
    getline(cin, text); // Ввод текста от пользователя*/

    buildHuffmanTree(text); // Запуск построения дерева Хаффмана

    return 0; // Завершение программы
}
