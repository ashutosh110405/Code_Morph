# CodeMorph

> **Convert • Debug • Create**

CodeMorph is an AI-powered developer workspace combining **multi-language code conversion with ordered error detection, a real cloud-backed Virtual IDE with `stdin` terminal support, Prompt-to-Code generation, analytics, activity history, user profiles, and an Admin Console** powered by **Python, Flask, MySQL, and the Gemini API**.

---

## Tech Stack (What Is Used for What)

| Layer | Technology | Role in CodeMorph |
| :--- | :--- | :--- |
| **Frontend UI** | HTML5, CSS3, Vanilla JavaScript | Multi-page workspace, Light/Dark themes, custom modals/toasts, line-numbered editors, interactive `stdin` terminal, client-side validation |
| **Backend Server** | Python + Flask (`gunicorn` in prod) | Serves frontend static assets on the same origin and handles REST `/api/*` endpoints |
| **Database** | MySQL (`PyMySQL`) | Stores users, conversions, IDE executions, AI prompts, saved files, and feedback (`backend/sql/schema.sql`) |
| **AI Engine** | Google Gemini API (`google-genai`, `gemini-helium`) | Powers code conversion, ordered syntax error detection + auto-fix, and prompt-to-code generation |
| **Virtual IDE Execution** | Codapi Cloud Sandbox + Browser V8 + Piston/Judge0 fallback | Compiles & executes **C, C++, Python, and Java** remotely with `stdin`, and runs **JavaScript** natively in V8 |
| **Auth & Security** | `werkzeug.security` + `itsdangerous` | Password hashing and signed Bearer auth tokens (`codemorph_token`) |

---

## How the Project Works (Request Flow)

1. **Same-Origin Serving:** Flask (`backend/app.py`) serves the `frontend/` HTML/CSS/JS files directly and exposes `/api/*` endpoints on the same host (`http://127.0.0.1:5000` locally or `https://<your-app>` when hosted).
2. **Dynamic API + Offline Fallback:** [frontend/ui.js](frontend/ui.js) exposes `CodeMorphAPI`, which attaches the Bearer token (`codemorph_token`) to `/api/*` calls when Flask is running, and cleanly falls back to offline preview mode if opened statically (`file://`).
3. **Code Conversion Flow (`/api/convert`):** Checks for identical source/target languages → sends code to `ai_service.detect_syntax_errors()` (returns `422 errors_found` with ordered fixes & `Auto-Fix & Convert` button if syntax errors exist) → translates via Gemini AI (`convert_code_with_ai`) → logs to MySQL `conversion` table for signed-in users.
4. **Virtual IDE & Terminal Flow (`/api/ide/run`):** JavaScript runs natively in the browser V8 engine (`console`, `prompt`, `readline`). Python, C, C++, and Java go to `ide_service.execute_remote()` (Codapi primary with `stdin.txt` redirection, plus Piston/Judge0 fallbacks). If code reads input (`input()`, `scanf()`, `cin`, `Scanner`) and the `stdin` box is empty, the terminal switches to `stdin >` prompt mode to collect values interactively before running.
5. **Prompt-to-Code, History, Dashboard & Admin:** Prompts call `/api/prompt` (`gemini-helium`), profile updates preserve read-only email (`PUT /api/profile`), and History/Dashboard/Admin tables sync live with MySQL.

---

## Key Features

- **Code Conversion Studio (`frontend/index.html`, `frontend/script.js`):** Convert across C, C++, Python, Java, and JavaScript; auto-excludes matching target language; ordered error detection + fix suggestions; `Swap Languages`, `Load Sample`, synchronized `Copy`/`Paste`, `Download`, `Clear` with confirmation.
- **Virtual IDE (`frontend/ide.html`, `frontend/ide.js`):** Split editor + live terminal, `Program Input (stdin)` bar + interactive `stdin >` mode, `Load Sample`, `Convert Code` transfer to converter, shell commands (`run`, `stdin <val>`, `clear`, `help`, `ls`, `whoami`).
- **Prompt to Code (`frontend/prompt.html`):** AI prompt composer with 3 prompt starters, animated loading state, real Gemini code output, `Copy`, and one-click `Open in IDE`.
- **Dashboard & History (`frontend/dashboard.html`, `frontend/history.html`):** Live MySQL KPIs, 7-day charts, SVG donut pass-rate visual, searchable/filterable activity feed with delete/clear confirmations.
- **Auth, Profile, Legal & Admin (`frontend/auth.html`, `profile.html`, `legal.html`, `admin.html`):** Sign up/login validation + password strength meter, Light/Dark theme + font size settings, Terms/Privacy page, and full multi-table Admin CRUD/role/CSV console.

---

## Project Structure

```text
Code_Morph/
├── backend/
│   ├── app.py                  # Flask entrypoint (static frontend + /api/* blueprints)
│   ├── config.py               # Environment config (.env / host env vars)
│   ├── db.py                   # MySQL (PyMySQL) connection pool, auto-DB & table init
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Template for GEMINI_API_KEY, SECRET_KEY, MySQL vars
│   ├── README.md               # Backend API & deploy docs
│   ├── sql/
│   │   └── schema.sql          # MySQL 8+ / MySQL Workbench schema & sample queries
│   ├── routes/
│   │   ├── auth_routes.py      # /api/auth/signup, /login, /me, /api/profile
│   │   ├── code_routes.py      # /api/convert, /api/ide/run, /api/prompt, /files, /feedback
│   │   └── data_routes.py      # /api/history, /api/dashboard, /api/admin/*
│   ├── services/
│   │   ├── ai_service.py       # Gemini API conversion, error detection, prompt generation
│   │   └── ide_service.py      # Remote sandbox runner (Codapi + stdin, Piston/Judge0 fallback)
│   └── utils/
│       └── validators.py       # Server-side input validation helpers
├── frontend/                   # HTML5, CSS3, and modular JS workspace pages
├── DOCUMENTS/                  # Project synopsis and documentation
├── Procfile                    # Gunicorn start command for cloud hosting
├── .gitignore                  # Ignores .env secrets, *.db, __pycache__, figma-exports/
└── README.md
```

---

## Running on Localhost (Windows / Mac / Linux)

1. Install backend dependencies:
   ```powershell
   pip install -r backend/requirements.txt
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your `GEMINI_API_KEY` and local MySQL credentials (`MYSQL_HOST=localhost`, `MYSQL_USER=root`, `MYSQL_PASSWORD=your_password`, `MYSQL_DATABASE=codemorph`).
3. *(Optional)* Open `backend/sql/schema.sql` in **MySQL Workbench** and run it — or let Flask create the `codemorph` database and tables automatically on boot.
4. Start the Flask server and open **`http://127.0.0.1:5000`**:
   ```powershell
   python backend/app.py
   ```
   *(Default seeded admin login: `ashutosh110405@gmail.com` / `demo123456`)*

---

## Hosting Live (Render / Railway)

1. Push the repository to GitHub (`.env` and design exports stay excluded via `.gitignore`).
2. Create a **Web Service** on Render:
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT` *(also read from `Procfile`)*
3. Set **Environment Variables** in the host dashboard:
   - `GEMINI_API_KEY` (from Google AI Studio)
   - `SECRET_KEY` (random secret string)
   - Cloud MySQL credentials (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_SSL=true` — or `DATABASE_URL=mysql://...`)
