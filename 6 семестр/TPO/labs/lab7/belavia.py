from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import time

# 1. Запуск браузера
service = Service(ChromeDriverManager().install())
driver = webdriver.Chrome(service=service)

try:
    # 2. Загрузка сайта
    driver.get("https://belavia.by")
    driver.maximize_window()
    time.sleep(3)  

    print("--- Поиск элементов ---")

    # А. Поиск по ID (самый стабильный)
    # Поле "Откуда"
    el_id = driver.find_element(By.ID, "OriginLocation_0")
    print(f"1. Найдено по ID: {el_id.get_attribute('placeholder')}")

    # Б. По CSS-селекторам (составные)
    # 1-й пример: кнопка выбора даты (вложенный селектор)
    css1 = driver.find_element(By.CSS_SELECTOR, "div.search-target div.datepicker-trigger")
    # 2-й пример: логотип через атрибут класса
    css2 = driver.find_element(By.CSS_SELECTOR, "a.navbar-brand > img")
    print("2. CSS-селекторы найдены успешно.")

    # В. По XPath (составные)
    # 1-й пример: поиск кнопки поиска через атрибут типа
    xpath1 = driver.find_element(By.XPATH, "//button[@type='submit' and contains(@class, 'btn-search')]")
    # 2-й пример: поиск ссылки на "Статус рейса" через иерархию
    xpath2 = driver.find_element(By.XPATH, "//ul[contains(@class, 'main-menu')]//a[contains(@href, 'status')]")
    print(f"3. XPath найдены. Текст ссылки: {xpath2.text}")

    # Г. По частичному тексту ссылки
    link_part = driver.find_element(By.PARTIAL_LINK_TEXT, "Лидер")
    print(f"4. Найдено по части текста ссылки: {link_part.text}")

    # Д. Поиск нескольких элементов (список ссылок в футере)
    links = driver.find_elements(By.CSS_SELECTOR, "footer a")
    print(f"5. Найдено ссылок в футере: {len(links)}")
    print(f"Первая ссылка в списке: {links[0].get_attribute('href')}")

finally:
    time.sleep(2)
    driver.quit()