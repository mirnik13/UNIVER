# pages/cart_page.py


from selenium.webdriver.common.by import By
from .base_page import BasePage
from selenium.common.exceptions import NoSuchElementException, TimeoutException


class CartPage(BasePage):
    CART_URL = "https://www.21vek.by/order/"
    BASKET_CONTAINER = (By.CSS_SELECTOR, '[data-testid="basket-container"]')

    BASKET_ITEMS = (By.CSS_SELECTOR, '[class^="BasketItem_item_"]')
    DELETE_ITEM_BUTTON = (By.CSS_SELECTOR, '[aria-label="Удалить товар"]')
    CONFIRM_DELETE_BUTTON = (By.CSS_SELECTOR, '[data-testid="modal-confirmation-button"]')

    PROCEED_CHECKOUT_BUTTON = (By.CLASS_NAME, "Button-module__buttonText")

    def __init__(self, driver):
        super().__init__(driver)
      
        self.wait_for_url_to_be(self.CART_URL)

    def get_items_count(self):
       
        try:
            container = self.find_element(self.BASKET_CONTAINER, timeout=15)
            items = container.find_elements(*self.BASKET_ITEMS)
            return len(items)
        except TimeoutException:
            try:
                return len(self.driver.find_elements(*self.BASKET_ITEMS))
            except Exception:
                return 0
        except NoSuchElementException:
            return 0

    def remove_item(self, index=0):
        """
        Удаляет одну позицию по индексу (0 — верхняя строка после перерисовки списка).

       
        """
        items = self.find_elements(self.BASKET_ITEMS)
        if not items or index >= len(items):
            raise IndexError(f"Невозможно удалить элемент с индексом {index}, всего элементов: {len(items)}")

        item_to_delete = items[index]
        delete_button = item_to_delete.find_element(*self.DELETE_ITEM_BUTTON)
        item_element_id = item_to_delete.get_attribute("data-item_id")
        print(f"Удаляем товар с ID (примерно): {item_element_id}")

        try:
            self.execute_script("arguments[0].scrollIntoView(true);", delete_button)
            delete_button.click()
        except Exception:
            self.execute_script("arguments[0].click();", delete_button)
        self.click_element(self.CONFIRM_DELETE_BUTTON)

        expected_count = len(items) - 1
        try:
            self.wait.until(lambda d: self.get_items_count() == expected_count)
            print(f"Количество товаров обновилось до {expected_count}.")
        except TimeoutException:
            print(f"Предупреждение: Количество товаров не обновилось до {expected_count} за {self.timeout} сек.")

    def clear_cart(self):
       
        while True:
            current_count = self.get_items_count()
            if current_count <= 0:
                print("Корзина уже пуста.")
                return

            print(f"Очищаем корзину. Товаров сейчас: {current_count}")
            self.remove_item(index=0)

    def proceed_to_checkout(self):
       
        self.click_element(self.PROCEED_CHECKOUT_BUTTON)
        from .delivery_page import DeliveryPage

        return DeliveryPage(self.driver)
