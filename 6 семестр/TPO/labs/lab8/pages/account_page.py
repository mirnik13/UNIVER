# pages/account_page.py


from selenium.webdriver.common.by import By
from .home_page import HomePage


class AccountPage(HomePage):
    USER_TOOLS_TITLE = (By.CLASS_NAME, "userToolsTitle")
    USER_TOOLS_TITLE_FALLBACK = (By.CSS_SELECTOR, "[class*='userToolsTitle']")
    USER_TOOLS_TITLE_BY_TEXT = (By.XPATH, "//*[normalize-space()='Личный аккаунт']")

    def __init__(self, driver):
        super().__init__(driver)

    def get_account_title(self):
        
        self.click_element(self.USER_TOOLS_TOGGLE)
        for locator in (self.USER_TOOLS_TITLE, self.USER_TOOLS_TITLE_FALLBACK, self.USER_TOOLS_TITLE_BY_TEXT):
            try:
                return self.get_element_text(locator)
            except Exception:
                continue
        raise TimeoutError("Не удалось найти заголовок аккаунта после открытия меню пользователя.")
