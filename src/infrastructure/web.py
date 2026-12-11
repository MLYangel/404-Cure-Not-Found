from flask import Blueprint, render_template, session, redirect, url_for, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import random
import re
import sqlite3
import string
import time
from src.infrastructure.database import get_db_connection

web_blueprint = Blueprint("web", __name__)

rooms = {}
MAX_PLAYERS = 2
PREPARATION_SECONDS = 120


def generate_room_code():
    allowed_characters = string.ascii_uppercase + string.digits
    while True:
        code_letters = random.choices(allowed_characters, k=5)
        room_code = "".join(code_letters)
        if room_code not in rooms:
            return room_code


def make_initial_game_state(profile_id="designer"):
    return {
        "profile_id": profile_id,
        "phase": "preparation",
        "prep_end_ts": None,
        "file_states": {},
        "deleted_folders": [],
        "extra_downloads": [],
        "bad_processes": [],
        "desktop_junk": [],
        "sabotage_events": [],
        "notes": {},
        "paint_strokes": [],
        "paint_clear_ver": 0,
        "av_signature": 0,
        "av_quarantine_open": False,
        "final_fails": {
            "virus": 0,
            "antivirus": 0,
        },
        "final": {
            "active": False,
            "initiator": "virus",
            "virus_hp": 1000,
            "virus_max_hp": 1000,
            "av_hp": 1000,
            "av_max_hp": 1000,
            "started_ts": None,
            "events": [],
        },
        "winner": None,
        "win_reason": "",
    }


def serialize_room(room):
    players_output = []
    for player_item in room["players"]:
        is_room_host = False
        if player_item["user_id"] == room["host_id"]:
            is_room_host = True
        players_output.append({
            "user_id": player_item["user_id"],
            "username": player_item["username"],
            "is_host": is_room_host,
            "role": player_item["role"],
        })

    return {
        "code": room["code"],
        "host_id": room["host_id"],
        "phase": room["phase"],
        "max_players": MAX_PLAYERS,
        "players": players_output,
    }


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


def create_error(message, status_code=400):
    response_body = {
        "success": False,
        "message": message,
    }
    return jsonify(response_body), status_code


@web_blueprint.route("/api/rooms/create", methods=["POST"])
def api_create_room():
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    user_id = session["user_id"]
    username = session.get("username", "Operator")

    existing_codes = list(rooms.keys())
    for existing_code in existing_codes:
        existing_room = rooms[existing_code]
        remaining_players = []
        for player_item in existing_room["players"]:
            if player_item["user_id"] != user_id:
                remaining_players.append(player_item)
        existing_room["players"] = remaining_players
        if len(existing_room["players"]) == 0:
            del rooms[existing_code]

    room_code = generate_room_code()
    chosen_profile = "designer"
    rooms[room_code] = {
        "code": room_code,
        "host_id": user_id,
        "phase": "waiting",
        "players": [
            {
                "user_id": user_id,
                "username": username,
                "role": None,
            }
        ],
        "game": make_initial_game_state(chosen_profile),
    }

    return jsonify({
        "success": True,
        "room": serialize_room(rooms[room_code]),
    })


@web_blueprint.route("/api/rooms/join", methods=["POST"])
def api_join_room():
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    request_data = request.get_json(silent=True)
    if request_data is None:
        request_data = {}

    raw_code = request_data.get("code")
    if raw_code is None:
        raw_code = ""
    room_code = raw_code.strip().upper()

    if room_code == "":
        return create_error("ROOM_CODE_REQUIRED", 400)

    room = rooms.get(room_code)
    if room is None:
        return create_error("ROOM_NOT_FOUND", 404)

    user_id = session["user_id"]
    username = session.get("username", "Operator")

    already_in_room = False
    for player_item in room["players"]:
        if player_item["user_id"] == user_id:
            already_in_room = True
            break

    if already_in_room:
        return jsonify({
            "success": True,
            "room": serialize_room(room),
        })

    if len(room["players"]) >= MAX_PLAYERS:
        return create_error("ROOM_FULL", 409)

    room["players"].append({
        "user_id": user_id,
        "username": username,
        "role": None,
    })
    return jsonify({
        "success": True,
        "room": serialize_room(room),
    })


@web_blueprint.route("/api/rooms/<code>", methods=["GET"])
def api_get_room(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    if code is None:
        code = ""
    room_code = code.strip().upper()
    room = rooms.get(room_code)
    if room is None:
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

    if code is None:
        code = ""
    room_code = code.strip().upper()
    room = rooms.get(room_code)
    if room is None:
        return create_error("ROOM_NOT_FOUND", 404)

    request_data = request.get_json(silent=True)
    if request_data is None:
        request_data = {}

    raw_role = request_data.get("role")
    if raw_role is None:
        raw_role = ""
    selected_role = raw_role.strip().lower()

    if selected_role != "antivirus" and selected_role != "virus":
        return create_error("INVALID_ROLE", 400)

    user_id = session["user_id"]
    current_player = None
    for player_item in room["players"]:
        if player_item["user_id"] == user_id:
            current_player = player_item
            break

    if current_player is None:
        return create_error("NOT_IN_ROOM", 403)

    role_taken_by_other = False
    for player_item in room["players"]:
        if player_item["user_id"] != user_id and player_item["role"] == selected_role:
            role_taken_by_other = True
            break

    if role_taken_by_other:
        return create_error("ROLE_TAKEN", 409)

    current_player["role"] = selected_role

    all_players_ready = True
    if len(room["players"]) != MAX_PLAYERS:
        all_players_ready = False
    else:
        for player_item in room["players"]:
            if not player_item["role"]:
                all_players_ready = False
                break

    if all_players_ready:
        room["phase"] = "preparation"
        if room["game"]["prep_end_ts"] is None:
            room["game"]["phase"] = "preparation"
            room["game"]["prep_end_ts"] = time.time() + PREPARATION_SECONDS

    return jsonify({
        "success": True,
        "room": serialize_room(room),
    })


@web_blueprint.route("/api/rooms/<code>/leave", methods=["POST"])
def api_leave_room(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    if code is None:
        code = ""
    room_code_clean = code.strip().upper()
    room = rooms.get(room_code_clean)
    if room is None:
        return jsonify({"success": True})

    user_id = session["user_id"]
    remaining_players = []
    for player_item in room["players"]:
        if player_item["user_id"] != user_id:
            remaining_players.append(player_item)
    room["players"] = remaining_players

    if len(room["players"]) == 0:
        del rooms[room_code_clean]
    elif room["host_id"] == user_id:
        room["host_id"] = room["players"][0]["user_id"]

    return jsonify({"success": True})


@web_blueprint.route("/api/rooms/<code>/state", methods=["GET"])
def api_room_game_state(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    if code is None:
        code = ""
    room_code = code.strip().upper()
    room = rooms.get(room_code)
    if room is None:
        return create_error("ROOM_NOT_FOUND", 404)

    game_state = room["game"]
    current_time = time.time()

    if game_state["phase"] == "preparation":
        if game_state["prep_end_ts"] is None:
            game_state["prep_end_ts"] = current_time + PREPARATION_SECONDS
        elif current_time >= game_state["prep_end_ts"]:
            game_state["phase"] = "active"

    prep_seconds_left = 0
    if game_state["phase"] == "preparation":
        end_timestamp = game_state["prep_end_ts"]
        if end_timestamp is None:
            end_timestamp = current_time
        seconds_remaining = int(end_timestamp - current_time)
        if seconds_remaining > 0:
            prep_seconds_left = seconds_remaining

    return jsonify({
        "success": True,
        "server_time": current_time,
        "prep_seconds_left": prep_seconds_left,
        "game": game_state,
    })


@web_blueprint.route("/api/rooms/<code>/action", methods=["POST"])
def api_room_game_action(code):
    if "user_id" not in session:
        return create_error("Unauthorized.", 401)

    if code is None:
        code = ""
    room_code = code.strip().upper()
    room = rooms.get(room_code)
    if room is None:
        return create_error("ROOM_NOT_FOUND", 404)

    game_state = room["game"]
    request_data = request.get_json(silent=True)
    if request_data is None:
        request_data = {}

    action_type = request_data.get("type")
    action_payload = request_data.get("payload")
    if action_payload is None:
        action_payload = {}

    username = session.get("username", "Operator")
    current_time = time.time()

    if action_type == "finish_prep":
        game_state["phase"] = "active"
        game_state["prep_end_ts"] = current_time

    elif action_type == "file_update":
        file_id = action_payload.get("id")
        if file_id:
            if file_id not in game_state["file_states"]:
                game_state["file_states"][file_id] = {}
            file_state = game_state["file_states"][file_id]
            allowed_keys = ("infected", "detected", "quarantined", "immuneUntil", "deleted")
            for field_name in allowed_keys:
                if field_name in action_payload:
                    file_state[field_name] = action_payload[field_name]

            for downloaded_file in game_state["extra_downloads"]:
                if downloaded_file["id"] == file_id:
                    for field_name in allowed_keys:
                        if field_name in action_payload:
                            downloaded_file[field_name] = action_payload[field_name]

    elif action_type == "delete_folder":
        folder_id = action_payload.get("folderId")
        if folder_id and folder_id not in game_state["deleted_folders"]:
            game_state["deleted_folders"].append(folder_id)

    elif action_type == "system_bsod":
        game_state["phase"] = "ended"
        game_state["winner"] = "virus"
        reason_text = action_payload.get("reason")
        if not reason_text:
            reason_text = "Антивирус удалил критический системный объект!"
        game_state["win_reason"] = reason_text

    elif action_type == "proc_add":
        new_process = action_payload.get("proc")
        if new_process:
            process_exists = False
            for process_item in game_state["bad_processes"]:
                if process_item["pid"] == new_process["pid"]:
                    process_exists = True
                    break
            if not process_exists:
                game_state["bad_processes"].append(new_process)

    elif action_type == "proc_remove":
        target_pid = action_payload.get("pid")
        updated_processes = []
        for process_item in game_state["bad_processes"]:
            if process_item["pid"] != target_pid:
                updated_processes.append(process_item)
        game_state["bad_processes"] = updated_processes

    elif action_type == "proc_hide":
        target_pid = action_payload.get("pid")
        for process_item in game_state["bad_processes"]:
            if process_item["pid"] == target_pid:
                process_item["hidden"] = True

    elif action_type == "sabotage":
        event_id = "ev_" + str(int(current_time * 1000)) + "_" + str(random.randint(100, 999))
        sabotage_event = {
            "id": event_id,
            "type": action_payload.get("sabotageType"),
            "count": action_payload.get("count", 3),
            "durSec": action_payload.get("durSec", 10),
            "message": action_payload.get("message", ""),
            "ts": current_time,
        }
        game_state["sabotage_events"].append(sabotage_event)
        if len(game_state["sabotage_events"]) > 60:
            game_state["sabotage_events"] = game_state["sabotage_events"][-60:]

    elif action_type == "junk_add":
        junk_items = action_payload.get("items")
        if junk_items is None:
            junk_items = []
        for new_junk in junk_items:
            junk_id = new_junk.get("id")
            if junk_id:
                junk_exists = False
                for existing_junk in game_state["desktop_junk"]:
                    if existing_junk["id"] == junk_id:
                        junk_exists = True
                        break
                if not junk_exists:
                    game_state["desktop_junk"].append(new_junk)

    elif action_type == "junk_remove":
        target_junk_id = action_payload.get("id")
        updated_junk = []
        for existing_junk in game_state["desktop_junk"]:
            if existing_junk["id"] != target_junk_id:
                updated_junk.append(existing_junk)
        game_state["desktop_junk"] = updated_junk

    elif action_type == "browser_download":
        downloaded_file = action_payload.get("file")
        if downloaded_file:
            file_exists = False
            for existing_file in game_state["extra_downloads"]:
                if existing_file["id"] == downloaded_file["id"]:
                    file_exists = True
                    break
            if not file_exists:
                game_state["extra_downloads"].append(downloaded_file)

        new_process = action_payload.get("proc")
        if new_process:
            process_exists = False
            for process_item in game_state["bad_processes"]:
                if process_item["pid"] == new_process["pid"]:
                    process_exists = True
                    break
            if not process_exists:
                game_state["bad_processes"].append(new_process)

        new_junk = action_payload.get("junk")
        if new_junk:
            junk_exists = False
            for existing_junk in game_state["desktop_junk"]:
                if existing_junk["id"] == new_junk["id"]:
                    junk_exists = True
                    break
            if not junk_exists:
                game_state["desktop_junk"].append(new_junk)

    elif action_type == "note_update":
        file_id = action_payload.get("fileId")
        if not file_id:
            file_id = "default_note"
        game_state["notes"][file_id] = {
            "text": action_payload.get("text", ""),
            "author": username,
            "ts": current_time,
        }

    elif action_type == "paint_stroke":
        stroke_data = action_payload.get("stroke")
        if stroke_data and stroke_data.get("points"):
            game_state["paint_strokes"].append(stroke_data)
            if len(game_state["paint_strokes"]) > 600:
                game_state["paint_strokes"] = game_state["paint_strokes"][-600:]

    elif action_type == "paint_clear":
        game_state["paint_strokes"] = []
        game_state["paint_clear_ver"] = game_state["paint_clear_ver"] + 1

    elif action_type == "av_signature_set":
        raw_value = int(action_payload.get("value", 0))
        if raw_value < 0:
            raw_value = 0
        if raw_value > 100:
            raw_value = 100
        game_state["av_signature"] = raw_value

    elif action_type == "quarantine_window":
        game_state["av_quarantine_open"] = bool(action_payload.get("open", False))

    elif action_type == "final_start":
        final_state = game_state["final"]
        if not final_state["active"]:
            final_state["active"] = True
            final_state["initiator"] = action_payload.get("initiator", "virus")
            final_state["started_ts"] = current_time
            final_state["virus_max_hp"] = int(action_payload.get("virusMaxHp", 1000))
            final_state["av_max_hp"] = int(action_payload.get("avMaxHp", 1000))
            final_state["virus_hp"] = final_state["virus_max_hp"]
            final_state["av_hp"] = final_state["av_max_hp"]
            final_state["events"] = []

    elif action_type == "final_reset":
        final_state = game_state["final"]
        final_state["active"] = False
        final_state["events"] = []
        failed_role = action_payload.get("failedInitiator")
        if failed_role == "virus" or failed_role == "antivirus":
            current_fails = game_state["final_fails"].get(failed_role, 0)
            game_state["final_fails"][failed_role] = current_fails + 1

    elif action_type == "final_cast":
        final_state = game_state["final"]
        final_event_id = "fev_" + str(int(current_time * 1000)) + "_" + str(random.randint(100, 999))
        patterns_list = action_payload.get("patterns")
        if patterns_list is None:
            patterns_list = []
        label_text = action_payload.get("label")
        if label_text is None:
            label_text = ""
        final_state["events"].append({
            "id": final_event_id,
            "from": action_payload.get("from"),
            "patterns": patterns_list,
            "blueSoul": bool(action_payload.get("blueSoul", False)),
            "label": label_text,
            "ts": current_time,
        })
        if len(final_state["events"]) > 50:
            final_state["events"] = final_state["events"][-50:]

    elif action_type == "final_hit":
        final_state = game_state["final"]
        target_role = action_payload.get("target")
        damage_amount = int(action_payload.get("dmg", 0))
        if target_role == "virus":
            new_virus_hp = final_state["virus_hp"] - damage_amount
            if new_virus_hp < 0:
                new_virus_hp = 0
            final_state["virus_hp"] = new_virus_hp
        elif target_role == "antivirus":
            new_av_hp = final_state["av_hp"] - damage_amount
            if new_av_hp < 0:
                new_av_hp = 0
            final_state["av_hp"] = new_av_hp

    elif action_type == "final_heal":
        final_state = game_state["final"]
        healed_role = action_payload.get("role")
        heal_amount = int(action_payload.get("amount", 0))
        if healed_role == "virus":
            new_virus_hp = final_state["virus_hp"] + heal_amount
            if new_virus_hp > final_state["virus_max_hp"]:
                new_virus_hp = final_state["virus_max_hp"]
            final_state["virus_hp"] = new_virus_hp
        elif healed_role == "antivirus":
            new_av_hp = final_state["av_hp"] + heal_amount
            if new_av_hp > final_state["av_max_hp"]:
                new_av_hp = final_state["av_max_hp"]
            final_state["av_hp"] = new_av_hp

    return jsonify({"success": True})


@web_blueprint.route("/api/register", methods=["POST"])
def api_register():
    request_data = request.get_json(silent=True)
    if request_data is None:
        request_data = {}

    raw_username = request_data.get("username")
    if raw_username is None:
        raw_username = ""
    username = raw_username.strip()

    password = request_data.get("password")
    if password is None:
        password = ""

    password_confirm = request_data.get("password_confirm")
    if password_confirm is None:
        password_confirm = ""

    username_pattern_ok = re.fullmatch(r"[\w.-]{3,20}", username, flags=re.UNICODE)
    if len(username) < 3 or len(username) > 20 or not username_pattern_ok:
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

    return jsonify({
        "success": True,
        "redirect": url_for("web.menu_page"),
    })


@web_blueprint.route("/api/login", methods=["POST"])
def api_login():
    request_data = request.get_json(silent=True)
    if request_data is None:
        request_data = {}

    raw_username = request_data.get("username")
    if raw_username is None:
        raw_username = ""
    username = raw_username.strip()

    password = request_data.get("password")
    if password is None:
        password = ""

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

    return jsonify({
        "success": True,
        "redirect": url_for("web.menu_page"),
    })
