# Карта выполнения заданий Lab 8

Ниже указано, где именно в проекте `lab8` реализован каждый пункт лабораторной.

## 1) Паттерн Page Object

**Статус:** выполнено

**Где реализовано:**
- `pages/base_page.py` — базовые методы работы с UI (wait, click, send_keys, screenshot, cookies)
- `pages/home_page.py`
- `pages/login_page.py`
- `pages/account_page.py`
- `pages/search_results_page.py`
- `pages/cart_page.py`
- `pages/delivery_page.py`
- `pages/payment_page.py`
- `pages/demoqa_radio_page.py`

**Где используется в тестах:**
- `tests/test_login.py`
- `tests/test_search.py`
- `tests/test_cart_operations.py`
- `tests/test_checkout.py`
- `tests/test_demoqa_radio.py`

## 2) Работа с опциями браузера

**Статус:** выполнено

**Где реализовано:**
- `tests/conftest.py`
  - CLI-опции pytest: `--browser`, `--headless`
  - Chrome: `--headless`, `--window-size`, `--incognito`, `--disable-gpu`, `--no-sandbox`, `--disable-dev-shm-usage`
  - Firefox: `--headless`, `-private`

## 3) Работа с куками

**Статус:** выполнено

**Где реализовано:**
- `pages/base_page.py`
  - `get_cookies()`
  - `add_cookie()`
  - `delete_all_cookies()`
- `pages/utils.py`
  - `save_cookies()`
  - `load_cookies()`
  - `add_cookies_to_driver()`
- `tests/test_login.py`
  - вывод кук в консоль до/после логина (`test_successful_login`, `test_failed_login`)
  - сохранение кук (`test_save_auth_cookies`)
  - вход с сохраненными куками (`test_login_with_cookies`)
- `cookies/auth_cookies.json` — файл сохраненных кук

## 4) Запись скриншота

**Статус:** выполнено (реализация)

**Где реализовано:**
- `pages/base_page.py` — метод `take_screenshot()`
- Вызовы в тестах:
  - `tests/test_login.py`
  - `tests/test_search.py`
  - `tests/test_cart_operations.py`
  - `tests/test_checkout.py`
  - `tests/test_demoqa_radio.py`
- Папка для файлов: `screenshots/`

## 5) Параметризация тестов

**Статус:** выполнено

**Где реализовано:**
- `tests/test_search.py`
  - `search_data = [...]`
  - `@pytest.mark.parametrize("query, expected_prefix, amount", search_data)`

## 6) Управление тестами

**Статус:** выполнено

**Где реализовано:**
- Маркеры и их регистрация:
  - `pytest.ini` (auth, search, cart, checkout, demoqa, cookie_setup, auth_cookie)
- Порядок запуска:
  - `@pytest.mark.run(order=...)` в:
    - `tests/test_login.py`
    - `tests/test_search.py`
    - `tests/test_cart_operations.py`
    - `tests/test_checkout.py`
    - `tests/test_demoqa_radio.py`
- Пропущенный тест:
  - `tests/test_login.py` — `@pytest.mark.skip(...)`
- Ожидаемо падающий тест:
  - `tests/test_login.py` — `@pytest.mark.xfail(...)`
- Выборочный запуск по маркерам:
  - поддерживается через `pytest -m ...`
  - подтверждается раздельными отчетами:
    - `report_auth.html`
    - `report_demoqa.html`
    - `report_cart_search.html`
    - `report_cart_search_and_cart.html`

## 7) Отчет о результатах тестирования

**Статус:** выполнено

**Где реализовано:**
- Зависимость: `pytest-html` в `requirements.txt`
- Готовые HTML-отчеты:
  - `report_auth.html`
  - `report_cart.html`
  - `report_cart_search.html`
  - `report_cart_search_and_cart.html`
  - `report_checkout.html`
  - `report_demoqa.html`
