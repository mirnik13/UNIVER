#include "MFST.h"

namespace MFST
{
    // Конструктор состояния: базовый, без параметров
    MfstState::MfstState()
    {
        lenta_position = 0; // Позиция в "ленте" (последовательности символов)
        nrule = -1;         // Номер текущего правила
        nrulechain = -1;    // Номер текущей цепочки в правиле
    };

    // Конструктор состояния с параметрами (позиция, стек, номер цепочки правила)
    MfstState::MfstState(short pposition, MFSTSTSTACK pst, short pnrulechain)
    {
        lenta_position = pposition; // Устанавливаем текущую позицию
        st = pst;                  // Сохраняем состояние стека
        nrulechain = pnrulechain;  // Сохраняем номер цепочки правила
    };

    // Конструктор состояния с полным набором параметров
    MfstState::MfstState(short pposition, MFSTSTSTACK pst, short pnrule, short pnrulechain)
    {
        lenta_position = pposition;
        st = pst;
        nrule = pnrule;        // Устанавливаем номер правила
        nrulechain = pnrulechain;
    };

    // Конструктор диагностики: базовый
    Mfst::MfstDiagnosis::MfstDiagnosis()
    {
        lenta_position = -1;     // Диагностика изначально отключена
        rc_step = SURPRISE;      // Состояние диагностики неизвестное
        nrule = -1;              // Номер правила не задан
        nrule_chain = -1;        // Номер цепи не задан
    };

    // Конструктор диагностики с параметрами
    Mfst::MfstDiagnosis::MfstDiagnosis(short plenta_position, RC_STEP prc_step, short pnrule, short pnrule_chain)
    {
        lenta_position = plenta_position;
        rc_step = prc_step;
        nrule = pnrule;
        nrule_chain = pnrule_chain;
    };

    // Конструктор синтаксического автомата
    Mfst::Mfst() { lenta = 0; lenta_size = lenta_position = 0; };

    // Конструктор автомата с грамматикой и таблицей лексем
    Mfst::Mfst(LT::LexTable& lextable, GRB::Greibach pgrebach)
    {
        grebach = pgrebach; // Сохраняем грамматику
        lex = lextable;     // Сохраняем таблицу лексем
        lenta = new short[lenta_size = lex.size];

        // Преобразуем лексемы в последовательность для анализа
        for (int k = 0; k < lenta_size; k++)
            lenta[k] = GRB::Rule::Chain::T(lex.table[k].lexema);

        lenta_position = 0;         // Начинаем анализ с первой позиции
        st.push(grebach.stbottomT); // Добавляем символ дна стека
        st.push(grebach.startN);    // Добавляем начальный нетерминал
        nrulechain = -1;
    }

    // Метод, выполняющий один шаг анализа
    Mfst::RC_STEP Mfst::step()
    {
        RC_STEP rc = SURPRISE; // Состояние по умолчанию: неизвестное

        if (lenta_position < lenta_size)
        {
            // Проверяем, является ли верхний элемент стека нетерминалом
            if (GRB::Rule::Chain::isN(st.top()))
            {
                GRB::Rule rule; // Создаем объект правила

                // Пытаемся найти правило для текущего нетерминала
                if ((nrule = grebach.getRule(st.top(), rule)) >= 0)
                {
                    GRB::Rule::Chain chain;

                    // Пытаемся найти цепочку, соответствующую текущему символу ленты
                    if ((nrulechain = rule.getNextChain(lenta[lenta_position], chain, nrulechain + 1)) >= 0)
                    {
                        savestate();            // Сохраняем текущее состояние
                        st.pop();               // Убираем верхний элемент из стека
                        push_chain(chain);      // Добавляем цепочку в стек
                        rc = NS_OK;             // Успешно обработали нетерминал
                    }
                    else
                    {
                        // Если цепочка не найдена, сохраняем диагностику и пробуем восстановить состояние
                        savediagnosis(NS_NORULECHAIN);
                        rc = resetstate() ? NS_NORULECHAIN : NS_NORULE;
                    }
                }
                else
                    rc = NS_ERROR; // Ошибка: нет правила для текущего нетерминала
            }
            else if ((st.top() == lenta[lenta_position]))
            {
                // Совпадение символов: удаляем символ из стека и двигаемся дальше по ленте
                lenta_position++;
                st.pop();
                nrulechain = -1; // Сбрасываем номер цепочки
                rc = TS_OK;
            }
            else
            {
                // Несовпадение символов: пробуем восстановить состояние
                rc = resetstate() ? TS_NOK : NS_NORULECHAIN;
            }
        }
        else
        {
            rc = LENTA_END; // Конец ленты
        }

        return rc; // Возвращаем результат шага
    };

    // Метод для добавления цепочки в стек
    bool Mfst::push_chain(GRB::Rule::Chain chain)
    {
        // Добавляем элементы цепочки в стек в обратном порядке
        for (int k = chain.size - 1; k >= 0; k--)
            st.push(chain.nt[k]);
        return true;
    };

    // Метод для сохранения текущего состояния
    bool Mfst::savestate()
    {
        // Сохраняем состояние в стек состояний
        storestate.push(MfstState(lenta_position, st, nrule, nrulechain));
        return true;
    };

    // Метод для восстановления состояния
    bool Mfst::resetstate()
    {
        bool rc = false;

        if (rc = (storestate.size() > 0))
        {
            // Извлекаем состояние из стека и восстанавливаем его
            MfstState state = storestate.top();
            lenta_position = state.lenta_position;
            st = state.st;
            nrule = state.nrule;
            nrulechain = state.nrulechain;
            storestate.pop();
        }
        return rc;
    };

    // Метод для сохранения диагноза
    bool Mfst::savediagnosis(RC_STEP prc_step)
    {
        bool rc = false;
        short k = 0;

        // Находим свободное место для нового диагноза
        while (k < MFST_DIAGN_NUMBER && lenta_position <= diagnosis[k].lenta_position)
            k++;

        if (rc = (k < MFST_DIAGN_NUMBER))
        {
            // Сохраняем диагностику
            diagnosis[k] = MfstDiagnosis(lenta_position, prc_step, nrule, nrulechain);
        }

        return rc;
    };

    // Основной метод запуска анализа
    bool Mfst::start()
    {
        RC_STEP rc_step = step(); // Выполняем первый шаг анализа

        // Продолжаем, пока шаги возвращают допустимые коды
        while (rc_step == NS_OK || rc_step == NS_NORULECHAIN || rc_step == TS_OK || rc_step == TS_NOK)
            rc_step = step();

        // Обрабатываем финальный результат
        if (rc_step == LENTA_END)
        {
            std::cout << "Синтаксический анализ выполнен без ошибок." << std::endl;
            return true;
        }
        else
        {
            std::cout << "Синтаксический анализ завершился ошибкой." << std::endl;
            return false;
        }
    };
}
