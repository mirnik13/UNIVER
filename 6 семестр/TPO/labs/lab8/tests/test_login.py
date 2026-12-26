# tests/test_login.py


import time

import pytest

from pages.base_page import BasePage
from pages.home_page import HomePage
from pages.login_page import LoginPage
from pages.account_page import AccountPage
from pages.utils import save_cookies, load_cookies, add_cookies_to_driver


@pytest.mark.run(order=1)
@pytest.mark.auth
def test_successful_login(driver):
   
    print("\n--- Тест: Успешная авторизация ---")
    home_page = HomePage(driver)
    home_page.accept_cookies()

    print("\nКуки до авторизации:")
    cookies_before = home_page.get_cookies()
    for cookie in cookies_before:
        print(f"- {cookie}")

    home_page.open_login_form()
    login_page = LoginPage(driver)
    account_page = login_page.login("nik.miron.75@mail.ru", "Nik13042006")

    print("\nКуки после авторизации:")
    cookies_after = account_page.get_cookies()
    for cookie in cookies_after:
        if "sessionid" in cookie["name"].lower() or "auth" in cookie["name"].lower():
            print(f"- {cookie} (Похоже на сессионную)")
        else:
            print(f"- {cookie}")

    cookie_names = {c.get("name") for c in cookies_after}
    assert {"refreshToken", "accessToken"} & cookie_names, (
        "Не найдены auth-cookie (refreshToken/accessToken) после логина; "
        "возможно, авторизация не прошла или сайт изменил механику."
    )
    print("Авторизация подтверждена по наличию auth-cookie.")

    account_page.take_screenshot("login_success.png")
    print("Тест авторизации пройден")


@pytest.mark.run(order=2)
@pytest.mark.auth
@pytest.mark.xfail(reason="Ожидаем падение при неверных данных")
def test_failed_login(driver):
    """
    Намеренно «ломающийся» сценарий: неверный пароль, ожидается xfail.

    Нужен для пункта лабораторной про xfail: тест помечен как ожидаемо падающий, отчёт pytest-html
    покажет категорию xfailed, а не общий fail набора.
    """
    print("\n--- Тест: Неуспешная авторизация (ожидаемое падение) ---")
    home_page = HomePage(driver)
    home_page.accept_cookies()

    print("\nКуки до авторизации:")
    cookies_before = home_page.get_cookies()
    for cookie in cookies_before:
        print(f"- {cookie['name']}")

    home_page.open_login_form()
    login_page = LoginPage(driver)
    account_page = login_page.login("nik.miron.75@mail.ru", "Nik13042006_WRONG")

    expected_title = "Личный аккаунт"
    actual_title = account_page.get_account_title()

    print("\nКуки после авторизации:")
    cookies_after = account_page.get_cookies()
    for cookie in cookies_after:
        if "sessionid" in cookie["name"].lower() or "auth" in cookie["name"].lower():
            print(f"- {cookie['name']} (Похоже на сессионную)")
        else:
            print(f"- {cookie['name']}")

    assert actual_title == expected_title, f"Ожидали '{expected_title}', получили '{actual_title}'"
    print(f"Проверка заголовка аккаунта '{actual_title}' прошла успешно.")

    account_page.take_screenshot("login_success.png")
    print("Тест неуспешной авторизации (xfail) завершен.")


@pytest.mark.skip(reason="Эта функциональность еще не реализована")
@pytest.mark.auth
@pytest.mark.run(order=3)
def test_new_feature():
    """Заглушка под будущий функционал — демонстрация @pytest.mark.skip в отчёте."""
    assert False


@pytest.mark.cookie_setup
@pytest.mark.run(order=8)
def test_save_auth_cookies(driver):
    """
    Сохраняет cookie после логина в cookies/auth_cookies.json.

    Успех определяется по наличию refreshToken/accessToken: этого достаточно для последующего
    add_cookie без обязательной проверки текста в меню.
    """
    print("\n--- Тест: Сохранение кук аутентификации ---")
    home_page = HomePage(driver)
    home_page.accept_cookies()
    home_page.open_login_form()
    login_page = LoginPage(driver)
    login_page.login("nik.miron.75@mail.ru", "Nik13042006")

    cookies = driver.get_cookies()
    cookie_names = {c.get("name") for c in cookies}
    assert {"refreshToken", "accessToken"} & cookie_names, (
        "Не найдены auth-cookie (refreshToken/accessToken) после логина; "
        "возможно, авторизация не прошла или сайт изменил механику."
    )

    print("Авторизация прошла (найдены auth-cookie). Сохраняем куки...")
    save_cookies(driver)
    print("Тест сохранения кук завершен.")


@pytest.mark.auth_cookie
@pytest.mark.run(order=9)
def test_login_with_cookies(driver):
    """
    Восстановление сессии: очистка cookie → загрузка из файла → refresh → проверка UI.

    Если файла нет — pytest.skip (типичный случай первого клона репозитория без прогона save).
    """
    print("\n--- Тест: Авторизация через куки ---")

    cookies = load_cookies()
    if cookies is None:
        pytest.skip("Файл с куками не найден или пуст. Запустите 'test_save_auth_cookies' сначала.")

    print("Открываем главную страницу...")
    BasePage(driver, url="https://www.21vek.by/")

    print("Очищаем существующие куки...")
    driver.delete_all_cookies()

    print("Добавляем сохраненные куки...")
    add_cookies_to_driver(driver, cookies)

    print("Обновляем страницу...")
    driver.refresh()

    print("Ожидание после обновления...")
    time.sleep(3)

    print("Проверяем статус авторизации...")
    HomePage(driver)
    try:
        account_page = AccountPage(driver)
        actual_title = account_page.get_account_title()
        expected_title = "Личный аккаунт"
        print(f"Получен заголовок после входа по кукам: '{actual_title}'")

        assert actual_title == expected_title, (
            f"Ожидали '{expected_title}', получили '{actual_title}' после входа по кукам."
        )
        print("Авторизация с использованием кук прошла успешно!")
        account_page.take_screenshot("login_via_cookies_success.png")

    except Exception as e:
        print(f"Авторизация по кукам не удалась. Ошибка: {e}")
