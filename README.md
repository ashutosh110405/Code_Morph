# CodeMorph

> **Convert • Debug • Create**

CodeMorph is an intelligent developer workspace that brings **code conversion, virtual IDE execution, prompt-based code generation, analytics, and activity history** into one unified interface.

---

## Core Modules

| Module                       | Page                        | Description                                                                                     |
| :--------------------------- | :-------------------------- | :---------------------------------------------------------------------------------------------- |
| **Code Converter**     | `frontend/index.html`     | Side-by-side code translation across Python, C, C++, Java, and JavaScript.                      |
| **Virtual IDE**        | `frontend/ide.html`       | Split code editor and console output pane for writing, running, and inspecting code.            |
| **Prompt to Code**     | `frontend/prompt.html`    | Clean AI-style prompt composer UI for generating code from natural language.                    |
| **Dashboard**          | `frontend/dashboard.html` | Visual analytics with KPI cards, grouped weekly bar chart, donut chart, and language breakdown. |
| **History**            | `frontend/history.html`   | Filterable and searchable activity log across conversions, IDE runs/errors, prompts, and files. |
| **Profile & Settings** | `frontend/profile.html`   | User identity, activity insights, Light/Dark theme switcher, and editor preferences.            |
| **Authentication**     | `frontend/auth.html`      | Sign In and Create Account flows with password visibility toggle and strength meter.            |

---

## Project Structure

```text
Code_Morph/
├── DOCUMENTS/                  # Project synopsis and documentation
│   └── CODE MORPH SYNOPSIS.pdf
├── frontend/                   # Front-end pages, styles, and client scripts
│   ├── index.html              # Code Converter Studio
│   ├── ide.html                # Virtual IDE
│   ├── prompt.html             # Prompt to Code UI
│   ├── dashboard.html          # Analytics Dashboard
│   ├── history.html            # Activity History
│   ├── profile.html            # Profile & Workspace Settings
│   ├── auth.html               # Sign In / Create Account
│   ├── style.css               # Shared Light & Dark theme design system
│   ├── script.js               # Converter logic, line numbers, file actions
│   ├── ide.js                  # Virtual IDE logic & console output
│   ├── auth.js                 # Auth tabs, validation & localStorage session
│   ├── ui.js                   # Theme persistence, toasts, context menu
│   ├── logo.svg                # Brand vector logo
│   └── README.md               # Front-end documentation
├── backend/                    # Planned backend API & database (pending)
└── README.md
```

-

---

## Running Locally

1. Open `frontend/index.html` directly in any modern browser, or
2. Right-click `frontend/index.html` in VS Code and select **Open with Live Server**.
