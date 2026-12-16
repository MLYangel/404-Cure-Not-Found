import re
from werkzeug.security import check_password_hash, generate_password_hash

from src.application.ports import UserRepository
from src.domain.exceptions import AuthenticationError, ValidationError
from src.domain.models import User

USERNAME_REGEX = re.compile(r"^[\w.-]{3,20}$", flags=re.UNICODE)


def valid_username(username: str) -> bool:
    if not isinstance(username, str):
        return False
    return bool(USERNAME_REGEX.fullmatch(username))


def valid_password(password: str) -> bool:
    if not isinstance(password, str):
        return False
    return 8 <= len(password) <= 128


class AuthService:

    def __init__(self, user_repository: UserRepository):
        self._users = user_repository

    def register(self, raw_username: str, password: str, password_confirm: str) -> User:
        username = (raw_username or "").strip()
        password = password or ""
        password_confirm = password_confirm or ""

        if not valid_username(username):
            raise ValidationError("Username must contain between 3 and 20 characters.")

        if not valid_password(password):
            raise ValidationError("Password must contain between 8 and 128 characters.")

        if password != password_confirm:
            raise ValidationError("Passwords do not match.")

        username_key = username.casefold()
        password_hash = generate_password_hash(password)
        return self._users.create(
            username=username,
            username_key=username_key,
            password_hash=password_hash,
        )

    def login(self, raw_username: str, password: str) -> User:
        username = (raw_username or "").strip()
        password = password or ""

        if not username or not password:
            raise ValidationError("Username and password are required.")

        user = self._users.get_by_username_key(username.casefold())
        if user is None or not check_password_hash(user.password_hash, password):
            raise AuthenticationError("Invalid username or password.")

        return user
