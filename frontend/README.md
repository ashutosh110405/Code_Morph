# CodeMorph — Frontend

Front-end UI and client-side functionality for **CodeMorph**, featuring a shared **White & Crimson** Light theme and **Dark Mode** (`[data-theme="dark"]`) across all pages.

---

## Pages & Working Features

- **`index.html`** — Code Conversion Studio with dual-pane editors, synchronized line numbers, `Tab` indentation, `Ctrl+Enter` conversion, `Preserve Comments` toggle, language swap, sample loader (C, C++, Python, Java, JavaScript), paste, copy, and file download.
- **`ide.html`** — Virtual IDE with split editor and console output panes, language selector, file download/copy/clear, and sandbox command simulation.
- **`prompt.html`** — AI-style Prompt to Code composer UI with target language selector (UI ready for backend integration).
- **`dashboard.html`** — Analytics Dashboard with KPI cards, grouped 7-day bar chart, SVG donut chart, language distribution bars, and recent activity feed.
- **`history.html`** — Searchable and filterable History log (`All`, `Conversions`, `Virtual IDE`, `Prompt to Code`, `Files`) with snippet copy, single-item delete, and clear-all actions.
- **`profile.html`** — Centered Profile & Settings page with editable user details, Light/Dark theme toggle, editor font-size preference (`12.5px`, `13.5px`, `15px`), email copy, and sign-out.
- **`auth.html`** — Standalone Sign In / Create Account page with password visibility toggle, real-time password strength meter, password match check, validation, and `localStorage` session persistence.
- **`admin.html`** — Admin Console with live KPIs, 6 core tables (`USERS`, `CONVERSION`, `IDE_EXECUTION`, `PROMPT_GENERATION`, `USER_FILES`, `FEEDBACK`), search/filter/sort, bulk actions, record add/edit modals, schema/table manager, CSV export, and data reset.
- **`legal.html`** — Terms of Service & Privacy Policy page.

---

## Assets & Scripts

- **`style.css`** — Shared responsive stylesheet supporting Light & Dark themes, custom scrollbars, and all page layouts.
- **`ui.js`** — Instant theme initialization, editor preferences, toast notifications, form validators, logo protection, smooth navigation, and target-aware custom context menu.
- **`script.js`** — Converter interactions, client-side transpilation, sample code, stats, clipboard copy/paste, and file download.
- **`ide.js`** — Virtual IDE execution simulation, console clearing, `sessionStorage` transfer support, and editor stats.
- **`auth.js`** — Auth tab switching, password strength validation, and `localStorage` session persistence.
- **`admin.js`** — Admin database state (`localStorage`), CRUD modals, column/table schema alteration, and CSV export.
- **`logo.svg` / `logo.png`** — CodeMorph brand logos.

---

## How to Run

- Open `frontend/index.html` in a browser, or launch it with **VS Code Live Server**.
