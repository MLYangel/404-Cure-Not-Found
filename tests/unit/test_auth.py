import pytest
from src.application.auth_service import AuthService, valid_password, valid_username
from src.application.ports import UserRepository
from src.domain.exceptions import (
    AuthenticationError,
    UserAlreadyExistsError,
    ValidationError,
)
from src.domain.models import User


class FakeUserRepository(UserRepository):
    """Изолированный стаб хранилища пользователей без SQLite."""

    def __init__(self):
        self._users = {}
        self._seq = 1

    def get_by_username_key(self, username_key: str):
        return self._users.get(username_key)

    def create(self, username: str, username_key: str, password_hash: str) -> User:
        if username_key in self._users:
            raise UserAlreadyExistsError()
        user = User(
            id=self._seq,
            username=username,
            username_key=username_key,
            password_hash=password_hash,
        )
        self._seq += 1
        self._users[username_key] = user
        return user


def test_valid_username_accepts_min_and_max_length():
    assert valid_username("Abc") is True
    assert valid_username("A" * 20) is True


def test_valid_username_accepts_cyrillic_digits_dots_hyphens_underscores():
    assert valid_username("Virus_2026") is True
    assert valid_username("Игрок.Один") is True
    assert valid_username("A-b") is True


def test_valid_username_rejects_too_short_or_too_long():
    assert valid_username("") is False
    assert valid_username("Ab") is False
    assert valid_username("A" * 21) is False


def test_valid_username_rejects_spaces_and_special_symbols():
    assert valid_username("User@Name") is False
    assert valid_username(" User ") is False
    assert valid_username("User Name") is False
    assert valid_username("User!123") is False


def test_valid_username_rejects_sql_and_xss_payloads():
    assert valid_username("admin' OR '1'='1") is False
    assert valid_username("'; DROP TABLE users;--") is False
    assert valid_username("<script>alert(1)</script>") is False


def test_valid_username_rejects_non_string_values():
    assert valid_username(None) is False
    assert valid_username(12345) is False


def test_valid_password_accepts_boundary_lengths():
    assert valid_password("12345678") is True
    assert valid_password("a" * 128) is True


def test_valid_password_rejects_out_of_bounds_and_non_strings():
    assert valid_password("") is False
    assert valid_password("1234567") is False
    assert valid_password("a" * 129) is False
    assert valid_password(None) is False
    assert valid_password(12345678) is False


def test_register_hashes_password_and_strips_username():
    repo = FakeUserRepository()
    service = AuthService(repo)

    created = service.register("  Operator_1  ", "StrongPass123", "StrongPass123")
    assert created.id == 1
    assert created.username == "Operator_1"
    assert created.username_key == "operator_1"
    assert created.password_hash != "StrongPass123"


def test_register_rejects_invalid_username():
    service = AuthService(FakeUserRepository())
    with pytest.raises(ValidationError):
        service.register("ab", "StrongPass123", "StrongPass123")


def test_register_rejects_short_password():
    service = AuthService(FakeUserRepository())
    with pytest.raises(ValidationError):
        service.register("Operator_1", "short", "short")


def test_register_rejects_password_mismatch():
    service = AuthService(FakeUserRepository())
    with pytest.raises(ValidationError):
        service.register("Operator_1", "StrongPass123", "OtherPass123")


def test_register_rejects_duplicate_username_ignoring_case():
    service = AuthService(FakeUserRepository())
    service.register("Operator_1", "StrongPass123", "StrongPass123")
    with pytest.raises(UserAlreadyExistsError):
        service.register("OPERATOR_1", "StrongPass123", "StrongPass123")


def test_login_succeeds_case_insensitively_with_whitespace():
    service = AuthService(FakeUserRepository())
    created = service.register("Operator_1", "StrongPass123", "StrongPass123")

    logged_in = service.login("  operator_1  ", "StrongPass123")
    assert logged_in.id == created.id
    assert logged_in.username == "Operator_1"


def test_login_rejects_empty_username_or_password():
    service = AuthService(FakeUserRepository())
    with pytest.raises(ValidationError):
        service.login("", "StrongPass123")
    with pytest.raises(ValidationError):
        service.login("Operator_1", "")


def test_login_rejects_wrong_password_or_unknown_user():
    service = AuthService(FakeUserRepository())
    service.register("Operator_1", "StrongPass123", "StrongPass123")

    with pytest.raises(AuthenticationError):
        service.login("Operator_1", "WrongPassword")
    with pytest.raises(AuthenticationError):
        service.login("GhostUser", "StrongPass123")
