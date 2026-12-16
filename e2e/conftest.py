import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("BASE_URL", "http://127.0.0.1:5000").rstrip("/")


@pytest.fixture(scope="session")
def base_url() -> str:
    """Адрес тестируемого окружения задаётся снаружи через переменную BASE_URL."""
    try:
        resp = requests.get(f"{BASE_URL}/health", timeout=5)
        resp.raise_for_status()
    except requests.RequestException as exc:
        pytest.fail(
            f"Целевой сервер {BASE_URL} недоступен ({exc}). "
            "Запустите приложение (или Staging-контур) и передайте BASE_URL."
        )
    return BASE_URL


def unique_username(prefix: str = "u") -> str:
    """Генерирует уникальное имя (до 20 символов) для воспроизводимости прогонов."""
    return f"{prefix}_{uuid.uuid4().hex[:10]}"


def register_session(base_url: str, prefix: str = "op") -> tuple[requests.Session, str]:
    sess = requests.Session()
    username = unique_username(prefix)
    password = "E2EPassword123!"
    resp = sess.post(
        f"{base_url}/api/register",
        json={
            "username": username,
            "password": password,
            "password_confirm": password,
        },
        timeout=5,
    )
    assert resp.status_code == 200, f"Registration failed: {resp.text}"
    assert resp.json().get("success") is True
    return sess, username
