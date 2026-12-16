import requests
from e2e.conftest import register_session


def test_security_unauthenticated_api_endpoints_return_401(base_url):
    """NFR-SEC-01: неавторизованные запросы к API комнат отклоняются с кодом 401."""
    anon = requests.Session()
    assert anon.post(f"{base_url}/api/rooms/create", timeout=5).status_code == 401
    assert anon.post(f"{base_url}/api/rooms/join", json={"code": "ABCDE"}, timeout=5).status_code == 401
    assert anon.get(f"{base_url}/api/rooms/ABCDE/state", timeout=5).status_code == 401
    assert (
        anon.post(
            f"{base_url}/api/rooms/ABCDE/action",
            json={"type": "finish_prep", "payload": {}},
            timeout=5,
        ).status_code
        == 401
    )


def test_security_protected_pages_redirect_unauthenticated_users(base_url):
    """NFR-SEC-01: защищённые HTML-маршруты перенаправляют гостя на /auth."""
    anon = requests.Session()
    for path in ("/menu", "/modes", "/room", "/role-select", "/game"):
        resp = anon.get(f"{base_url}{path}", allow_redirects=False, timeout=5)
        assert resp.status_code == 302
        assert "/auth" in resp.headers.get("Location", "")


def test_security_role_and_room_isolation(base_url):
    """Проверка разграничения прав в комнате: лимит 2 игрока, уникальность ролей, чужой игрок."""
    p1, _ = register_session(base_url, "p1")
    p2, _ = register_session(base_url, "p2")
    outsider, _ = register_session(base_url, "out")

    code = p1.post(f"{base_url}/api/rooms/create", timeout=5).json()["room"]["code"]
    p2.post(f"{base_url}/api/rooms/join", json={"code": code}, timeout=5)

    # Третий игрок не может войти в заполненную комнату
    join_3 = outsider.post(f"{base_url}/api/rooms/join", json={"code": code}, timeout=5)
    assert join_3.status_code == 409
    assert join_3.json()["message"] == "ROOM_FULL"

    # Посторонний игрок не может выбрать роль в чужой комнате
    outsider_role = outsider.post(
        f"{base_url}/api/rooms/{code}/role", json={"role": "virus"}, timeout=5
    )
    assert outsider_role.status_code == 403
    assert outsider_role.json()["message"] == "NOT_IN_ROOM"

    # Второй игрок не может перехватить уже занятую роль
    assert p1.post(f"{base_url}/api/rooms/{code}/role", json={"role": "virus"}, timeout=5).status_code == 200
    conflict = p2.post(f"{base_url}/api/rooms/{code}/role", json={"role": "virus"}, timeout=5)
    assert conflict.status_code == 409
    assert conflict.json()["message"] == "ROLE_TAKEN"

    p1.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)
    p2.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)


def test_security_sql_injection_payloads_rejected(base_url):
    """Защита от SQL-инъекций и некорректных символов при регистрации и входе."""
    payloads = [
        "admin' OR '1'='1",
        "'; DROP TABLE users;--",
        "<script>alert(1)</script>",
    ]
    for bad_user in payloads:
        r_reg = requests.post(
            f"{base_url}/api/register",
            json={
                "username": bad_user,
                "password": "ValidPassword123",
                "password_confirm": "ValidPassword123",
            },
            timeout=5,
        )
        assert r_reg.status_code == 400

        r_login = requests.post(
            f"{base_url}/api/login",
            json={"username": bad_user, "password": "ValidPassword123"},
            timeout=5,
        )
        assert r_login.status_code == 401
