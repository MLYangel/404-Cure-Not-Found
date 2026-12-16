from main import create_app


def test_full_auth_and_room_api_flow(tmp_path):
    db_file = tmp_path / "test_users.db"
    app = create_app(db_path=str(db_file))
    app.config["TESTING"] = True

    client1 = app.test_client()
    client2 = app.test_client()

    # Регистрация двух игроков
    r1 = client1.post(
        "/api/register",
        json={"username": "VirusPlayer", "password": "Password123", "password_confirm": "Password123"},
    )
    assert r1.status_code == 200 and r1.get_json()["success"] is True

    r2 = client2.post(
        "/api/register",
        json={"username": "AvPlayer", "password": "Password123", "password_confirm": "Password123"},
    )
    assert r2.status_code == 200 and r2.get_json()["success"] is True

    # Создание комнаты и вход
    create_resp = client1.post("/api/rooms/create").get_json()
    assert create_resp["success"] is True
    code = create_resp["room"]["code"]

    join_resp = client2.post("/api/rooms/join", json={"code": code}).get_json()
    assert join_resp["success"] is True
    assert len(join_resp["room"]["players"]) == 2

    # Выбор ролей и старт фазы подготовки
    assert client1.post(f"/api/rooms/{code}/role", json={"role": "virus"}).status_code == 200
    assert client2.post(f"/api/rooms/{code}/role", json={"role": "virus"}).status_code == 409
    role2 = client2.post(f"/api/rooms/{code}/role", json={"role": "antivirus"}).get_json()
    assert role2["room"]["phase"] == "preparation"

    # Проверка состояния и досрочное завершение подготовки
    state = client1.get(f"/api/rooms/{code}/state").get_json()
    assert state["success"] is True
    assert state["game"]["phase"] == "preparation"
    assert state["prep_seconds_left"] > 0

    assert client1.post(f"/api/rooms/{code}/action", json={"type": "finish_prep", "payload": {}}).status_code == 200
    state_after = client2.get(f"/api/rooms/{code}/state").get_json()
    assert state_after["game"]["phase"] == "active"
