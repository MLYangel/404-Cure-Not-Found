import time
from flask import Blueprint, g, jsonify, redirect, render_template, request, session, url_for

from src.application.auth_service import AuthService
from src.application.room_service import RoomService
from src.domain.exceptions import DomainError


def create_error(message: str, status_code: int = 400):
    return jsonify({"success": False, "message": message}), status_code


def create_web_blueprint(auth_service: AuthService, room_service: RoomService) -> Blueprint:
    """Входной HTTP-адаптер (Flask Blueprint) для гексагональной архитектуры."""
    web_blueprint = Blueprint("web", __name__)

    started_at = time.time()
    metrics = {
        "requests_total": 0,
        "errors_4xx": 0,
        "errors_5xx": 0,
        "total_latency_ms": 0.0,
    }

    @web_blueprint.before_app_request
    def _start_timer():
        g.req_start_ts = time.perf_counter()

    @web_blueprint.after_app_request
    def _record_metrics(response):
        start_ts = getattr(g, "req_start_ts", None)
        if start_ts is not None:
            elapsed_ms = (time.perf_counter() - start_ts) * 1000.0
            metrics["total_latency_ms"] += elapsed_ms
        metrics["requests_total"] += 1
        if 400 <= response.status_code < 500:
            metrics["errors_4xx"] += 1
        elif response.status_code >= 500:
            metrics["errors_5xx"] += 1
        return response

    @web_blueprint.errorhandler(DomainError)
    def handle_domain_error(err: DomainError):
        return create_error(err.message, err.status_code)

    # --- Мониторинг и метрики (Раздел 6: Health Check & Metrics) ---

    @web_blueprint.route("/health", methods=["GET"])
    def health_check():
        req_count = metrics["requests_total"]
        avg_latency = round(metrics["total_latency_ms"] / req_count, 2) if req_count else 0.0
        return jsonify(
            {
                "status": "ok",
                "service": "404-cure-not-found",
                "uptime_sec": round(time.time() - started_at, 2),
                "metrics": {
                    "requests_total": req_count,
                    "errors_4xx": metrics["errors_4xx"],
                    "errors_5xx": metrics["errors_5xx"],
                    "avg_latency_ms": avg_latency,
                },
            }
        )

    # --- HTML-страницы ---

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
        return render_template("menu.html", username=session.get("username", "Operator"))

    @web_blueprint.route("/modes")
    def modes_page():
        if "user_id" not in session:
            return redirect(url_for("web.auth_page"))
        return render_template("modes.html")

    @web_blueprint.route("/room")
    def room_page():
        if "user_id" not in session:
            return redirect(url_for("web.auth_page"))
        return render_template("room.html", username=session.get("username", "Operator"))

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

    # --- REST API: Аутентификация ---

    @web_blueprint.route("/api/register", methods=["POST"])
    def api_register():
        data = request.get_json(silent=True) or {}
        user = auth_service.register(
            raw_username=data.get("username", ""),
            password=data.get("password", ""),
            password_confirm=data.get("password_confirm", ""),
        )
        session.clear()
        session["user_id"] = user.id
        session["username"] = user.username
        return jsonify({"success": True, "redirect": url_for("web.menu_page")})

    @web_blueprint.route("/api/login", methods=["POST"])
    def api_login():
        data = request.get_json(silent=True) or {}
        user = auth_service.login(
            raw_username=data.get("username", ""),
            password=data.get("password", ""),
        )
        session.clear()
        session["user_id"] = user.id
        session["username"] = user.username
        return jsonify({"success": True, "redirect": url_for("web.menu_page")})

    # --- REST API: Игровые комнаты и состояние матча ---

    @web_blueprint.route("/api/rooms/create", methods=["POST"])
    def api_create_room():
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        room = room_service.create_room(
            user_id=session["user_id"],
            username=session.get("username", "Operator"),
        )
        return jsonify({"success": True, "room": room.to_dict()})

    @web_blueprint.route("/api/rooms/join", methods=["POST"])
    def api_join_room():
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        data = request.get_json(silent=True) or {}
        room = room_service.join_room(
            raw_code=data.get("code", ""),
            user_id=session["user_id"],
            username=session.get("username", "Operator"),
        )
        return jsonify({"success": True, "room": room.to_dict()})

    @web_blueprint.route("/api/rooms/<code>", methods=["GET"])
    def api_get_room(code):
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        room = room_service.get_room(code)
        return jsonify(
            {
                "success": True,
                "current_user_id": session["user_id"],
                "room": room.to_dict(),
            }
        )

    @web_blueprint.route("/api/rooms/<code>/role", methods=["POST"])
    def api_choose_role(code):
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        data = request.get_json(silent=True) or {}
        room = room_service.choose_role(
            raw_code=code,
            user_id=session["user_id"],
            raw_role=data.get("role", ""),
        )
        return jsonify({"success": True, "room": room.to_dict()})

    @web_blueprint.route("/api/rooms/<code>/leave", methods=["POST"])
    def api_leave_room(code):
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        room_service.leave_room(raw_code=code, user_id=session["user_id"])
        return jsonify({"success": True})

    @web_blueprint.route("/api/rooms/<code>/state", methods=["GET"])
    def api_room_game_state(code):
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        server_time, prep_seconds_left, game_state = room_service.get_game_state(code)
        return jsonify(
            {
                "success": True,
                "server_time": server_time,
                "prep_seconds_left": prep_seconds_left,
                "game": game_state,
            }
        )

    @web_blueprint.route("/api/rooms/<code>/action", methods=["POST"])
    def api_room_game_action(code):
        if "user_id" not in session:
            return create_error("Unauthorized.", 401)
        data = request.get_json(silent=True) or {}
        room_service.apply_action(
            raw_code=code,
            username=session.get("username", "Operator"),
            action_type=data.get("type", ""),
            action_payload=data.get("payload") or {},
        )
        return jsonify({"success": True})

    return web_blueprint
