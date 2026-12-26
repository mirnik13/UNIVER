import logging
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

# Настройка логирования
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

# Инициализация драйвера
driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
driver.implicitly_wait(10)
wait = WebDriverWait(driver, 10)

try:
    logger.info("Открываем сайт для поиска элементов...")
    driver.get("https://www.saucedemo.com/")

    # 1. By.id / By.name
    username_field = driver.find_element(By.NAME, "user-name")
    login_button = driver.find_element(By.ID, "login-button")
    logger.info(f"Найдено поле по NAME: {username_field.get_attribute('placeholder')}")
    logger.info(f"Найдена кнопка по ID: {login_button.get_attribute('value')}")

    # Авторизуемся, чтобы увидеть остальные элементы
    username_field.send_keys("standard_user")
    driver.find_element(By.ID, "password").send_keys("secret_sauce")
    login_button.click()

    # 2. CSS-селекторы (2 разных составных примера)
    # Пример 1: Прямая вложенность и класс
    css_price = driver.find_element(By.CSS_SELECTOR, ".inventory_list .inventory_item_price")
    # Пример 2: Псевдокласс nth-child и вложенность
    css_first_item = driver.find_element(By.CSS_SELECTOR, "div.inventory_item:nth-child(1) .inventory_item_name")
    logger.info(f"CSS 1 (Цена): {css_price.text}")
    logger.info(f"CSS 2 (Первый товар): {css_first_item.text}")

    # 3. XPath (2 разных составных примера)
    # Пример 1: Поиск по тексту внутри иерархии
    xpath_desc = driver.find_element(By.XPATH, "//div[@class='inventory_item'][1]//div[@class='inventory_item_desc']")
    # Пример 2: Поиск элемента с использованием логического оператора
    xpath_cart = driver.find_element(By.XPATH, "//div[@id='shopping_cart_container' and @class='shopping_cart_container']")
    logger.info(f"XPath 1 (Описание): {xpath_desc.text[:30]}...")
    logger.info(f"XPath 2 (Корзина найдена): {xpath_cart.is_displayed()}")

    # 4. По частичному тексту ссылки
    partial_link = driver.find_element(By.PARTIAL_LINK_TEXT, "Backpack")
    logger.info(f"Элемент по части ссылки: {partial_link.text}")

    # 5. Поиск списка элементов
    items = driver.find_elements(By.CLASS_NAME, "inventory_item_name")
    logger.info(f"Найдено товаров в списке: {len(items)}")
    for i, item in enumerate(items[:3]): # Выведем первые 3
        logger.info(f" Товар {i+1}: {item.text}")

finally:
    driver.quit()