import os
from flask import Flask

from src.application.auth_service import AuthService
from src.application.room_service import RoomService
from src.infrastructure.database import DATABASE_PATH, SqliteUserRepository
from src.infrastructure.memory_storage import InMemoryRoomRepository
from src.infrastructure.web import create_web_blueprint

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def create_app(db_path: str = DATABASE_PATH) -> Flask:
    """Composition Root: сборка слоёв гексагональной архитектуры."""
    flask_app = Flask(
        __name__,
        template_folder=os.path.join(BASE_DIR, "templates"),
        static_folder=os.path.join(BASE_DIR, "static"),
    )

    flask_app.config["SECRET_KEY"] = os.environ.get(
        "FLASK_SECRET_KEY", "dev-only-change-this-secret-key"
    )
    flask_app.config["SESSION_COOKIE_HTTPONLY"] = True
    flask_app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

    # Инфраструктурные адаптеры (Outbound Adapters)
    user_repo = SqliteUserRepository(db_path=db_path)
    room_repo = InMemoryRoomRepository()

    # Прикладные сервисы (Application Layer)
    auth_service = AuthService(user_repository=user_repo)
    room_service = RoomService(room_repository=room_repo)

    # Входной HTTP-адаптер (Inbound Adapter)
    web_blueprint = create_web_blueprint(
        auth_service=auth_service,
        room_service=room_service,
    )
    flask_app.register_blueprint(web_blueprint)

    return flask_app


app = create_app()

if __name__ == "__main__":
    print("Сервер запущен: http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
