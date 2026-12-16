import pytest
from src.application.room_service import RoomService
from src.domain.exceptions import (
    InvalidRoleError,
    NotInRoomError,
    RoleAlreadyTakenError,
    RoomFullError,
    RoomNotFoundError,
    ValidationError,
)
from src.infrastructure.memory_storage import InMemoryRoomRepository


def test_create_room_initializes_5_char_code_and_host():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    assert len(room.code) == 5
    assert room.code.isalnum() and room.code == room.code.upper()
    assert room.host_id == 1
    assert room.phase == "waiting"
    assert len(room.players) == 1
    assert room.players[0].role is None


def test_create_room_removes_creator_from_previous_room_and_deletes_if_empty():
    service = RoomService(InMemoryRoomRepository())
    first = service.create_room(user_id=1, username="Alice")
    second = service.create_room(user_id=1, username="Alice")

    assert second.code != first.code
    with pytest.raises(RoomNotFoundError):
        service.get_room(first.code)


def test_create_room_removes_creator_from_previous_room_without_deleting_remaining_player():
    service = RoomService(InMemoryRoomRepository())
    first = service.create_room(user_id=1, username="Alice")
    service.join_room(first.code, user_id=2, username="Bob")

    service.create_room(user_id=1, username="Alice")
    old_room = service.get_room(first.code)
    assert len(old_room.players) == 1
    assert old_room.players[0].user_id == 2


def test_join_room_normalizes_lowercase_and_whitespace_code():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    joined = service.join_room(f"  {room.code.lower()}  ", user_id=2, username="Bob")
    assert len(joined.players) == 2
    assert joined.players[1].username == "Bob"


def test_join_room_is_idempotent_for_existing_player():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")

    joined_again = service.join_room(room.code, user_id=2, username="Bob")
    assert len(joined_again.players) == 2


def test_join_room_rejects_empty_code():
    service = RoomService(InMemoryRoomRepository())
    with pytest.raises(ValidationError):
        service.join_room("   ", user_id=2, username="Bob")


def test_join_room_rejects_nonexistent_room():
    service = RoomService(InMemoryRoomRepository())
    with pytest.raises(RoomNotFoundError):
        service.join_room("NOPE1", user_id=2, username="Bob")


def test_join_room_rejects_third_player_when_full():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")

    with pytest.raises(RoomFullError):
        service.join_room(room.code, user_id=3, username="Charlie")


def test_get_room_raises_when_not_found():
    service = RoomService(InMemoryRoomRepository())
    with pytest.raises(RoomNotFoundError):
        service.get_room("XXXXX")


def test_choose_role_single_player_keeps_waiting_phase():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    updated = service.choose_role(room.code, user_id=1, raw_role="  VIRUS ")
    assert updated.players[0].role == "virus"
    assert updated.phase == "waiting"


def test_choose_role_allows_switching_own_role_when_other_role_free():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    service.choose_role(room.code, user_id=1, raw_role="virus")
    updated = service.choose_role(room.code, user_id=1, raw_role="antivirus")
    assert updated.players[0].role == "antivirus"


def test_choose_role_rejects_invalid_role_name():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    with pytest.raises(InvalidRoleError):
        service.choose_role(room.code, user_id=1, raw_role="admin")


def test_choose_role_rejects_outsider_not_in_room():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")

    with pytest.raises(NotInRoomError):
        service.choose_role(room.code, user_id=99, raw_role="virus")


def test_choose_role_rejects_role_already_taken_by_opponent():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")
    service.choose_role(room.code, user_id=1, raw_role="virus")

    with pytest.raises(RoleAlreadyTakenError):
        service.choose_role(room.code, user_id=2, raw_role="virus")


def test_choose_role_starts_120s_preparation_when_both_players_ready():
    service = RoomService(InMemoryRoomRepository(), clock=lambda: 1000.0)
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")
    service.choose_role(room.code, user_id=1, raw_role="virus")

    updated = service.choose_role(room.code, user_id=2, raw_role="antivirus")
    assert updated.phase == "preparation"
    assert updated.game["phase"] == "preparation"
    assert updated.game["prep_end_ts"] == 1120.0


def test_get_game_state_counts_down_and_transitions_to_active_at_120s():
    now = [1000.0]
    service = RoomService(InMemoryRoomRepository(), clock=lambda: now[0])
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")
    service.choose_role(room.code, user_id=1, raw_role="virus")
    service.choose_role(room.code, user_id=2, raw_role="antivirus")

    now[0] = 1050.0
    _, prep_left, game = service.get_game_state(room.code)
    assert prep_left == 70
    assert game["phase"] == "preparation"

    now[0] = 1119.0
    _, prep_left, game = service.get_game_state(room.code)
    assert prep_left == 1
    assert game["phase"] == "preparation"

    now[0] = 1120.0
    _, prep_left, game = service.get_game_state(room.code)
    assert prep_left == 0
    assert game["phase"] == "active"


def test_get_game_state_initializes_prep_end_ts_if_missing():
    service = RoomService(InMemoryRoomRepository(), clock=lambda: 2000.0)
    room = service.create_room(user_id=1, username="Alice")

    server_time, prep_left, game = service.get_game_state(room.code)
    assert server_time == 2000.0
    assert prep_left == 120
    assert game["prep_end_ts"] == 2120.0


def test_leave_room_is_safe_noop_for_missing_room():
    service = RoomService(InMemoryRoomRepository())
    service.leave_room("NOPE1", user_id=1)  # Не должно падать


def test_leave_room_keeps_host_when_guest_leaves():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")

    service.leave_room(room.code, user_id=2)
    remaining = service.get_room(room.code)
    assert remaining.host_id == 1
    assert len(remaining.players) == 1


def test_leave_room_transfers_host_and_deletes_when_empty():
    service = RoomService(InMemoryRoomRepository())
    room = service.create_room(user_id=1, username="Alice")
    service.join_room(room.code, user_id=2, username="Bob")

    service.leave_room(room.code, user_id=1)
    assert service.get_room(room.code).host_id == 2

    service.leave_room(room.code, user_id=2)
    with pytest.raises(RoomNotFoundError):
        service.get_room(room.code)
