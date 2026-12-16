import concurrent.futures
import time
from e2e.conftest import register_session


def test_perf_concurrent_state_polling_under_nfr_limit(base_url):
    """NFR-PERF-01: 30 параллельных опросов /state укладываются в порог < 1000 мс (p95 < 500 мс)."""
    client, _ = register_session(base_url, "perf")
    code = client.post(f"{base_url}/api/rooms/create", timeout=5).json()["room"]["code"]
    cookies = client.cookies.get_dict()

    def poll_once(_):
        t0 = time.perf_counter()
        resp = client.get(f"{base_url}/api/rooms/{code}/state", cookies=cookies, timeout=5)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        return resp.status_code, elapsed_ms

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        results = list(pool.map(poll_once, range(30)))

    statuses = [r[0] for r in results]
    latencies = sorted(r[1] for r in results)
    p95_ms = latencies[int(len(latencies) * 0.95) - 1]

    client.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)

    assert all(code == 200 for code in statuses), f"Non-200 responses: {statuses}"
    assert p95_ms < 500.0, f"p95 latency too high: {p95_ms:.1f} ms"


def test_perf_burst_game_actions_stability(base_url):
    """Проверка стабильности при пакетной отправке 20 игровых действий подряд."""
    client, _ = register_session(base_url, "act")
    code = client.post(f"{base_url}/api/rooms/create", timeout=5).json()["room"]["code"]

    t0 = time.perf_counter()
    for idx in range(20):
        resp = client.post(
            f"{base_url}/api/rooms/{code}/action",
            json={"type": "proc_add", "payload": {"proc": {"pid": 1000 + idx, "name": f"p{idx}.exe"}}},
            timeout=5,
        )
        assert resp.status_code == 200
    total_ms = (time.perf_counter() - t0) * 1000.0

    state = client.get(f"{base_url}/api/rooms/{code}/state", timeout=5).json()
    client.post(f"{base_url}/api/rooms/{code}/leave", timeout=5)

    assert len(state["game"]["bad_processes"]) == 20
    assert total_ms < 5000.0, f"20 actions took too long: {total_ms:.1f} ms"
