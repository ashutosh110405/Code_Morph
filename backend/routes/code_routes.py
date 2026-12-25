from flask import Blueprint, request, jsonify
from db import execute_write
from routes.auth_routes import get_current_user
from services.ai_service import (
    detect_syntax_errors,
    convert_code_with_ai,
    generate_code_from_prompt,
)
from services.ide_service import execute_remote
from utils.validators import (
    validate_language,
    validate_code_text,
    validate_prompt_text,
    validate_rating,
)

code_bp = Blueprint("code", __name__, url_prefix="/api")


@code_bp.route("/convert", methods=["POST"])
def convert():
    data = request.get_json(silent=True) or {}
    from_lang, err = validate_language(data.get("sourceLanguage"), "sourceLanguage")
    if err:
        return jsonify({"error": err}), 400

    to_lang, err = validate_language(data.get("targetLanguage"), "targetLanguage")
    if err:
        return jsonify({"error": err}), 400

    if from_lang == to_lang:
        return jsonify({"error": "Source and Target languages must be different."}), 400

    code, err = validate_code_text(data.get("code"), "source code")
    if err:
        return jsonify({"error": err}), 400

    skip_check = bool(data.get("skipErrorCheck"))
    if not skip_check:
        errors, fixed_code = detect_syntax_errors(code, from_lang)
        if errors:
            return jsonify({
                "status": "errors_found",
                "errors": errors,
                "fixedCode": fixed_code,
            }), 422

    preserve_comments = bool(data.get("preserveComments", True))
    output_code, provider = convert_code_with_ai(code, from_lang, to_lang, preserve_comments)

    user = get_current_user()
    if user:
        execute_write(
            """
            INSERT INTO conversion (user_id, source_language, target_language, input_code, output_code)
            VALUES (?, ?, ?, ?, ?)
            """,
            (user["id"], from_lang, to_lang, code, output_code),
        )

    return jsonify({
        "status": "ok",
        "outputCode": output_code,
        "provider": provider,
    }), 200


@code_bp.route("/ide/run", methods=["POST"])
def ide_run():
    data = request.get_json(silent=True) or {}
    lang, err = validate_language(data.get("language"), "language")
    if err:
        return jsonify({"error": err}), 400

    code, err = validate_code_text(data.get("code"), "IDE code")
    if err:
        return jsonify({"error": err}), 400

    stdin_text = str(data.get("stdin") or "")
    result = execute_remote(code, lang, stdin_text)
    status = "success" if result["exit_code"] == 0 else "error"
    console_out = result["stdout"] or result["stderr"] or ""

    user = get_current_user()
    if user:
        execute_write(
            """
            INSERT INTO ide_execution (user_id, language, source_code, console_output, status, execution_time)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user["id"], lang, code, console_out[:2000], status, result["execution_time"]),
        )

    return jsonify({
        "status": status,
        "stdout": result["stdout"],
        "stderr": result["stderr"],
        "exitCode": result["exit_code"],
        "executionTime": result["execution_time"],
        "provider": result["provider"],
    }), 200


@code_bp.route("/prompt", methods=["POST"])
def prompt_to_code():
    data = request.get_json(silent=True) or {}
    prompt_text, err = validate_prompt_text(data.get("prompt"))
    if err:
        return jsonify({"error": err}), 400

    target_lang, err = validate_language(data.get("targetLanguage"), "targetLanguage")
    if err:
        return jsonify({"error": err}), 400

    generated_code, provider = generate_code_from_prompt(prompt_text, target_lang)

    user = get_current_user()
    if user:
        execute_write(
            """
            INSERT INTO prompt_generation (user_id, prompt_text, target_language, generated_code)
            VALUES (?, ?, ?, ?)
            """,
            (user["id"], prompt_text, target_lang, generated_code),
        )

    return jsonify({
        "status": "ok",
        "code": generated_code,
        "language": target_lang,
        "provider": provider,
    }), 200


@code_bp.route("/files", methods=["POST"])
def save_file():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Sign in required to save files."}), 401

    data = request.get_json(silent=True) or {}
    filename = str(data.get("filename") or "").strip()
    filepath = str(data.get("filepath") or "").strip()
    lang, err = validate_language(data.get("language"), "language")
    if err:
        return jsonify({"error": err}), 400
    if not filename or not filepath:
        return jsonify({"error": "Filename and filepath are compulsory."}), 400

    new_id = execute_write(
        "INSERT INTO user_files (user_id, filename, filepath, language) VALUES (?, ?, ?, ?)",
        (user["id"], filename[:255], filepath[:500], lang),
        return_id=True,
    )
    return jsonify({"id": new_id, "filename": filename}), 201


@code_bp.route("/feedback", methods=["POST"])
def submit_feedback():
    data = request.get_json(silent=True) or {}
    rating, err = validate_rating(data.get("rating"))
    if err:
        return jsonify({"error": err}), 400
    comment = str(data.get("comment") or "").strip()[:1000]
    user = get_current_user()
    uid = user["id"] if user else None

    new_id = execute_write(
        "INSERT INTO feedback (user_id, rating, comment) VALUES (?, ?, ?)",
        (uid, rating, comment),
        return_id=True,
    )
    return jsonify({"id": new_id, "message": "Feedback submitted!"}), 201
