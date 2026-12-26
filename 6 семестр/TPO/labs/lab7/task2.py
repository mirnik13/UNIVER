import unittest
import logging
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

# Настройка логирования
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

class Lab7Task2(unittest.TestCase):

    def setUp(self):
        service = Service(ChromeDriverManager().install())
        options = webdriver.ChromeOptions()
        
        prefs = {"credentials_enable_service": False, "profile.password_manager_enabled": False}
        options.add_experimental_option("prefs", prefs)
        options.add_argument("--disable-features=PasswordLeakDetection")
        options.add_argument("--start-maximized")
        
        self.driver = webdriver.Chrome(service=service, options=options)
        
        # 1. НЕЯВНОЕ ОЖИДАНИЕ (Implicit Wait)
        self.driver.implicitly_wait(10)
        
        # 2. ЯВНОЕ ОЖИДАНИЕ (Explicit Wait)
        self.wait = WebDriverWait(self.driver, 15)
        
        self.driver.get("https://www.saucedemo.com/")

    def tearDown(self):
        self.driver.quit()

    def login(self):
        """Базовый метод авторизации"""
        self.driver.find_element(By.ID, "user-name").send_keys("standard_user")
        self.driver.find_element(By.ID, "password").send_keys("secret_sauce")
        self.driver.find_element(By.ID, "login-button").click()

    # ---ТЕСТ: АВТОРИЗАЦИЯ ---
    def test_01_authorization(self):
        logger.info("Запуск: Тест авторизации")
        self.login()
        inventory_title = self.wait.until(EC.presence_of_element_located((By.CLASS_NAME, "title"))).text
        self.assertEqual(inventory_title, "Products", "Авторизация не удалась!")
        logger.info("Результат: Авторизация успешна")

    # --- 2. ТЕСТ-КЕЙС №1: ДОБАВЛЕНИЕ В КОРЗИНУ ---
    def test_02_add_item_to_cart(self):
        logger.info("Запуск: Тест добавления товара")
        self.login()
        
        self.driver.find_element(By.ID, "add-to-cart-sauce-labs-backpack").click()
        
        cart_badge = self.driver.find_element(By.CLASS_NAME, "shopping_cart_badge").text
        self.assertEqual(cart_badge, "1", "Товар не отображается в корзине!")
        logger.info("Результат: Товар успешно добавлен")

    # --- 3. ТЕСТ-КЕЙС №2: УДАЛЕНИЕ ИЗ КОРЗИНЫ ---
    def test_03_remove_item_from_cart(self):
        logger.info("Запуск: Тест удаления товара")
        self.login()
        self.driver.find_element(By.ID, "add-to-cart-sauce-labs-backpack").click()
        self.driver.find_element(By.CLASS_NAME, "shopping_cart_link").click()
        
        # Нажимаем кнопку Remove (используем явное ожидание кликабельности)
        remove_btn = self.wait.until(EC.element_to_be_clickable((By.ID, "remove-sauce-labs-backpack")))
        remove_btn.click()
        
        # Проверка: убеждаемся, что элементов с классом 'cart_item' больше нет
        items_in_cart = self.driver.find_elements(By.CLASS_NAME, "cart_item")
        self.assertEqual(len(items_in_cart), 0, "Товар не удалился из корзины!")
        logger.info("Результат: Товар успешно удален")

    # --- 4. ТЕСТ: РАБОТА С ВЫПАДАЮЩИМ СПИСКОМ (Сортировка) ---
    def test_04_dropdown_select(self):
        logger.info("Запуск: Тест выпадающего списка")
        self.login()
        select_node = self.driver.find_element(By.CLASS_NAME, "product_sort_container")
        dropdown = Select(select_node)
        
        # Выбираем сортировку "Price (low to high)"
        dropdown.select_by_value("lohi")
        
        
        first_item_price = self.driver.find_element(By.CLASS_NAME, "inventory_item_price").text
        self.assertEqual(first_item_price, "$7.99", "Сортировка по цене не сработала!")
        logger.info("Результат: Сортировка через Select успешно выполнена")

    # --- 5. ТЕСТ: СКВОЗНОЙ СЦЕНАРИЙ (E2E) ---
    def test_05_full_checkout_scenario(self):
        logger.info("Запуск: Сквозной тест оформления заказа")
        self.login()
        
        # Добавляем товар и идем в корзину
        self.driver.find_element(By.ID, "add-to-cart-sauce-labs-onesie").click()
        self.driver.find_element(By.CLASS_NAME, "shopping_cart_link").click()
        
        self.driver.find_element(By.ID, "checkout").click()
        
       
        self.wait.until(EC.visibility_of_element_located((By.ID, "first-name"))).send_keys("Ivan")
        self.driver.find_element(By.ID, "last-name").send_keys("Ivanov")
        self.driver.find_element(By.ID, "postal-code").send_keys("12345")
        self.driver.find_element(By.ID, "continue").click()
        

        self.driver.find_element(By.ID, "finish").click()
        
    
        complete_msg = self.driver.find_element(By.CLASS_NAME, "complete-header").text
        self.assertEqual(complete_msg, "Thank you for your order!", "Заказ не был завершен успешно!")
        logger.info("Результат: Сквозной сценарий покупки пройден успешно")

if __name__ == "__main__":
    unittest.main()