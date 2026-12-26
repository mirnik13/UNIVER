import numpy as np
import sympy as sp
from sympy import symbols, expand

def divided_differences(x, y):
    n = len(x)
    table = np.zeros((n, n), dtype=object)
    table[:, 0] = y
    
    for j in range(1, n):
        for i in range(n - j):
            table[i][j] = (table[i+1][j-1] - table[i][j-1]) / (x[i+j] - x[i])
    
    return table

def newton_forward(x_data, y_data):
    x = sp.symbols('x')
    n = len(x_data)
    table = divided_differences(x_data, y_data)
    poly = table[0, 0]
    product = 1
    
    for j in range(1, n):
        product *= (x - x_data[j-1])
        poly += table[0, j] * product
    
    return expand(poly)

def newton_backward(x_data, y_data):
    x = sp.symbols('x')
    n = len(x_data)
    table = divided_differences(x_data, y_data)
    poly = table[-1, 0]
    product = 1
    
    for j in range(1, n):
        product *= (x - x_data[-j])
        poly += table[-j-1, j] * product
    
    return expand(poly)

# Пример данных
x_data = [-3, 2.7, -2.4, -2.1, -1.8,  -1.5, -1.2, -0.9, -0.6, -0.3, 0]
y_data = [0.41212, 0.84513, -0.49964, -0.95463, -0.09825, 0.77807, 0.99146, 0.72429, 0.35227, 0.08988, 0]


# Первая формула Ньютона
P_forward = newton_forward(x_data, y_data)
print("Первая формула Ньютона:")
sp.pprint(P_forward)

# Вторая формула Ньютона
P_backward = newton_backward(x_data, y_data)
print("\nВторая формула Ньютона:")
sp.pprint(P_backward)
