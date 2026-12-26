"""Проверка работоспособности API."""

import io
import os
import sys

from fastapi.testclient import TestClient

from core.security import decrypt_text, encrypt_text
from main import UPLOAD_DIR, app

client = TestClient(app)
passed = 0
failed = 0
warnings = []


def check(name: str, condition: bool, detail: str = "") -> None:
    global passed, failed
    if condition:
        passed += 1
        print(f"[OK] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}" + (f" — {detail}" if detail else ""))


def warn(name: str, detail: str) -> None:
    warnings.append(f"{name}: {detail}")
    print(f"[WARN] {name} — {detail}")


print("=== Nexus AI Backend — проверка ===\n")

# 1. Инфраструктура
check("Папка temp_uploads создана", os.path.isdir(UPLOAD_DIR))

# 2. Шифрование
original = "sk-test-key-12345"
encrypted = encrypt_text(original)
decrypted = decrypt_text(encrypted)
check("Шифрование/дешифрование API-ключа", decrypted == original)

# 3. Health
r = client.get("/health")
check("GET /health status 200", r.status_code == 200)
check("GET /health status ok", r.json().get("status") == "ok")

# 4. Создание проекта
r = client.post(
    "/projects",
    json={
        "name": "Test Project",
        "api_key": "sk-test-fake-key",
        "system_prompt": "Ты помощник.",
    },
)
check("POST /projects status 201", r.status_code == 201)
project = r.json()
project_id = project.get("id")
check("POST /projects возвращает id", isinstance(project_id, int))
check("POST /projects не возвращает ключ", "api_key" not in project and "encrypted_api_key" not in project)

# 5. 404 для несуществующего проекта
r = client.post("/chat", json={"project_id": 999999, "question": "test"})
check("POST /chat 404 для несуществующего проекта", r.status_code == 404)

r = client.post(
    "/projects/999999/upload",
    files={"file": ("test.txt", b"content", "text/plain")},
)
check("POST /upload 404 для несуществующего проекта", r.status_code == 404)

# 6. Загрузка файла (может упасть на OpenAI без реального ключа)
test_content = (
    "Nexus AI — платформа для встраиваемых AI-виджетов.\n"
    "Она использует RAG для ответов на вопросы по загруженным документам.\n"
    "Документ содержит информацию о машинном обучении и векторных базах данных."
).encode("utf-8")

try:
    r = client.post(
        f"/projects/{project_id}/upload",
        files={"file": ("test_doc.txt", test_content, "text/plain")},
    )
    upload_ok = r.status_code == 200
except Exception as exc:
    upload_ok = False
    r = None
    warn("POST /upload", str(exc)[:300])

if upload_ok and r is not None:
    data = r.json()
    check("POST /upload status 200", True)
    check("POST /upload возвращает chunks_indexed", data.get("chunks_indexed", 0) > 0, str(data))
    chunks_indexed = data.get("chunks_indexed", 0)
elif r is not None:
    warn(
        "POST /upload",
        f"status {r.status_code}: {r.text[:300]}. "
        "Нужен валидный OpenAI API-ключ для эмбеддингов.",
    )

# 7. Чат (может упасть на OpenAI без реального ключа)
try:
    r = client.post(
        "/chat",
        json={"project_id": project_id, "question": "Что такое Nexus AI?"},
    )
    chat_ok = r.status_code == 200
except Exception as exc:
    chat_ok = False
    r = None
    warn("POST /chat", str(exc)[:300])

if chat_ok and r is not None:
    data = r.json()
    check("POST /chat status 200", True)
    check("POST /chat возвращает answer", bool(data.get("answer")), str(data))
elif r is not None:
    warn(
        "POST /chat",
        f"status {r.status_code}: {r.text[:300]}. "
        "Нужен валидный OpenAI API-ключ и проиндексированные документы.",
    )

# 8. Временные файлы удаляются
temp_files = list(os.listdir(UPLOAD_DIR)) if os.path.isdir(UPLOAD_DIR) else []
check("Временные файлы удалены после upload", len(temp_files) == 0, f"осталось: {temp_files}")

print(f"\n=== Итог: {passed} OK, {failed} FAIL ===")
if warnings:
    print(f"\nПредупреждения ({len(warnings)}):")
    for w in warnings:
        print(f"  - {w}")

sys.exit(1 if failed else 0)
