import requests
from e2e.conftest import register_session


def test_e2e_health_endpoint_reports_ok_and_metrics(base_url):
    resp = requests.get(f"{base_url}/health", timeout=5)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["service"] == "404-cure-not-found"
    assert "metrics" in body
    assert body["metrics"]["requests_total"] >= 1


def test_e2e_full_pvp_match_lifecycle(base_url):
    """Сквозной сценарий UC-01..UC-07: от регистрации до финальной арены USB_CORE."""
    virus_client, _ = register_session(base_url, "vir")
    av_client, _ = register_session(base_url, "av")

    # 1. Создание комнаты и подключение второго игрока по 5-значному коду
    create_resp = virus_client.post(f"{base_url}/api/rooms/create", timeout=5)
    assert create_resp.status_code == 200
    room_code = create_resp.json()["room"]["code"]
    assert len(room_code) == 5

    join_resp = av_client.post(
        f"{base_url}/api/rooms/join", json={"code": room_code}, timeout=5
    )
    assert join_resp.status_code == 200
    assert len(join_resp.json()["room"]["players"]) == 2

    # 2. Выбор ролей и переход в подготовительную фазу (120 с)
    r_vir = virus_client.post(
        f"{base_url}/api/rooms/{room_code}/role", json={"role": "virus"}, timeout=5
    )
    assert r_vir.status_code == 200

    r_av = av_client.post(
        f"{base_url}/api/rooms/{room_code}/role", json={"role": "antivirus"}, timeout=5
    )
    assert r_av.status_code == 200
    assert r_av.json()["room"]["phase"] == "preparation"

    # 3. Заражение файла, добавление процесса и досрочное завершение подготовки
    assert (
        virus_client.post(
            f"{base_url}/api/rooms/{room_code}/action",
            json={"type": "file_update", "payload": {"id": "doc_1", "infected": True}},
            timeout=5,
        ).status_code
        == 200
    )
    assert (
        virus_client.post(
            f"{base_url}/api/rooms/{room_code}/action",
            json={"type": "proc_add", "payload": {"proc": {"pid": 777, "name": "winlogon.exe"}}},
            timeout=5,
        ).status_code
        == 200
    )
    assert (
        virus_client.post(
            f"{base_url}/api/rooms/{room_code}/action",
            json={"type": "finish_prep", "payload": {}},
            timeout=5,
        ).status_code
        == 200
    )

    # 4. Антивирус видит активную фазу, снимает процесс и доводит Сигнатуру до 100%
    state_av = av_client.get(f"{base_url}/api/rooms/{room_code}/state", timeout=5).json()
    assert state_av["game"]["phase"] == "active"
    assert state_av["game"]["file_states"]["doc_1"]["infected"] is True
    assert len(state_av["game"]["bad_processes"]) == 1

    av_client.post(
        f"{base_url}/api/rooms/{room_code}/action",
        json={"type": "proc_remove", "payload": {"pid": 777}},
        timeout=5,
    )
    av_client.post(
        f"{base_url}/api/rooms/{room_code}/action",
        json={"type": "av_signature_set", "payload": {"value": 100}},
        timeout=5,
    )

    # 5. Запуск финальной 5-й фазы (USB_CORE), обмен ударами и лечение сферой (+65 HP)
    av_client.post(
        f"{base_url}/api/rooms/{room_code}/action",
        json={
            "type": "final_start",
            "payload": {"initiator": "antivirus", "virusMaxHp": 1050, "avMaxHp": 1000},
        },
        timeout=5,
    )
    av_client.post(
        f"{base_url}/api/rooms/{room_code}/action",
        json={"type": "final_hit", "payload": {"target": "virus", "dmg": 150}},
        timeout=5,
    )
    virus_client.post(
        f"{base_url}/api/rooms/{room_code}/action",
        json={"type": "final_heal", "payload": {"role": "virus", "amount": 65}},
        timeout=5,
    )

    final_state = virus_client.get(f"{base_url}/api/rooms/{room_code}/state", timeout=5).json()
    assert final_state["game"]["final"]["active"] is True
    assert final_state["game"]["final"]["virus_hp"] == 965

    # 6. Выход обоих игроков и автоочистка комнаты
    assert virus_client.post(f"{base_url}/api/rooms/{room_code}/leave", timeout=5).status_code == 200
    assert av_client.post(f"{base_url}/api/rooms/{room_code}/leave", timeout=5).status_code == 200
    assert virus_client.get(f"{base_url}/api/rooms/{room_code}", timeout=5).status_code == 404


def test_e2e_bsod_critical_error_grants_virus_victory(base_url):
    """Сценарий UC-05 (E2): удаление системного объекта вызывает BSOD и победу Вируса."""
    virus_client, _ = register_session(base_url, "vir")
    av_client, _ = register_session(base_url, "av")

    code = virus_client.post(f"{base_url}/api/rooms/create", timeout=5).json()["room"]["code"]
    av_client.post(f"{base_url}/api/rooms/join", json={"code": code}, timeout=5)

    resp = av_client.post(
        f"{base_url}/api/rooms/{code}/action",
        json={"type": "system_bsod", "payload": {"reason": "Удалён System32"}},
        timeout=5,
    )
    assert resp.status_code == 200

    state = virus_client.get(f"{base_url}/api/rooms/{code}/state", timeout=5).json()
    assert state["game"]["phase"] == "ended"
    assert state["game"]["winner"] == "virus"

    virus_client.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)
    av_client.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)


def test_intentional_failure_demo():
    assert 1 == 2, "Намеренная ошибка для проверки остановки пайплайна до Production"