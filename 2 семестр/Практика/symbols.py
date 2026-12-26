r = []
for i in range(256):
    if i == 10:
        r.append("IN::T")
    elif i == 192:
        r.append("'-'")
    elif i == 88:
        r.append("IN::I")
    else:
        r.append("IN::F")

print("Разрешенные символы (вводить коды этих символов так как они есть в таблице кодировки windows 1251):")
for i in range(256):
    a = input()
    if a.isdigit():
        r[int(a)] = "IN::T"
    else:
        break

for i in range(0,256, 16):
    print(', '.join(r[i:i+16]), ', \\')