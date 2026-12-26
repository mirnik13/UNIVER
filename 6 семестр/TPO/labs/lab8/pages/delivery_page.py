# pages/delivery_page.py


from selenium.webdriver.common.by import By
from .base_page import BasePage


class DeliveryPage(BasePage):
    DELIVERY_URL_PART = "https://www.21vek.by/order/?step=delivery"
    DELIVERY_SUBMIT_BUTTON = (By.CSS_SELECTOR, 'button[data-testid="delivery-submit"]')

    def __init__(self, driver):
        super().__init__(driver)
        self.wait_for_url_to_be(self.DELIVERY_URL_PART)

    def proceed_to_payment(self):
        """Подтверждает шаг доставки и ожидает переход на шаг оплаты."""
        self.click_element(self.DELIVERY_SUBMIT_BUTTON)
        self.wait_for_url_contains("step=payment", timeout=30)
        from .payment_page import PaymentPage

        return PaymentPage(self.driver)
