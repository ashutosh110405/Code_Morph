# CodeMorph

> **Convert • Debug • Create**

CodeMorph is an all-in-one developer workspace combining **multi-language code conversion, a Virtual IDE, prompt-to-code generation, analytics, activity history, user profiles, and an Admin Console** in a unified Light & Dark theme interface.

---

## What the Website Offers (Working Features)

### 1. Code Conversion Studio (`frontend/index.html`, `frontend/script.js`)
- **5 Supported Languages**: C, C++, Python, Java, and JavaScript with automatic filename updates (`source.py`, `Main.java`, `output.js`, etc.).
- **Dual-Pane Editor**: Synchronized line-number gutters, live line & character counters, and 4-space `Tab` indentation.
- **Client-Side Conversion Engine**: Converts code with `Convert Code` or `Ctrl+Enter` / `Cmd+Enter`, including a `Preserve Comments` toggle and full sample-to-sample translation.
- **Productivity Tools**: `Swap Languages` (swaps both languages and editor contents), `Load Sample` (Fibonacci & even-number filter in all 5 languages), `Paste`, `Copy`, `Download` (with language extension), `Clear`, and a live session conversion counter badge.

### 2. Virtual IDE (`frontend/ide.html`, `frontend/ide.js`)
- **Split Editor & Console**: Write or paste code in C, C++, Python, Java, or JavaScript alongside an interactive `console.log` output pane.
- **Editor Controls**: Line-number gutter, `Tab` indentation, live stats, `Copy`, `Download`, `Clear` editor, and `Clear` console.
- **Sandbox Execution (UI Simulation)**: Clicking `Run` prints the language-specific compile/run command (`python3`, `node`, `gcc`, `g++`, `javac`) and execution status in the console (ready for Flask backend live execution).

### 3. Prompt to Code (`frontend/prompt.html`)
- **AI-Style Prompt Composer**: Clean prompt input with target language selector (C, C++, Python, Java, JavaScript) and `Generate` action (UI ready for AI backend integration).

### 4. Analytics Dashboard (`frontend/dashboard.html`)
- **KPI Overview**: Cards for Conversions, IDE Runs, AI Prompts, and Saved Files.
- **Visualizations**: Grouped 7-day Weekly Activity bar chart, SVG Execution & Engine Health donut chart with progress bars, Language Distribution breakdown, and Recent Activity feed.

### 5. Activity History (`frontend/history.html`)
- **Category Filtering & Search**: Filter entries by `All`, `Conversions`, `Virtual IDE`, `Prompt to Code`, or `Files`, and search in real time by language, file, or prompt.
- **Entry Actions**: Copy code snippets to clipboard, delete individual entries, or clear all history.

### 6. Profile & Workspace Settings (`frontend/profile.html`)
- **Editable Identity**: Update Full Name, Email Address, and Role/Bio with live validation, plus one-click email copy and `Sign Out`.
- **Persistent Preferences**: Switch between **Light** and **Dark** themes and choose **Editor Font Size** (`12.5px`, `13.5px`, `15px`)—saved in `localStorage` and applied across every page.
- **Activity Insights**: Weekly activity chart and 5-language usage breakdown.

### 7. Authentication & Legal (`frontend/auth.html`, `frontend/auth.js`, `frontend/legal.html`)
- **Sign In & Create Account**: Tabbed auth flows with `localStorage` session persistence, password visibility toggle, real-time password strength meter (`Weak`, `Moderate`, `Strong`), confirm-password match indicator, and field validation.
- **OAuth & Recovery Hooks**: GitHub/Google OAuth buttons and Forgot Password link ready for backend integration.
- **Legal Page**: Dedicated Terms of Service & Privacy Policy (`frontend/legal.html`).

### 8. Admin Console (`frontend/admin.html`, `frontend/admin.js`)
- **Live KPI Cards**: Total Users (Admin/User split), Conversions, IDE Pass Rate, and Active Tables.
- **Multi-Table Database Manager**: Switch across `USERS`, `CONVERSION`, `IDE_EXECUTION`, `PROMPT_GENERATION`, `USER_FILES`, and `FEEDBACK` (persisted in `localStorage`).
- **Search, Filter, Sort & Bulk Actions**: Search any table, filter by column values, sort ascending/descending via headers or dropdown, toggle user roles (`Make Admin` / `Demote`), and bulk delete or bulk update roles.
- **CRUD & Schema Management**: Add or edit records with validation, alter tables (add/drop columns), create or drop custom tables, export filtered rows to **CSV**, and reset demo data.

### 9. Shared UI System (`frontend/ui.js`, `frontend/style.css`)
- **Custom Right-Click Context Menu**: Context-aware actions for Source Input, Read-Only Output, Text Inputs, Protected Brand Logo, and general workspace areas.
- **Toast Notifications & Polish**: Typed toast alerts (`success`, `info`, `warning`, `error`), brand logo copy/drag protection, and smooth page transitions.

---

## Project Structure

```text
Code_Morph/
├── DOCUMENTS/                  # Project synopsis and documentation
│   └── CODE MORPH SYNOPSIS.pdf
├── frontend/                   # Front-end pages, styles, and client scripts
│   ├── index.html              # Code Conversion Studio
│   ├── ide.html                # Virtual IDE
│   ├── prompt.html             # Prompt to Code UI
│   ├── dashboard.html          # Analytics Dashboard
│   ├── history.html            # Activity History
│   ├── profile.html            # Profile & Workspace Settings
│   ├── auth.html               # Sign In / Create Account
│   ├── admin.html              # Admin Console & Schema Manager
│   ├── legal.html              # Terms of Service & Privacy Policy
│   ├── style.css               # Shared Light & Dark theme design system
│   ├── script.js               # Converter logic, line numbers, file actions
│   ├── ide.js                  # Virtual IDE logic & console simulation
│   ├── auth.js                 # Auth tabs, validation & localStorage session
│   ├── admin.js                # Admin CRUD, schema manager & CSV export
│   ├── ui.js                   # Theme persistence, toasts, validators, context menu
│   ├── logo.svg                # Brand vector logo
│   ├── logo.png                # Brand raster logo
│   └── README.md               # Front-end documentation
└── README.md
```

---

## Running Locally

1. Open `frontend/index.html` directly in any modern browser, or
2. Right-click `frontend/index.html` in VS Code and select **Open with Live Server**.
