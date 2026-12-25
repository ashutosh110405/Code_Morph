from flask import Blueprint, request, jsonify
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config
from db import query_one, execute_write
from utils.validators import (
    validate_email,
    validate_name,
    validate_bio,
    validate_password,
    compute_initials,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api")
_serializer = URLSafeTimedSerializer(Config.SECRET_KEY, salt="codemorph-auth")


def create_token(user_id):
    return _serializer.dumps({"user_id": user_id})


def get_current_user():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header[7:].strip()
    if not token:
        return None
    try:
        data = _serializer.loads(token, max_age=60 * 60 * 24 * 7)
        return query_one(
            "SELECT id, username, email, role, auth_provider, status, bio, theme, font_size, created_at FROM users WHERE id = ?",
            (data.get("user_id"),),
        )
    except (BadSignature, SignatureExpired):
        return None


def _public_user(u):
    return {
        "id": u["id"],
        "isLoggedIn": True,
        "name": u["username"],
        "email": u["email"],
        "role": u["role"],
        "bio": u["bio"],
        "theme": u["theme"],
        "fontSize": u["font_size"],
        "initials": compute_initials(u["username"]),
    }


@auth_bp.route("/auth/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    name, err = validate_name(data.get("name"))
    if err:
        return jsonify({"error": err, "field": "name"}), 400

    email, err = validate_email(data.get("email"))
    if err:
        return jsonify({"error": err, "field": "email"}), 400

    password, err = validate_password(data.get("password"), strong=True)
    if err:
        return jsonify({"error": err, "field": "password"}), 400

    confirm = str(data.get("confirmPassword") or "")
    if confirm != password:
        return jsonify({"error": "Passwords do not match.", "field": "confirmPassword"}), 400

    if not data.get("terms"):
        return jsonify({"error": "You must accept the Terms & Privacy Policy.", "field": "terms"}), 400

    if query_one("SELECT id FROM users WHERE email = ?", (email,)):
        return jsonify({"error": "Email already registered. Please sign in.", "field": "email"}), 409

    user_id = execute_write(
        """
        INSERT INTO users (username, email, password_hash, role, auth_provider, status, bio)
        VALUES (?, ?, ?, 'user', 'local', 'active', 'Developer • CodeMorph Studio')
        """,
        (name, email, generate_password_hash(password)),
        return_id=True,
    )
    user = query_one(
        "SELECT id, username, email, role, bio, theme, font_size FROM users WHERE id = ?",
        (user_id,),
    )
    return jsonify({"token": create_token(user_id), "user": _public_user(user)}), 201


@auth_bp.route("/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email, err = validate_email(data.get("email"))
    if err:
        return jsonify({"error": err, "field": "email"}), 400

    password, err = validate_password(data.get("password"), strong=False)
    if err:
        return jsonify({"error": err, "field": "password"}), 400

    user = query_one("SELECT * FROM users WHERE email = ?", (email,))
    if not user:
        return jsonify({"error": "Account not found. Create an account first.", "field": "email"}), 404
    if user.get("status") == "suspended":
        return jsonify({"error": "This account is suspended. Contact admin.", "field": "email"}), 403
    if not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Incorrect password.", "field": "password"}), 401

    return jsonify({"token": create_token(user["id"]), "user": _public_user(user)}), 200


@auth_bp.route("/auth/me", methods=["GET"])
def me():
    user = get_current_user()
    if not user:
        return jsonify({"authenticated": False, "user": None}), 200
    return jsonify({"authenticated": True, "user": _public_user(user)}), 200


@auth_bp.route("/profile", methods=["PUT"])
def update_profile():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Authentication required to update profile."}), 401

    data = request.get_json(silent=True) or {}
    name, err = validate_name(data.get("name"))
    if err:
        return jsonify({"error": err, "field": "name"}), 400

    bio, err = validate_bio(data.get("bio"))
    if err:
        return jsonify({"error": err, "field": "bio"}), 400

    theme = "dark" if data.get("theme") == "dark" else "light"
    font_size = str(data.get("fontSize") or "13.5px").strip()
    if font_size not in {"12.5px", "13.5px", "15px"}:
        font_size = "13.5px"

    # Email is intentionally preserved (not editable on Profile)
    execute_write(
        "UPDATE users SET username = ?, bio = ?, theme = ?, font_size = ? WHERE id = ?",
        (name, bio, theme, font_size, user["id"]),
    )
    updated = query_one(
        "SELECT id, username, email, role, bio, theme, font_size FROM users WHERE id = ?",
        (user["id"],),
    )
    return jsonify({"user": _public_user(updated)}), 200
