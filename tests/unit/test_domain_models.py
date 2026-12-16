from src.domain.exceptions import (
    AuthenticationError,
    DomainError,
    InvalidRoleError,
    NotInRoomError,
    RoleAlreadyTakenError,
    RoomFullError,
    RoomNotFoundError,
    UserAlreadyExistsError,
    ValidationError,
)
from src.domain.models import (
    MAX_PLAYERS,
    PREPARATION_SECONDS,
    Player,
    Room,
    User,
    make_initial_game_state,
)


def test_make_initial_game_state_sets_default_profile_and_phase():
    state = make_initial_game_state()
    assert state["profile_id"] == "designer"
    assert state["phase"] == "preparation"
    assert state["prep_end_ts"] is None
    assert state["av_signature"] == 0
    assert state["av_quarantine_open"] is False
    assert state["winner"] is None


def test_make_initial_game_state_sets_custom_profile_and_final_hp():
    state = make_initial_game_state(profile_id="sysadmin")
    assert state["profile_id"] == "sysadmin"
    assert state["final"]["active"] is False
    assert state["final"]["virus_hp"] == 1000
    assert state["final"]["av_hp"] == 1000
    assert state["final_fails"] == {"virus": 0, "antivirus": 0}


def test_make_initial_game_state_returns_independent_mutable_containers():
    s1 = make_initial_game_state()
    s2 = make_initial_game_state()
    s1["deleted_folders"].append("System32")
    s1["file_states"]["f1"] = {"infected": True}
    assert s2["deleted_folders"] == []
    assert s2["file_states"] == {}


def test_room_find_player_returns_matching_player_or_none():
    p1 = Player(user_id=1, username="Alice", role="virus")
    p2 = Player(user_id=2, username="Bob", role="antivirus")
    room = Room(code="ABC12", host_id=1, players=[p1, p2])

    assert room.find_player(1) is p1
    assert room.find_player(2) is p2
    assert room.find_player(999) is None


def test_room_is_role_taken_by_other_ignores_same_user():
    p1 = Player(user_id=1, username="Alice", role="virus")
    p2 = Player(user_id=2, username="Bob", role=None)
    room = Room(code="ABC12", host_id=1, players=[p1, p2])

    assert room.is_role_taken_by_other(1, "virus") is False
    assert room.is_role_taken_by_other(2, "virus") is True
    assert room.is_role_taken_by_other(2, "antivirus") is False


def test_room_all_players_ready_requires_max_players_with_roles():
    room = Room(code="ABC12", host_id=1, players=[Player(user_id=1, username="Alice", role="virus")])
    assert room.all_players_ready() is False

    room.players.append(Player(user_id=2, username="Bob", role=None))
    assert room.all_players_ready() is False

    room.players[1].role = "antivirus"
    assert room.all_players_ready() is True


def test_room_to_dict_serializes_host_flag_and_metadata():
    room = Room(
        code="X9Y8Z",
        host_id=2,
        phase="waiting",
        players=[
            Player(user_id=1, username="Alice", role="virus"),
            Player(user_id=2, username="Bob", role="antivirus"),
        ],
    )
    payload = room.to_dict()
    assert payload["code"] == "X9Y8Z"
    assert payload["host_id"] == 2
    assert payload["phase"] == "waiting"
    assert payload["max_players"] == MAX_PLAYERS
    assert payload["players"] == [
        {"user_id": 1, "username": "Alice", "is_host": False, "role": "virus"},
        {"user_id": 2, "username": "Bob", "is_host": True, "role": "antivirus"},
    ]


def test_user_dataclass_default_rating_is_1000():
    user = User(id=1, username="Op", username_key="op", password_hash="hash")
    assert user.rating == 1000
    assert PREPARATION_SECONDS == 120


def test_domain_exceptions_define_expected_http_status_codes():
    assert DomainError("err").status_code == 400
    assert ValidationError("bad").status_code == 400
    assert AuthenticationError().status_code == 401
    assert UserAlreadyExistsError().status_code == 400
    assert NotInRoomError().status_code == 403
    assert RoomNotFoundError().status_code == 404
    assert RoomFullError().status_code == 409
    assert InvalidRoleError().status_code == 400
    assert RoleAlreadyTakenError().status_code == 409
