"""Шифрование и дешифрование текста (Fernet)."""

import base64
import os

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

_SALT = b"nexus-ai-salt"
_DEFAULT_SECRET = "change-me-in-production"


def _get_fernet(secret_key: str | None = None) -> Fernet:
    secret = secret_key or os.getenv("NEXUS_SECRET_KEY", _DEFAULT_SECRET)
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=_SALT,
        iterations=480_000,
    )
    key = base64.urlsafe_b64encode(kdf.derive(secret.encode()))
    return Fernet(key)


def encrypt_text(plain_text: str, secret_key: str | None = None) -> str:
    """Шифрует текст и возвращает строку для хранения в БД."""
    return _get_fernet(secret_key).encrypt(plain_text.encode()).decode()


def decrypt_text(encrypted_text: str, secret_key: str | None = None) -> str:
    """Расшифровывает ранее зашифрованный текст."""
    return _get_fernet(secret_key).decrypt(encrypted_text.encode()).decode()
