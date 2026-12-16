import pytest
from src.application.room_service import RoomService
from src.domain.exceptions import RoomNotFoundError
from src.infrastructure.memory_storage import InMemoryRoomRepository


def _make_room(clock_val: float = 5000.0):
    service = RoomService(InMemoryRoomRepository(), clock=lambda: clock_val)
    room = service.create_room(user_id=1, username="Alice")
    return service, room.code


def test_action_on_missing_room_raises_not_found():
    service = RoomService(InMemoryRoomRepository())
    with pytest.raises(RoomNotFoundError):
        service.apply_action("ZZZZZ", "Alice", "finish_prep", {})


def test_action_finish_prep_switches_phase_to_active():
    service, code = _make_room(5000.0)
    service.apply_action(code, "Alice", "finish_prep", {})

    room = service.get_room(code)
    assert room.phase == "active"
    assert room.game["phase"] == "active"
    assert room.game["prep_end_ts"] == 5000.0


def test_action_file_update_applies_only_allowed_fields():
    service, code = _make_room()
    service.apply_action(
        code,
        "Alice",
        "file_update",
        {
            "id": "file_01",
            "infected": True,
            "detected": False,
            "quarantined": False,
            "immuneUntil": 9999,
            "deleted": False,
            "hacked_field": "should_be_ignored",
        },
    )
    f_state = service.get_game_state(code)[2]["file_states"]["file_01"]
    assert f_state == {
        "infected": True,
        "detected": False,
        "quarantined": False,
        "immuneUntil": 9999,
        "deleted": False,
    }
    assert "hacked_field" not in f_state


def test_action_file_update_ignores_payload_without_id():
    service, code = _make_room()
    service.apply_action(code, "Alice", "file_update", {"infected": True})
    assert service.get_game_state(code)[2]["file_states"] == {}


def test_action_file_update_also_updates_extra_downloads():
    service, code = _make_room()
    service.apply_action(
        code,
        "Alice",
        "browser_download",
        {"file": {"id": "dl_1", "name": "crack.exe", "infected": True}},
    )
    service.apply_action(
        code,
        "Bob",
        "file_update",
        {"id": "dl_1", "infected": False, "quarantined": True},
    )
    game = service.get_game_state(code)[2]
    assert game["extra_downloads"][0]["infected"] is False
    assert game["extra_downloads"][0]["quarantined"] is True


def test_action_delete_folder_deduplicates_folder_ids():
    service, code = _make_room()
    service.apply_action(code, "Bob", "delete_folder", {"folderId": "docs"})
    service.apply_action(code, "Bob", "delete_folder", {"folderId": "docs"})
    service.apply_action(code, "Bob", "delete_folder", {})
    assert service.get_game_state(code)[2]["deleted_folders"] == ["docs"]


def test_action_system_bsod_ends_match_with_custom_reason():
    service, code = _make_room()
    service.apply_action(code, "Bob", "system_bsod", {"reason": "Удалён kernel32.dll"})
    game = service.get_game_state(code)[2]
    assert game["phase"] == "ended"
    assert game["winner"] == "virus"
    assert game["win_reason"] == "Удалён kernel32.dll"


def test_action_system_bsod_uses_default_reason_when_empty():
    service, code = _make_room()
    service.apply_action(code, "Bob", "system_bsod", {})
    game = service.get_game_state(code)[2]
    assert game["winner"] == "virus"
    assert "системный объект" in game["win_reason"]


def test_action_proc_add_deduplicates_by_pid():
    service, code = _make_room()
    proc = {"pid": 404, "name": "svchost.exe"}
    service.apply_action(code, "Alice", "proc_add", {"proc": proc})
    service.apply_action(code, "Alice", "proc_add", {"proc": proc})
    service.apply_action(code, "Alice", "proc_add", {})
    assert len(service.get_game_state(code)[2]["bad_processes"]) == 1


def test_action_proc_remove_deletes_only_target_pid():
    service, code = _make_room()
    service.apply_action(code, "Alice", "proc_add", {"proc": {"pid": 101, "name": "a.exe"}})
    service.apply_action(code, "Alice", "proc_add", {"proc": {"pid": 202, "name": "b.exe"}})
    service.apply_action(code, "Bob", "proc_remove", {"pid": 101})

    procs = service.get_game_state(code)[2]["bad_processes"]
    assert len(procs) == 1
    assert procs[0]["pid"] == 202


def test_action_proc_hide_marks_only_target_process_hidden():
    service, code = _make_room()
    service.apply_action(code, "Alice", "proc_add", {"proc": {"pid": 101, "name": "a.exe"}})
    service.apply_action(code, "Alice", "proc_add", {"proc": {"pid": 202, "name": "b.exe"}})
    service.apply_action(code, "Alice", "proc_hide", {"pid": 101})

    procs = service.get_game_state(code)[2]["bad_processes"]
    assert procs[0].get("hidden") is True
    assert procs[1].get("hidden") is None


def test_action_sabotage_caps_event_queue_at_60():
    service, code = _make_room()
    for i in range(75):
        service.apply_action(
            code,
            "Alice",
            "sabotage",
            {"sabotageType": "popup", "count": 3, "message": f"msg_{i}"},
        )
    events = service.get_game_state(code)[2]["sabotage_events"]
    assert len(events) == 60
    assert events[-1]["message"] == "msg_74"


def test_action_junk_add_and_remove_manage_desktop_junk_without_duplicates():
    service, code = _make_room()
    service.apply_action(
        code,
        "Alice",
        "junk_add",
        {"items": [{"id": "j1", "name": "Casino"}, {"id": "j2", "name": "Cleaner"}, {"id": "j1", "name": "Dup"}]},
    )
    assert len(service.get_game_state(code)[2]["desktop_junk"]) == 2

    service.apply_action(code, "Bob", "junk_remove", {"id": "j1"})
    junk = service.get_game_state(code)[2]["desktop_junk"]
    assert len(junk) == 1
    assert junk[0]["id"] == "j2"


def test_action_browser_download_adds_file_proc_and_junk_with_dedup():
    service, code = _make_room()
    payload = {
        "file": {"id": "dl_9", "name": "setup.exe"},
        "proc": {"pid": 909, "name": "dropper.exe"},
        "junk": {"id": "jk_9", "name": "Toolbar"},
    }
    service.apply_action(code, "Alice", "browser_download", payload)
    service.apply_action(code, "Alice", "browser_download", payload)

    game = service.get_game_state(code)[2]
    assert len(game["extra_downloads"]) == 1
    assert len(game["bad_processes"]) == 1
    assert len(game["desktop_junk"]) == 1


def test_action_note_update_stores_text_author_and_default_key():
    service, code = _make_room(7777.0)
    service.apply_action(code, "Alice", "note_update", {"fileId": "todo.txt", "text": "Привет"})
    service.apply_action(code, "Bob", "note_update", {"text": "Дефолтная заметка"})

    notes = service.get_game_state(code)[2]["notes"]
    assert notes["todo.txt"] == {"text": "Привет", "author": "Alice", "ts": 7777.0}
    assert notes["default_note"]["text"] == "Дефолтная заметка"
    assert notes["default_note"]["author"] == "Bob"


def test_action_paint_stroke_validates_points_caps_at_600_and_clear_increments_version():
    service, code = _make_room()
    service.apply_action(code, "Alice", "paint_stroke", {"stroke": {"points": []}})
    assert len(service.get_game_state(code)[2]["paint_strokes"]) == 0

    for i in range(620):
        service.apply_action(code, "Alice", "paint_stroke", {"stroke": {"points": [[i, i]]}})
    assert len(service.get_game_state(code)[2]["paint_strokes"]) == 600

    service.apply_action(code, "Alice", "paint_clear", {})
    game = service.get_game_state(code)[2]
    assert game["paint_strokes"] == []
    assert game["paint_clear_ver"] == 1


def test_action_av_signature_set_clamps_between_0_and_100():
    service, code = _make_room()
    service.apply_action(code, "Bob", "av_signature_set", {"value": -15})
    assert service.get_game_state(code)[2]["av_signature"] == 0

    service.apply_action(code, "Bob", "av_signature_set", {"value": 64})
    assert service.get_game_state(code)[2]["av_signature"] == 64

    service.apply_action(code, "Bob", "av_signature_set", {"value": 180})
    assert service.get_game_state(code)[2]["av_signature"] == 100


def test_action_quarantine_window_toggles_flag():
    service, code = _make_room()
    service.apply_action(code, "Bob", "quarantine_window", {"open": True})
    assert service.get_game_state(code)[2]["av_quarantine_open"] is True
    service.apply_action(code, "Bob", "quarantine_window", {"open": False})
    assert service.get_game_state(code)[2]["av_quarantine_open"] is False


def test_action_final_start_initializes_once_and_ignores_duplicate_start():
    service, code = _make_room(9000.0)
    service.apply_action(
        code,
        "Alice",
        "final_start",
        {"initiator": "virus", "virusMaxHp": 1150, "avMaxHp": 800},
    )
    # Повторный вызов не должен перетирать уже активный бой
    service.apply_action(
        code,
        "Bob",
        "final_start",
        {"initiator": "antivirus", "virusMaxHp": 500, "avMaxHp": 500},
    )
    final = service.get_game_state(code)[2]["final"]
    assert final["active"] is True
    assert final["initiator"] == "virus"
    assert final["virus_max_hp"] == 1150
    assert final["av_max_hp"] == 800
    assert final["virus_hp"] == 1150
    assert final["av_hp"] == 800


def test_action_final_cast_appends_attack_and_caps_at_50():
    service, code = _make_room()
    for i in range(60):
        service.apply_action(
            code,
            "Alice",
            "final_cast",
            {"from": "virus", "patterns": ["bones"], "blueSoul": i % 2 == 0, "label": f"atk_{i}"},
        )
    events = service.get_game_state(code)[2]["final"]["events"]
    assert len(events) == 50
    assert events[-1]["label"] == "atk_59"


def test_action_final_hit_clamps_both_sides_hp_at_zero():
    service, code = _make_room()
    service.apply_action(code, "Alice", "final_start", {"virusMaxHp": 1000, "avMaxHp": 900})

    service.apply_action(code, "Bob", "final_hit", {"target": "virus", "dmg": 350})
    assert service.get_game_state(code)[2]["final"]["virus_hp"] == 650

    service.apply_action(code, "Bob", "final_hit", {"target": "virus", "dmg": 9999})
    assert service.get_game_state(code)[2]["final"]["virus_hp"] == 0

    service.apply_action(code, "Alice", "final_hit", {"target": "antivirus", "dmg": 9999})
    assert service.get_game_state(code)[2]["final"]["av_hp"] == 0


def test_action_final_heal_clamps_both_sides_hp_at_max():
    service, code = _make_room()
    service.apply_action(code, "Alice", "final_start", {"virusMaxHp": 1050, "avMaxHp": 950})
    service.apply_action(code, "Bob", "final_hit", {"target": "virus", "dmg": 200})
    service.apply_action(code, "Alice", "final_hit", {"target": "antivirus", "dmg": 200})

    service.apply_action(code, "Alice", "final_heal", {"role": "virus", "amount": 65})
    assert service.get_game_state(code)[2]["final"]["virus_hp"] == 915

    service.apply_action(code, "Alice", "final_heal", {"role": "virus", "amount": 5000})
    assert service.get_game_state(code)[2]["final"]["virus_hp"] == 1050

    service.apply_action(code, "Bob", "final_heal", {"role": "antivirus", "amount": 5000})
    assert service.get_game_state(code)[2]["final"]["av_hp"] == 950


def test_action_final_reset_increments_fail_counter_for_valid_role_only():
    service, code = _make_room()
    service.apply_action(code, "Alice", "final_start", {"initiator": "virus"})
    service.apply_action(code, "Alice", "final_reset", {"failedInitiator": "virus"})
    service.apply_action(code, "Alice", "final_reset", {"failedInitiator": "unknown_role"})

    game = service.get_game_state(code)[2]
    assert game["final"]["active"] is False
    assert game["final"]["events"] == []
    assert game["final_fails"] == {"virus": 1, "antivirus": 0}


def test_unknown_action_type_is_ignored_safely():
    service, code = _make_room()
    before = dict(service.get_game_state(code)[2])
    service.apply_action(code, "Alice", "totally_unknown_action", {"foo": "bar"})
    after = service.get_game_state(code)[2]
    assert after["phase"] == before["phase"]
