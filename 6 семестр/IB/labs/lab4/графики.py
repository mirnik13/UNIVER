import matplotlib.pyplot as plt

# Примерные данные (замени на те, что выдаст код выше)
x = [6000, 8000, 10000, 12000]

# Время для Цезаря (мс)
caesar_enc = [8, 9, 11, 23]
caesar_dec = [55, 9, 13, 15]

# Время для Порты (мс)
porta_enc = [30, 32, 59, 46]
porta_dec = [12, 14, 30, 23]

fig, axs = plt.subplots(2, 2, figsize=(12, 10))

# 1. Время расшифровки Цезаря (Верхний левый) - Синий
axs[0, 0].plot(x, caesar_dec, 'b-o')
axs[0, 0].set_title('Время расшифровки Кл. Цезаря')
axs[0, 0].set_ylabel('Время (мс)')
axs[0, 0].set_xlabel('Количество символов')
axs[0, 0].grid(True)

# 2. Время расшифровки Порты (Верхний правый) - Зеленый
axs[0, 1].plot(x, porta_dec, 'g-o')
axs[0, 1].set_title('Время расшифровки Порты')
axs[0, 1].set_ylabel('Время (мс)')
axs[0, 1].set_xlabel('Количество символов')
axs[0, 1].grid(True)

# 3. Время шифрования Цезаря (Нижний левый) - Красный
axs[1, 0].plot(x, caesar_enc, 'r-o')
axs[1, 0].set_title('Время шифрования Кл. Цезаря')
axs[1, 0].set_ylabel('Время (мс)')
axs[1, 0].set_xlabel('Количество символов')
axs[1, 0].grid(True)

# 4. Время шифрования Порты (Нижний правый) - Фиолетовый
axs[1, 1].plot(x, porta_enc, 'm-o')
axs[1, 1].set_title('Время шифрования Порты')
axs[1, 1].set_ylabel('Время (мс)')
axs[1, 1].set_xlabel('Количество символов')
axs[1, 1].grid(True)

plt.tight_layout()
plt.show()