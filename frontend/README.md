# CodeMorph — Frontend

Front-end UI for **CodeMorph**, featuring a shared **White & Crimson** Light theme and **Dark Mode** (`[data-theme="dark"]`) across all pages.

---

## Pages

- **`index.html`** — Code Converter Studio with dual-pane editors, line numbers, language swap, sample loader, paste, copy, and download.
- **`ide.html`** — Virtual IDE with split editor and console output panes.
- **`prompt.html`** — AI-style Prompt to Code composer UI.
- **`dashboard.html`** — Analytics Dashboard with KPI cards, grouped 7-day bar chart, SVG donut chart, language distribution bars, and recent activity.
- **`history.html`** — Searchable and filterable History log (`All`, `Conversions`, `Virtual IDE`, `Prompt to Code`, `Files`).
- **`profile.html`** — Centered Profile & Settings page with Light/Dark theme toggle, font size preference, and editable user details.
- **`auth.html`** — Standalone Sign In / Create Account page with password toggle and strength meter.

---

## Assets & Scripts

- **`style.css`** — Shared responsive stylesheet supporting Light & Dark themes, custom crimson scrollbars, and all page layouts.
- **`ui.js`** — Instant theme initialization, toast notifications, logo protection, and custom context menu.
- **`script.js`** — Converter interactions, sample code, stats, clipboard copy, and file download.
- **`ide.js`** — Virtual IDE execution simulation, console clearing, and editor stats.
- **`auth.js`** — Auth tab switching, password strength validation, and `localStorage` session persistence.
- **`logo.svg`** — Vector CodeMorph logo mark.

---

## How to Run

- Open `frontend/index.html` in a browser, or launch it with **VS Code Live Server**.
