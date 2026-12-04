import os
from flask import Flask
from src.infrastructure.database import init_database
from src.infrastructure.web import web_blueprint

# Определяем абсолютный путь к корню проекта
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Явно указываем Flask, где искать шаблоны и статику
app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static")
)

app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET_KEY", "dev-only-change-this-secret-key")
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

# Подключаем маршруты
app.register_blueprint(web_blueprint)

# Инициализируем БД
init_database()

if __name__ == "__main__":
    print("Сервер запущен: http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)