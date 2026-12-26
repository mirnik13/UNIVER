# pages/payment_page.py


from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from .base_page import BasePage


class PaymentPage(BasePage):
    PAYMENT_URL_PART = "/order/?step=payment"
    CASH_PAYMENT_CONFIRMATION = (By.CSS_SELECTOR, 'div[aria-label*="Выбрана оплата"]')

    def __init__(self, driver):
        super().__init__(driver)
        
        WebDriverWait(self.driver, 30).until(EC.url_contains(self.PAYMENT_URL_PART))

    def get_payment_confirmation_text(self):
        
        element = self.find_element(self.CASH_PAYMENT_CONFIRMATION)
        return element.get_attribute("aria-label")
