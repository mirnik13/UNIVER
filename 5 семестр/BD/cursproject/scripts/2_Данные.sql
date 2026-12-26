-- Роли
INSERT INTO roles (role_name) VALUES ('ADMIN');
INSERT INTO roles (role_name) VALUES ('CLIENT');

-- Категории
INSERT INTO categories (category_name) VALUES ('Кольца');
INSERT INTO categories (category_name) VALUES ('Серьги');
INSERT INTO categories (category_name) VALUES ('Колье');
INSERT INTO categories (category_name) VALUES ('Браслеты');
INSERT INTO categories (category_name) VALUES ('Броши');

-- Администратор (Пароль: admin123)
INSERT INTO users (username, password_hash, full_name, email, role_id)
VALUES ('admin', 'admin123', 'System Administrator', 'admin@shop.by', 1);

-- Клиент (Пароль: client123)
INSERT INTO users (username, password_hash, full_name, email, role_id)
VALUES ('client', 'client123', 'Miron Nikita', 'miron@test.com', 2);


INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (1, 'Тестовое кольцо', 'Золотое кольцо для проверки поиска.', 1000, 'Золото', 'Нет', 10);
-- Кольца
INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (1, 'Кольцо с сапфиром', 'Элегантное серебряное кольцо с голубым сапфиром.', 1500, 'Серебро', 'Сапфир', 15);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (1, 'Обручальное кольцо', 'Классическое обручальное кольцо из белого золота.', 2200, 'Белое золото', 'Нет', 25);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (1, 'Кольцо с бриллиантом', 'Роскошное кольцо с бриллиантом 0.5 карат.', 5000, 'Платина', 'Бриллиант', 5);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (1, 'Мужское кольцо', 'Массивное мужское кольцо из титана.', 1800, 'Титан', 'Нет', 12);

-- Серьги
INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (2, 'Серьги-гвоздики', 'Золотые серьги-гвоздики с фианитами.', 1200, 'Золото', 'Фианит', 20);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (2, 'Серьги-пусеты', 'Элегантные серьги-пусеты с жемчугом.', 1800, 'Серебро', 'Жемчуг', 8);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (2, 'Серьги-подвески', 'Длинные серьги-подвески с изумрудами.', 2800, 'Золото', 'Изумруд', 6);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (2, 'Серьги-кольца', 'Модные серьги в форме колец из серебра.', 950, 'Серебро', 'Нет', 18);

-- Колье
INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (3, 'Колье с подвеской', 'Изящное колье с подвеской в виде сердца.', 3200, 'Золото', 'Рубин', 7);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (3, 'Короткое колье', 'Короткое колье с гранатами.', 2100, 'Серебро', 'Гранат', 10);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (3, 'Колье-чокер', 'Стильный чокер с жемчужными вставками.', 1900, 'Позолота', 'Жемчуг', 14);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (3, 'Колье с бриллиантами', 'Роскошное колье с бриллиантовой россыпью.', 8500, 'Платина', 'Бриллиант', 3);

-- Браслеты
INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (4, 'Браслет-цепочка', 'Тонкая золотая цепочка на запястье.', 1400, 'Золото', 'Нет', 22);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (4, 'Браслет с камнями', 'Браслет с разноцветными полудрагоценными камнями.', 1700, 'Серебро', 'Топаз, Аметист, Цитрин', 9);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (4, 'Мужской браслет', 'Кожаный браслет с серебряной вставкой.', 1100, 'Кожа, серебро', 'Нет', 16);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (4, 'Браслет-шарм', 'Серебряный браслет со съемными шармами.', 2300, 'Серебро', 'Нет', 11);

-- Броши
INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (5, 'Брошь-бабочка', 'Изящная брошь в виде бабочки с эмалью.', 800, 'Серебро', 'Эмаль', 13);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (5, 'Винтажная брошь', 'Винтажная брошь с жемчугом и фианитами.', 1600, 'Позолота', 'Жемчуг, Фианит', 4);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (5, 'Брошь-цветок', 'Брошь в форме цветка с сапфирами.', 2700, 'Золото', 'Сапфир', 6);

INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
VALUES (5, 'Брошь-стрекоза', 'Стильная брошь в виде стрекозы с изумрудами.', 1950, 'Серебро', 'Изумруд', 8);
COMMIT;