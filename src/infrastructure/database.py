import os
import sqlite3
from typing import Optional

from src.application.ports import UserRepository
from src.domain.exceptions import UserAlreadyExistsError
from src.domain.models import User

CURRENT_DIRECTORY = os.path.dirname(os.path.abspath(__file__))
# Поднимаемся на две папки вверх (infrastructure -> src -> корень), чтобы users.db лежал в корне
PROJECT_ROOT = os.path.dirname(os.path.dirname(CURRENT_DIRECTORY))
DATABASE_PATH = os.path.join(PROJECT_ROOT, "users.db")


def get_db_connection(db_path: str = DATABASE_PATH) -> sqlite3.Connection:
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    return connection


def init_database(db_path: str = DATABASE_PATH) -> None:
    connection = get_db_connection(db_path)
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            username_key TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            rating INTEGER NOT NULL DEFAULT 1000,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    connection.commit()
    connection.close()


class SqliteUserRepository(UserRepository):
    """Адаптер хранилища пользователей на базе SQLite."""

    def __init__(self, db_path: str = DATABASE_PATH):
        self._db_path = db_path
        init_database(self._db_path)

    def get_by_username_key(self, username_key: str) -> Optional[User]:
        connection = get_db_connection(self._db_path)
        try:
            row = connection.execute(
                "SELECT id, username, username_key, password_hash, rating FROM users WHERE username_key = ?",
                (username_key,),
            ).fetchone()
        finally:
            connection.close()

        if row is None:
            return None

        return User(
            id=row["id"],
            username=row["username"],
            username_key=row["username_key"],
            password_hash=row["password_hash"],
            rating=row["rating"],
        )

    def create(self, username: str, username_key: str, password_hash: str) -> User:
        connection = get_db_connection(self._db_path)
        try:
            cursor = connection.execute(
                "INSERT INTO users (username, username_key, password_hash) VALUES (?, ?, ?)",
                (username, username_key, password_hash),
            )
            connection.commit()
            new_user_id = cursor.lastrowid
        except sqlite3.IntegrityError as exc:
            raise UserAlreadyExistsError("This username is already taken.") from exc
        finally:
            connection.close()

        return User(
            id=new_user_id,
            username=username,
            username_key=username_key,
            password_hash=password_hash,
            rating=1000,
        )
