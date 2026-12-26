# pages/search_results_page.py


from selenium.webdriver.common.by import By
from .base_page import BasePage


class SearchResultsPage(BasePage):
   
    PRODUCT_ITEMS = (By.CSS_SELECTOR, "div[data-id^='product']")
   
    PRODUCT_TITLE_LINK = (By.CSS_SELECTOR, 'a[data-testid="card-info-a"]')
    FALLBACK_LINKS = (By.CSS_SELECTOR, "a")
    FALLBACK_TITLE_TESTID = (By.CSS_SELECTOR, '[data-testid*="card-info"]')

    def __init__(self, driver):
        super().__init__(driver)

    def get_product_titles(self, limit=None):
       
        product_elements = self.find_elements(self.PRODUCT_ITEMS)
        titles = []
        count = 0
        for product in product_elements:
            if limit is not None and count >= limit:
                break
            try:
                title_text = ""
                try:
                    title_link = product.find_element(*self.PRODUCT_TITLE_LINK)
                    title_text = (title_link.text or "").strip()
                except Exception:
                    # Вариант 2: любой элемент с testid, похожим на блок названия карточки
                    for el in product.find_elements(*self.FALLBACK_TITLE_TESTID):
                        txt = (el.text or "").strip()
                        if txt:
                            title_text = txt
                            break

                    # Вариант 3: ссылка на карточку товара по URL, не «сравнить» / «избранное»
                    if not title_text:
                        candidates = []
                        for a in product.find_elements(*self.FALLBACK_LINKS):
                            txt = (a.text or "").strip()
                            if not txt:
                                continue
                            href = (a.get_attribute("href") or "").lower()
                            if not href:
                                continue
                            looks_like_product_link = ("/product/" in href) or href.endswith(".html")
                            if not looks_like_product_link:
                                continue
                            if any(x in href for x in ["compare", "favorite", "wishlist", "basket", "cart"]):
                                continue
                            candidates.append(txt)

                        if candidates:
                            
                            title_text = max(candidates, key=len)

                if not title_text:
                    raise ValueError("Пустой заголовок товара")

                titles.append(title_text)
                count += 1
            except Exception as e:
                print(f"Не удалось получить заголовок для продукта: {e}")
        return titles

    def get_products_count(self):
       
        return len(self.find_elements(self.PRODUCT_ITEMS))
