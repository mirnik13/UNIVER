

import copy
import json
import os

COOKIES_DIR = "cookies"
AUTH_COOKIE_FILE = os.path.join(COOKIES_DIR, "auth_cookies.json")


def save_cookies(driver, filename=AUTH_COOKIE_FILE):
   
    if not os.path.exists(COOKIES_DIR):
        os.makedirs(COOKIES_DIR)
    cookies = driver.get_cookies()
    with open(filename, "w", encoding="utf-8") as file:
        json.dump(cookies, file, indent=4, ensure_ascii=False)
    print(f"Куки сохранены в {filename}")


def load_cookies(filename=AUTH_COOKIE_FILE):
   
    if not os.path.exists(filename):
        print(f"Файл с куками {filename} не найден.")
        return None
    try:
        with open(filename, "r", encoding="utf-8") as file:
            cookies = json.load(file)
        print(f"Куки загружены из {filename}")
        return cookies
    except Exception as e:
        print(f"Не удалось загрузить куки из {filename}: {e}")
        return None


def add_cookies_to_driver(driver, cookies):
   
    if not cookies:
        print("Нет кук для добавления.")
        return

    cookies_copy = copy.deepcopy(cookies)

    for cookie in cookies_copy:
        try:
            if "expiry" in cookie and isinstance(cookie["expiry"], float):
                cookie["expiry"] = int(cookie["expiry"])

            driver.add_cookie(cookie)
        except Exception as e:
            print(f"Не удалось добавить куку: {cookie.get('name', cookie)}. Ошибка: {e}")
            if "expiry" in cookie:
                try:
                    print(f"Попытка добавить {cookie.get('name')} без expiry...")
                    cookie.pop("expiry")
                    driver.add_cookie(cookie)
                except Exception as e2:
                    print(f"Повторная попытка добавить куку {cookie.get('name')} не удалась: {e2}")

    print("Завершена попытка добавления кук.")
