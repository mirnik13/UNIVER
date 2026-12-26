---------- проверка на запись ------------
CREATE OR REPLACE FUNCTION check_order_constraints()
RETURNS TRIGGER AS $$
DECLARE
    v_TrainingTime TIMESTAMP;
BEGIN
    SELECT DateTime INTO v_TrainingTime
    FROM Trainings
    WHERE TrainingID = NEW.WorkoutID;

    IF v_TrainingTime IS NULL THEN
        RAISE EXCEPTION 'Тренировка с ID % не существует', NEW.WorkoutID;
    END IF;

    -- Изменяем условие, чтобы проверять только активные заказы
    IF EXISTS (
        SELECT 1
        FROM Orders o
        JOIN Trainings t ON o.WorkoutID = t.TrainingID
        WHERE o.UserID = NEW.UserID
          AND t.DateTime = v_TrainingTime
          AND o.Status = 'active' -- проверяем только активные записи
    ) THEN
        RAISE EXCEPTION 'Пересечение времени с другой тренировкой';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_order_constraints
BEFORE INSERT ON Orders
FOR EACH ROW
EXECUTE FUNCTION check_order_constraints();


-- Добавляем триггер для ограничения записей на тренировку до MaxParticipants
CREATE OR REPLACE FUNCTION enforce_max_participants()
RETURNS TRIGGER AS $$
DECLARE
    v_MaxParticipants INT;
BEGIN
    -- Получаем максимальное количество участников для шаблона
    SELECT MaxParticipants
    INTO v_MaxParticipants
    FROM Templates
    WHERE TemplateID = NEW.TemplateID;

    -- Проверяем, не превышено ли максимальное количество
    IF NEW.CurrentParticipants > v_MaxParticipants THEN
        RAISE EXCEPTION 'Невозможно записать больше участников, чем позволяет тренировка';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для обновления количества участников
CREATE TRIGGER trg_max_participants
BEFORE UPDATE ON Trainings
FOR EACH ROW
EXECUTE FUNCTION enforce_max_participants();

-- Добавляем триггер для проверки уникальности времени тренировки для одного тренера
CREATE OR REPLACE FUNCTION enforce_unique_trainer_datetime()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainerID = NEW.TrainerID 
          AND DateTime = NEW.DateTime 
          AND TrainingID != NEW.TrainingID
    ) THEN
        RAISE EXCEPTION 'Тренер не может проводить две тренировки одновременно';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_unique_trainer_datetime
BEFORE INSERT OR UPDATE ON Trainings
FOR EACH ROW
EXECUTE FUNCTION enforce_unique_trainer_datetime();
