from flask import (
    Flask,
    render_template,
    request,
    session,
    jsonify,
    redirect,
    url_for,
)
from flask_socketio import SocketIO, join_room
from werkzeug.security import generate_password_hash, check_password_hash

import os
import re
import random
import string
import time
import threading
import uuid
import sqlite3


# ==========================================
# НАСТРОЙКА ПРИЛОЖЕНИЯ
# ==========================================

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get(
    "FLASK_SECRET_KEY",
    "dev-only-change-this-secret-key",
)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading",
)

rooms = {}
PREPARATION_TIME = 120
MAX_PLAYERS = 2

DATABASE_PATH = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "users.db",
)


# ==========================================
# БАЗА ДАННЫХ И АККАУНТЫ
# ==========================================

def get_db():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_db() as db:
        db.execute(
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


def valid_username(username):
    return bool(
        re.fullmatch(r"[\w.-]{3,20}", username, flags=re.UNICODE)
    )


def valid_password(password):
    return isinstance(password, str) and 8 <= len(password) <= 128


def api_error(message, status=400):
    return jsonify({"success": False, "message": message}), status


init_db()


# ==========================================
# СТРАНИЦЫ
# ==========================================

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/auth")
def auth():
    if session.get("user_id"):
        return redirect(url_for("menu"))

    return render_template("auth.html")


@app.route("/menu")
def menu():
    if not session.get("user_id"):
        return redirect(url_for("auth"))

    return render_template(
        "menu.html",
        username=session.get("username", "Operator"),
    )


@app.route("/game")
def game():
    if not session.get("user_id"):
        return redirect(url_for("auth"))

    return render_template("game.html")


# ==========================================
# API АВТОРИЗАЦИИ
# ==========================================

@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(silent=True) or {}

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    password_confirm = data.get("password_confirm") or ""

    if not valid_username(username):
        return api_error(
            "Логин должен содержать от 3 до 20 символов: "
            "буквы, цифры, точку, дефис или подчёркивание."
        )

    if not valid_password(password):
        return api_error("Пароль должен содержать от 8 до 128 символов.")

    if password != password_confirm:
        return api_error("Пароли не совпадают.")

    username_key = username.casefold()
    password_hash = generate_password_hash(password)

    try:
        with get_db() as db:
            cursor = db.execute(
                """
                INSERT INTO users (username, username_key, password_hash)
                VALUES (?, ?, ?)
                """,
                (username, username_key, password_hash),
            )
            user_id = cursor.lastrowid

    except sqlite3.IntegrityError:
        return api_error("Этот логин уже занят.")

    session.clear()
    session["user_id"] = user_id
    session["username"] = username

    return jsonify({
        "success": True,
        "message": "Аккаунт создан.",
        "username": username,
        "redirect": url_for("menu"),
    })


@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(silent=True) or {}

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return api_error("Введи логин и пароль.")

    with get_db() as db:
        user = db.execute(
            """
            SELECT id, username, password_hash
            FROM users
            WHERE username_key = ?
            """,
            (username.casefold(),),
        ).fetchone()

    if user is None or not check_password_hash(
        user["password_hash"], password
    ):
        return api_error("Неверный логин или пароль.", 401)

    session.clear()
    session["user_id"] = user["id"]
    session["username"] = user["username"]

    return jsonify({
        "success": True,
        "message": "Вход выполнен.",
        "username": user["username"],
        "redirect": url_for("menu"),
    })


@app.route("/api/logout", methods=["POST"])
def api_logout():
    session.clear()

    return jsonify({
        "success": True,
        "redirect": url_for("auth"),
    })


# ==========================================
# СОЗДАНИЕ КОМНАТЫ И ИГРОКОВ
# ==========================================

def create_code():
    while True:
        code = "".join(
            random.choices(string.ascii_uppercase + string.digits, k=5)
        )
        if code not in rooms:
            return code


def create_player(name, sid):
    return {
        "player_id": uuid.uuid4().hex,
        "sid": sid,
        "name": name,
        "role": None,
        "points": 0,
    }


def create_files():
    names = [
        ("system_core.exe", "Большой"),
        ("photo_archive.dat", "Большой"),
        ("notes.txt", "Маленький"),
        ("browser_cache.tmp", "Маленький"),
        ("update_service.exe", "Маленький"),
        ("family_photo.jpg", "Маленький"),
        ("driver_helper.dll", "Маленький"),
        ("report_2026.docx", "Маленький"),
    ]

    return [
        {
            "id": str(i),
            "name": name,
            "size": size,
            "infected": False,
            "quarantined": False,
            "scanned": False,
        }
        for i, (name, size) in enumerate(names, start=1)
    ]


def make_room(code, sid, name):
    player = create_player(name, sid)

    return {
        "code": code,
        "players": {
            player["player_id"]: player,
        },
        "phase": "waiting",
        "files": create_files(),
        "virus_units": 8,
        "quarantine": [],
        "processes": [],
        "upgrades": {
            "scan_speed": 0,
            "clean_speed": 0,
            "detection": 0,
            "quarantine": 0,
        },
        "preparation_end": None,
        "winner": None,
        "result_message": "",
        "cooldowns": {},
    }


def get_room(code):
    return rooms.get((code or "").strip().upper())


def get_player(room):
    for player in room["players"].values():
        if player["sid"] == request.sid:
            return player
    return None


def send_error(message):
    socketio.emit(
        "error_message",
        {"message": message},
        to=request.sid,
    )


def active_players(room):
    return [
        player for player in room["players"].values()
        if player["sid"] is not None
    ]


def room_player_count(room):
    # Считаем сохранённые места, включая временно отключившихся игроков.
    return len(room["players"])


def require_player(room, roles=None, phases=None):
    player = get_player(room)

    if not player:
        send_error("Игрок не подключён к комнате.")
        return None

    if roles and player["role"] not in roles:
        send_error("Это действие недоступно твоей роли.")
        return None

    if phases and room["phase"] not in phases:
        send_error("Сейчас это действие недоступно.")
        return None

    if room["winner"]:
        send_error("Матч уже завершён.")
        return None

    return player


# ==========================================
# СОСТОЯНИЕ ИГРЫ
# ==========================================

def game_state(room):
    now = time.time()

    return {
        "room": room["code"],
        "players": [
            {
                "name": p["name"],
                "role": p["role"],
                "points": p["points"],
            }
            for p in room["players"].values()
        ],
        "player_count": room_player_count(room),
        "phase": room["phase"],
        "files": room["files"],
        "infected": sum(
            1 for f in room["files"]
            if f["infected"] and not f["quarantined"]
        ),
        "virus_units": room["virus_units"],
        "quarantine": room["quarantine"],
        "processes": room["processes"],
        "upgrades": room["upgrades"],
        "winner": room["winner"],
        "result_message": room["result_message"],
        "preparation_remaining": max(
            0,
            int((room["preparation_end"] or now) - now),
        ),
    }


def broadcast(code):
    room = get_room(code)

    if room:
        socketio.emit(
            "game_state",
            game_state(room),
            to=code,
        )


# ==========================================
# ПОДКЛЮЧЕНИЕ И КОМНАТЫ
# ==========================================

@socketio.on("connect")
def connected():
    print("Игрок подключился:", request.sid)


@socketio.on("create_room")
def create_room_event(data):
    data = data or {}
    name = (data.get("name") or "").strip()[:20]

    if not name:
        send_error("Введи имя оператора.")
        return

    code = create_code()
    rooms[code] = make_room(code, request.sid, name)
    player = get_player(rooms[code])

    join_room(code)

    socketio.emit(
        "room_created",
        {
            "room": code,
            "name": name,
            "player_id": player["player_id"],
        },
        to=request.sid,
    )

    broadcast(code)
    print("Создана комната:", code)


@socketio.on("join_room")
def join_room_event(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    name = (data.get("name") or "").strip()[:20]
    room = get_room(code)

    if not name:
        send_error("Введи имя оператора.")
        return

    if not room:
        send_error("Комната не найдена.")
        return

    if room["phase"] != "waiting":
        send_error("Матч уже начался.")
        return

    if room_player_count(room) >= MAX_PLAYERS:
        send_error("В комнате уже два игрока.")
        return

    player = create_player(name, request.sid)
    room["players"][player["player_id"]] = player

    join_room(code)

    socketio.emit(
        "joined_room",
        {
            "room": code,
            "name": name,
            "player_id": player["player_id"],
        },
        to=request.sid,
    )

    broadcast(code)
    print(name, "подключился к комнате", code)


@socketio.on("rejoin_room")
def rejoin_room_event(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    name = (data.get("name") or "").strip()[:20]
    player_id = (data.get("player_id") or "").strip()
    room = get_room(code)

    print("=== REJOIN DEBUG ===")
    print("Получен код:", repr(code))
    print("Комнаты на сервере:", list(rooms.keys()))
    print("Имя игрока:", repr(name))
    print("Player ID:", repr(player_id))
    print("Комната найдена:", room is not None)
    print("====================")

    if not room:
        send_error("Комната не найдена. Создай новую.")
        return

    player = None

    # Надёжнее всего восстановить игрока по уникальному ID.
    if player_id:
        candidate = room["players"].get(player_id)

        if candidate:
            player = candidate

    # Совместимость с текущим game.js, который пока передаёт имя.
    if player is None and name:
        candidates = [
            p for p in room["players"].values()
            if p["name"] == name
        ]

        disconnected = [
            p for p in candidates
            if p["sid"] is None
        ]

        if len(disconnected) == 1:
            player = disconnected[0]
        elif len(candidates) == 1:
            player = candidates[0]

    if player is None:
        send_error(
            "Не удалось определить игрока. "
            "Вернись в меню и создай или открой комнату заново."
        )
        return

    old_sid = player["sid"]
    player["sid"] = request.sid

    join_room(code)

    socketio.emit(
        "room_rejoined",
        {
            "room": code,
            "name": player["name"],
            "player_id": player["player_id"],
        },
        to=request.sid,
    )

    broadcast(code)

    print(
        player["name"],
        "восстановил соединение в комнате",
        code,
        "(предыдущее соединение:",
        old_sid,
        ")",
    )


# ==========================================
# ВЫБОР РОЛИ
# ==========================================

@socketio.on("choose_role")
def choose_role(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    role = (data.get("role") or "").strip().lower()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    if room["phase"] != "waiting":
        send_error("Выбирать роль можно только до начала матча.")
        return

    player = require_player(room)

    if not player:
        return

    if role not in ("virus", "antivirus"):
        send_error("Неизвестная роль.")
        return

    if room_player_count(room) < MAX_PLAYERS:
        send_error("Ожидаем второго игрока.")
        return

    if player["role"]:
        send_error("Ты уже выбрал роль.")
        return

    if any(
        p["role"] == role
        for p in room["players"].values()
    ):
        send_error("Эта роль уже занята.")
        return

    player["role"] = role

    socketio.emit(
        "role_assigned",
        {"role": role, "room": code},
        to=request.sid,
    )

    if all(p["role"] for p in room["players"].values()):
        room["phase"] = "preparation"
        room["preparation_end"] = time.time() + PREPARATION_TIME

    broadcast(code)


# ==========================================
# ЗАРАЖЕНИЕ ФАЙЛОВ
# ==========================================

@socketio.on("infect_file")
def infect_file(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("virus",),
        phases=("preparation", "defense"),
    )

    if not player:
        return

    file_id = str(data.get("file_id"))
    file_obj = next(
        (f for f in room["files"] if f["id"] == file_id),
        None,
    )

    if not file_obj or file_obj["infected"] or file_obj["quarantined"]:
        send_error("Этот файл нельзя заразить.")
        return

    cost = 3 if file_obj["size"] == "Большой" else 1

    if room["phase"] == "preparation":
        if room["virus_units"] < cost:
            send_error("Недостаточно ресурса заражения.")
            return

        room["virus_units"] -= cost

    file_obj["infected"] = True
    file_obj["scanned"] = False
    player["points"] += 1

    check_victory(room)
    broadcast(code)


# ==========================================
# СКАНИРОВАНИЕ
# ==========================================

@socketio.on("scan_system")
def scan_system(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("antivirus",),
        phases=("defense",),
    )

    if not player:
        return

    for file_obj in room["files"]:
        if file_obj["infected"] and not file_obj["quarantined"]:
            chance = min(
                0.95,
                0.55 + room["upgrades"]["detection"] * 0.1,
            )

            if random.random() < chance:
                file_obj["scanned"] = True

    broadcast(code)


# ==========================================
# ОЧИСТКА ФАЙЛОВ
# ==========================================

@socketio.on("clean_file")
def clean_file(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("antivirus",),
        phases=("defense",),
    )

    if not player:
        return

    file_id = str(data.get("file_id"))
    file_obj = next(
        (f for f in room["files"] if f["id"] == file_id),
        None,
    )

    if (
        not file_obj
        or not file_obj["infected"]
        or file_obj["quarantined"]
    ):
        send_error("Выбери заражённый файл вне карантина.")
        return

    file_obj["infected"] = False
    file_obj["quarantined"] = False
    file_obj["scanned"] = False

    player["points"] += 2

    check_victory(room)
    broadcast(code)


# ==========================================
# КАРАНТИН
# ==========================================

@socketio.on("quarantine_file")
def quarantine_file(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("antivirus",),
        phases=("defense",),
    )

    if not player:
        return

    file_id = str(data.get("file_id"))
    file_obj = next(
        (f for f in room["files"] if f["id"] == file_id),
        None,
    )

    limit = 3 + room["upgrades"]["quarantine"]

    if (
        not file_obj
        or not file_obj["infected"]
        or file_obj["quarantined"]
    ):
        send_error("Выбери заражённый файл.")
        return

    if len(room["quarantine"]) >= limit:
        send_error("Карантин заполнен.")
        return

    file_obj["quarantined"] = True
    room["quarantine"].append(file_id)

    player["points"] += 1

    check_victory(room)
    broadcast(code)


# ==========================================
# АТАКИ ВИРУСА
# ==========================================

def use_virus_ability(room, player, ability, cooldown):
    now = time.time()
    key = player["player_id"] + ":" + ability
    available_at = room["cooldowns"].get(key, 0)

    if now < available_at:
        remaining = int(available_at - now) + 1
        send_error(f"Способность перезаряжается: {remaining} сек.")
        return False

    room["cooldowns"][key] = now + cooldown
    return True


@socketio.on("popup_attack")
def popup_attack(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("virus",),
        phases=("defense",),
    )

    if not player:
        return

    if not use_virus_ability(room, player, "popup", 20):
        return

    socketio.emit("popup_effect", {"duration": 10}, to=code)
    broadcast(code)


@socketio.on("jam_attack")
def jam_attack(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("virus",),
        phases=("defense",),
    )

    if not player:
        return

    if not use_virus_ability(room, player, "jam", 25):
        return

    socketio.emit("jam_effect", {"duration": 8}, to=code)
    broadcast(code)


@socketio.on("quarantine_attack")
def quarantine_attack(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("virus",),
        phases=("defense",),
    )

    if not player:
        return

    if not room["quarantine"]:
        send_error("В карантине нет файлов.")
        return

    if not use_virus_ability(room, player, "quarantine", 15):
        return

    file_id = room["quarantine"].pop()
    file_obj = next(
        (f for f in room["files"] if f["id"] == file_id),
        None,
    )

    if file_obj:
        file_obj["quarantined"] = False
        file_obj["infected"] = True
        file_obj["scanned"] = False

    check_victory(room)
    broadcast(code)


# ==========================================
# УЛУЧШЕНИЯ АНТИВИРУСА
# ==========================================

@socketio.on("upgrade")
def upgrade(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("antivirus",),
        phases=("defense",),
    )

    if not player:
        return

    upgrade_name = data.get("upgrade")

    costs = {
        "scan_speed": 3,
        "clean_speed": 3,
        "detection": 4,
        "quarantine": 5,
    }

    if upgrade_name not in costs:
        send_error("Неизвестное улучшение.")
        return

    if player["points"] < costs[upgrade_name]:
        send_error("Недостаточно очков.")
        return

    player["points"] -= costs[upgrade_name]
    room["upgrades"][upgrade_name] += 1

    broadcast(code)


# ==========================================
# ДИСПЕТЧЕР ЗАДАЧ
# ==========================================

@socketio.on("kill_process")
def kill_process(data):
    data = data or {}
    code = (data.get("room") or "").strip().upper()
    room = get_room(code)

    if not room:
        send_error("Комната не найдена.")
        return

    player = require_player(
        room,
        roles=("antivirus",),
        phases=("defense",),
    )

    if not player:
        return

    process_id = data.get("process_id")
    process = next(
        (p for p in room["processes"] if p["id"] == process_id),
        None,
    )

    if not process:
        send_error("Процесс не найден.")
        return

    room["processes"].remove(process)
    player["points"] += 1

    broadcast(code)


# ==========================================
# ЗАВЕРШЕНИЕ МАТЧА
# ==========================================

def check_victory(room):
    if room["winner"]:
        return

    infected = sum(
        1 for f in room["files"]
        if f["infected"] and not f["quarantined"]
    )

    if infected >= len(room["files"]):
        room["winner"] = "virus"
        room["phase"] = "finished"
        room["result_message"] = "Вирус захватил систему."
        return

    quarantined = any(
        f["quarantined"]
        for f in room["files"]
    )

    any_infected = any(
        f["infected"]
        for f in room["files"]
    )

    # Антивирус выигрывает, когда не осталось ни заражённых,
    # ни помещённых в карантин файлов.
    if (
        room["phase"] == "defense"
        and not any_infected
        and not quarantined
    ):
        room["winner"] = "antivirus"
        room["phase"] = "finished"
        room["result_message"] = "Антивирус очистил систему."


# ==========================================
# ТАЙМЕР ПОДГОТОВКИ
# ==========================================

def phase_timer():
    while True:
        time.sleep(1)

        for code, room in list(rooms.items()):
            if (
                room["phase"] == "preparation"
                and room["preparation_end"] is not None
                and time.time() >= room["preparation_end"]
            ):
                room["phase"] = "defense"
                room["preparation_end"] = None

                check_victory(room)
                broadcast(code)


# ==========================================
# ОТКЛЮЧЕНИЕ ИГРОКА
# ==========================================

@socketio.on("disconnect")
def disconnected():
    sid = request.sid

    for code, room in list(rooms.items()):
        for player in room["players"].values():
            if player["sid"] == sid:
                player["sid"] = None

                print(
                    player["name"],
                    "отключился от",
                    code,
                    "(место сохранено)",
                )

                broadcast(code)


# ==========================================
# ЗАПУСК СЕРВЕРА
# ==========================================

if __name__ == "__main__":
    timer_thread = threading.Thread(
        target=phase_timer,
        daemon=True,
    )
    timer_thread.start()

    print("404: CURE NOT FOUND запущен.")
    print("Локальный адрес: http://127.0.0.1:5000")

    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=True,
        use_reloader=False,
    )
