import os
import sqlite3

CURRENT_DIRECTORY = os.path.dirname(os.path.abspath(__file__))
# Поднимаемся на две папки вверх (infrastructure -> src -> корень), чтобы users.db лежал в корне
PROJECT_ROOT = os.path.dirname(os.path.dirname(CURRENT_DIRECTORY))
DATABASE_PATH = os.path.join(PROJECT_ROOT, "users.db")

def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def init_database():
    connection = get_db_connection()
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