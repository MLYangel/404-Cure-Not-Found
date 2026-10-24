from flask import render_template, request, session, jsonify, redirect, url_for
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3

from src.application.auth_service import valid_username, valid_password
from src.infrastructure.database import get_db

def register_routes(app):
    @app.route("/")
    def index():
        return redirect(url_for("auth"))

    @app.route("/auth")
    def auth():
        if session.get("user_id"):
            return redirect(url_for("menu"))
        return render_template("auth.html")

    @app.route("/menu")
    def menu():
        if not session.get("user_id"):
            return redirect(url_for("auth"))
        return "<h1>DENIAL OS MENU</h1><p>Welcome, Operator.</p>"

    def api_error(message, status=400):
        return jsonify({"success": False, "message": message}), status

    @app.route("/api/register", methods=["POST"])
    def api_register():
        data = request.get_json(silent=True) or {}
        username = (data.get("username") or "").strip()
        password = data.get("password") or ""
        password_confirm = data.get("password_confirm") or ""

        if not valid_username(username):
            return api_error("Invalid username format.")
        if not valid_password(password):
            return api_error("Invalid password format.")
        if password != password_confirm:
            return api_error("Passwords do not match.")

        username_key = username.casefold()
        password_hash = generate_password_hash(password)

        try:
            with get_db() as db:
                cursor = db.execute(
                    "INSERT INTO users (username, username_key, password_hash) VALUES (?, ?, ?)",
                    (username, username_key, password_hash),
                )
                user_id = cursor.lastrowid
        except sqlite3.IntegrityError:
            return api_error("Этот логин уже занят.", 409)

        session.clear()
        session["user_id"] = user_id
        session["username"] = username

        return jsonify({
            "success": True,
            "message": "Account created.",
            "redirect": url_for("menu")
        })

    @app.route("/api/login", methods=["POST"])
    def api_login():
        data = request.get_json(silent=True) or {}
        username = (data.get("username") or "").strip()
        password = data.get("password") or ""

        if not username or not password:
            return api_error("Username and password are required.")

        with get_db() as db:
            user = db.execute(
                "SELECT id, username, password_hash FROM users WHERE username_key = ?",
                (username.casefold(),),
            ).fetchone()

        if user is None or not check_password_hash(user["password_hash"], password):
            return api_error("Неверный логин или пароль.", 401)

        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]

        return jsonify({
            "success": True,
            "message": "Access granted.",
            "redirect": url_for("menu")
        })
