# CodeMorph — Frontend

Front-end UI and dynamic client scripts for **CodeMorph**, featuring a shared **White & Crimson** Light theme and **Dark Mode** (`[data-theme="dark"]`) wired to the Flask + MySQL backend via same-origin `/api/*` calls (with clean offline fallback).

---

## Pages & Features

- **`index.html`** — Code Conversion Studio with dual-pane editors, synchronized line numbers, non-identical target selector, ordered error detection & auto-fix panel, `Preserve Comments`, `Swap Languages`, sample loader, copy/paste, download, and confirmation on clear.
- **`ide.html`** — Virtual IDE with split editor and terminal output, `Program Input (stdin)` bar + interactive `stdin >` prompt mode, `Load Sample`, `Convert Code` transfer, file download/copy/clear, and cloud execution (`/api/ide/run` + native V8 JS).
- **`prompt.html`** — Prompt-to-Code composer with 3 prompt starter cards, typing/dot animation, Gemini AI generation (`/api/prompt`), snippet copy, and `Open in IDE` transfer.
- **`dashboard.html`** — Analytics Dashboard displaying live KPIs (`/api/dashboard`), grouped 7-day bar chart, SVG donut pass-rate chart, language distribution, and recent activity.
- **`history.html`** — Searchable, category-filtered History log synced with `/api/history` (`All`, `Conversions`, `Virtual IDE`, `Prompt to Code`, `Files`) with copy, delete, and clear-all confirmations.
- **`profile.html`** — Profile & Settings (`PUT /api/profile`) with validated Name/Bio, read-only Email, Light/Dark toggle, editor font-size preference (`12.5px`, `13.5px`, `15px`), email copy, and logout confirmation.
- **`auth.html`** — Sign In / Create Account connected to `/api/auth/login` & `/api/auth/signup`, password strength meter, match indicator, and field validation.
- **`admin.html`** — Admin Console synced with `/api/admin/tables` (`USERS`, `CONVERSION`, `IDE_EXECUTION`, `PROMPT_GENERATION`, `USER_FILES`, `FEEDBACK`), sorting, filtering, role toggling, CRUD modals, schema tools, and CSV export.
- **`legal.html`** — Terms of Service & Privacy Policy page.

---

## Shared Scripts

- **`ui.js`** — `CodeMorphUI` (theme persistence, confirmation modals, toast alerts, form validators, `copyToClipboard`, `pasteIntoInput`, logo protection, smooth page transitions, custom context menu) and `CodeMorphAPI` (same-origin `fetch` + Bearer token helper).
- **`script.js`**, **`ide.js`**, **`auth.js`**, **`admin.js`** — Page-specific controllers wired to `/api/*` endpoints.
- **`style.css`** — Shared responsive design system supporting Light & Dark themes.

---

## How to Run

- **Full App (Recommended):** Run `python backend/app.py` from the project root and open **`http://127.0.0.1:5000`**.
- **UI Preview Only:** Open `frontend/index.html` directly (offline fallback activates automatically when Flask isn't serving `/api/*`).
