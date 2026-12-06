from flask import Blueprint, render_template, session, redirect, url_for, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import random
import re
import sqlite3
import string
from src.infrastructure.database import get_db_connection

# Создаем единый Blueprint для всех веб-запросов
web_blueprint = Blueprint("web", __name__)

# Временное хранилище активных комнат в памяти
rooms = {}
MAX_PLAYERS = 2


def generate_room_code():
    while True:
        code = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
        if code not in rooms:
            return code


def serialize_room(room):
    return {
        "code": room["code"],
        "host_id": room["host_id"],
        "phase": room["phase"],
        "max_players": MAX_PLAYERS,
        "players": [
            {
                "user_id": p["user_id"],
                "username": p["username"],
                "is_host": p["user_id"] == room["host_id"],
                "role": p["role"],
            }
            for p in room["players"]
        ],
    }


# --- МАРШРУТЫ СТРАНИЦ ---

@web_blueprint.route("/")
def index_page():
    return render_template("start.html")


@web_blueprint.route("/auth")
def auth_page():
    if "user_id" in session:
        return redirect(url_for("web.menu_page"))
    return render_template("auth.html")


@web_blueprint.route("/menu")
def menu_page():
    if "user_id" not in session:
        return redirect(url_for("web.auth_page"))
    current_username = session.get("username", "Operator")
    return render_template("menu.html", username=current_username)


@web_blueprint.route("/modes")
def modes_page():
    if "user_id" not in session:
        return redirect(url_for("web.auth_page"))
    return render_template("modes.html")


@web_blueprint.route("/room")
def room_page():
    if "user_id" not in session:
        return redirect(url_for("web.auth_page"))
    current_username = session.get("username", "Operator")
    return render_template("room.html", username=current_username)


@web_blueprint.route("/role-select")
def role_select_page():
    if "user_id" not in session:
        return redirect(url_for("web.auth_page"))
    return render_template("role_select.html")


@web_blueprint.route("/game")
def game_page():
    if "user_id" not in session:
        return redirect(url_for("web.auth_page"))
    return render_template("game.html")


# --- API КОМНАТ (ДУО-ЛОББИ И ВЫБОР РОЛИ) ---

def create_error(message, status_code=400):
    return jsonify({"success": False, "message": message}), status_code


@web_blueprint.route("/api/rooms/create", methods=["POST"])
def api_create_room():
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    user_id = session["user_id"]
    username = session.get("username", "Operator")

    for existing_code in list(rooms.keys()):
        existing_room = rooms[existing_code]
        existing_room["players"] = [p for p in existing_room["players"] if p["user_id"] != user_id]
        if not existing_room["players"]:
            del rooms[existing_code]

    code = generate_room_code()
    rooms[code] = {
        "code": code,
        "host_id": user_id,
        "phase": "waiting",
        "players": [
            {"user_id": user_id, "username": username, "role": None}
        ],
    }

    return jsonify({"success": True, "room": serialize_room(rooms[code])})


@web_blueprint.route("/api/rooms/join", methods=["POST"])
def api_join_room():
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    data = request.get_json(silent=True) or {}
    code = (data.get("code") or "").strip().upper()

    if not code:
        return create_error("ROOM_CODE_REQUIRED", 400)

    room = rooms.get(code)
    if not room:
        return create_error("ROOM_NOT_FOUND", 404)

    user_id = session["user_id"]
    username = session.get("username", "Operator")

    if any(p["user_id"] == user_id for p in room["players"]):
        return jsonify({"success": True, "room": serialize_room(room)})

    if len(room["players"]) >= MAX_PLAYERS:
        return create_error("ROOM_FULL", 409)

    room["players"].append({"user_id": user_id, "username": username, "role": None})
    return jsonify({"success": True, "room": serialize_room(room)})


@web_blueprint.route("/api/rooms/<code>", methods=["GET"])
def api_get_room(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    room = rooms.get((code or "").strip().upper())
    if not room:
        return create_error("ROOM_NOT_FOUND", 404)

    return jsonify({
        "success": True,
        "current_user_id": session["user_id"],
        "room": serialize_room(room),
    })


@web_blueprint.route("/api/rooms/<code>/role", methods=["POST"])
def api_choose_role(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    room = rooms.get((code or "").strip().upper())
    if not room:
        return create_error("ROOM_NOT_FOUND", 404)

    data = request.get_json(silent=True) or {}
    role = (data.get("role") or "").strip().lower()
    if role not in ("antivirus", "virus"):
        return create_error("INVALID_ROLE", 400)

    user_id = session["user_id"]
    player = next((p for p in room["players"] if p["user_id"] == user_id), None)
    if not player:
        return create_error("NOT_IN_ROOM", 403)

    # Проверяем, не занял ли уже второй игрок эту сторону
    taken_by_other = any(
        p["user_id"] != user_id and p["role"] == role
        for p in room["players"]
    )
    if taken_by_other:
        return create_error("ROLE_TAKEN", 409)

    player["role"] = role

    # Если оба игрока выбрали противоположные стороны — начинаем фазу подготовки
    if len(room["players"]) == MAX_PLAYERS and all(p["role"] for p in room["players"]):
        room["phase"] = "preparation"

    return jsonify({"success": True, "room": serialize_room(room)})


@web_blueprint.route("/api/rooms/<code>/leave", methods=["POST"])
def api_leave_room(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    code_clean = (code or "").strip().upper()
    room = rooms.get(code_clean)
    if not room:
        return jsonify({"success": True})

    user_id = session["user_id"]
    room["players"] = [p for p in room["players"] if p["user_id"] != user_id]

    if not room["players"]:
        del rooms[code_clean]
    elif room["host_id"] == user_id:
        room["host_id"] = room["players"][0]["user_id"]

    return jsonify({"success": True})


# --- API АВТОРИЗАЦИИ ---

@web_blueprint.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    password_confirm = data.get("password_confirm") or ""

    if len(username) < 3 or len(username) > 20 or not re.fullmatch(r"[\w.-]{3,20}", username, flags=re.UNICODE):
        return create_error("Username must contain between 3 and 20 characters.")

    if len(password) < 8 or len(password) > 128:
        return create_error("Password must contain between 8 and 128 characters.")

    if password != password_confirm:
        return create_error("Passwords do not match.")

    username_key = username.casefold()
    password_hash = generate_password_hash(password)
    connection = get_db_connection()

    try:
        cursor = connection.execute(
            "INSERT INTO users (username, username_key, password_hash) VALUES (?, ?, ?)",
            (username, username_key, password_hash)
        )
        connection.commit()
        new_user_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        connection.close()
        return create_error("This username is already taken.")

    connection.close()
    session.clear()
    session["user_id"] = new_user_id
    session["username"] = username

    return jsonify({"success": True, "redirect": url_for("web.menu_page")})


@web_blueprint.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return create_error("Username and password are required.")

    connection = get_db_connection()
    user = connection.execute(
        "SELECT id, username, password_hash FROM users WHERE username_key = ?",
        (username.casefold(),)
    ).fetchone()
    connection.close()

    if user is None or not check_password_hash(user["password_hash"], password):
        return create_error("Invalid username or password.", 401)

    session.clear()
    session["user_id"] = user["id"]
    session["username"] = user["username"]

    return jsonify({"success": True, "redirect": url_for("web.menu_page")})
