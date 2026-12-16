import pytest
from src.domain.exceptions import UserAlreadyExistsError
from src.domain.models import Room
from src.infrastructure.database import SqliteUserRepository
from src.infrastructure.memory_storage import InMemoryRoomRepository


def test_in_memory_room_repository_crud_operations():
    repo = InMemoryRoomRepository()
    room = Room(code="R0001", host_id=1)

    assert repo.exists("R0001") is False
    assert repo.get("R0001") is None

    repo.save(room)
    assert repo.exists("R0001") is True
    assert repo.get("R0001") is room
    assert repo.list_all() == [room]

    repo.delete("R0001")
    assert repo.exists("R0001") is False
    assert repo.list_all() == []


def test_in_memory_room_repository_delete_missing_is_safe():
    repo = InMemoryRoomRepository()
    repo.delete("NONEXISTENT")
    assert repo.list_all() == []


def test_sqlite_user_repository_creates_and_fetches_user(tmp_path):
    db_file = tmp_path / "unit_users.db"
    repo = SqliteUserRepository(db_path=str(db_file))

    created = repo.create("CyberFox", "cyberfox", "hashed_secret")
    assert created.id is not None
    assert created.username == "CyberFox"
    assert created.rating == 1000

    fetched = repo.get_by_username_key("cyberfox")
    assert fetched is not None
    assert fetched.id == created.id
    assert fetched.password_hash == "hashed_secret"


def test_sqlite_user_repository_returns_none_for_missing_user(tmp_path):
    db_file = tmp_path / "unit_users.db"
    repo = SqliteUserRepository(db_path=str(db_file))
    assert repo.get_by_username_key("nobody") is None


def test_sqlite_user_repository_raises_on_duplicate_username_key(tmp_path):
    db_file = tmp_path / "unit_users.db"
    repo = SqliteUserRepository(db_path=str(db_file))
    repo.create("CyberFox", "cyberfox", "hash1")

    with pytest.raises(UserAlreadyExistsError):
        repo.create("CYBERFOX", "cyberfox", "hash2")
