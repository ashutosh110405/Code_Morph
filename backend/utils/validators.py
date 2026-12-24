import re
from config import Config

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
NAME_RE = re.compile(r"^[A-Za-z][A-Za-z\s.'-]{1,49}$")

def validate_email(email):
    val = str(email or "").strip()
    if not val:
        return None, "Email address is compulsory."
    if not EMAIL_RE.match(val):
        return None, "Enter a valid email address with @ and domain."
    return val.lower(), None

def validate_name(name):
    val = str(name or "").strip()
    if not val:
        return None, "Full name is compulsory."
    if not NAME_RE.match(val):
        return None, "Full name must be 2–50 letters only (no numbers)."
    return val, None

def validate_bio(bio):
    val = str(bio or "").strip()
    if not val:
        return None, "Role / Bio is compulsory."
    if len(val) < 2 or len(val) > 120:
        return None, "Role / Bio must be between 2 and 120 characters."
    return val, None

def validate_password(password, strong=False):
    val = str(password or "")
    if not val.strip():
        return None, "Password is compulsory."
    if strong:
        if len(val) < 8 or not re.search(r"[A-Za-z]", val) or not re.search(r"[0-9]", val):
            return None, "Password must be 8+ characters with letters and numbers."
    elif len(val) < 6:
        return None, "Password must be at least 6 characters."
    return val, None


def validate_language(lang, field_name="language"):
    val = str(lang or "").strip().lower()
    if val not in Config.ALLOWED_LANGUAGES:
        allowed = ", ".join(sorted(Config.ALLOWED_LANGUAGES))
        return None, f"Invalid {field_name}. Supported: {allowed}."
    return val, None

def validate_code_text(code, label="code"):
    val = str(code or "")
    if not val.strip():
        return None, f"{label.capitalize()} cannot be empty."
    if len(val) > Config.MAX_CODE_CHARS:
        return None, f"{label.capitalize()} exceeds {Config.MAX_CODE_CHARS} characters."
    return val, None


def validate_prompt_text(prompt):
    val = str(prompt or "").strip()
    if not val:
        return None, "Prompt cannot be empty."
    if len(val) > Config.MAX_PROMPT_CHARS:
        return None, f"Prompt exceeds {Config.MAX_PROMPT_CHARS} characters."
    return val, None


def validate_rating(rating):
    try:
        num = int(rating)
    except (TypeError, ValueError):
        return None, "Rating must be an integer between 1 and 5."
    if num < 1 or num > 5:
        return None, "Rating must be between 1 and 5."
    return num, None


def compute_initials(name):
    parts = [p for p in str(name or "").strip().split() if p]
    if len(parts) > 1:
        return (parts[0][0] + parts[-1][0]).upper()
    return (parts[0][:2] if parts else "U").upper()
