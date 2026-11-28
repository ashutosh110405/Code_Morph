// ========================================================
// CodeMorph - Virtual IDE Script (Code Editor + Console)
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
    const ideLang = document.getElementById('ide-lang');
    const ideFilename = document.getElementById('ide-filename');
    const ideCode = document.getElementById('ide-code');
    const ideGutter = document.getElementById('ide-gutter');
    const ideStats = document.getElementById('ide-stats');
    const ideStatus = document.getElementById('ide-status');
    const ideConsole = document.getElementById('ide-console');
    const consoleMeta = document.getElementById('console-meta');

    const runCodeBtn = document.getElementById('run-code-btn');
    const ideDownloadBtn = document.getElementById('ide-download-btn');
    const ideCopyBtn = document.getElementById('ide-copy-btn');
    const ideClearBtn = document.getElementById('ide-clear-btn');
    const clearConsoleBtn = document.getElementById('clear-console-btn');

    const navDashboard = document.getElementById('nav-dashboard');
    const navHistory = document.getElementById('nav-history');

    function showToast(message, type = 'info') {
        if (window.CodeMorphUI && window.CodeMorphUI.showToast) {
            window.CodeMorphUI.showToast(message, type);
        }
    }

    if (navDashboard) {
        navDashboard.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Dashboard analytics coming soon with backend integration!', 'info');
        });
    }

    if (navHistory) {
        navHistory.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('History management will sync with MySQL backend.', 'info');
        });
    }

    // Load user info from localStorage if available
    const savedUser = JSON.parse(localStorage.getItem('codemorph_user') || 'null');
    if (savedUser) {
        const sidebarName = document.getElementById('sidebar-name');
        const sidebarEmail = document.getElementById('sidebar-email');
        const sidebarAvatar = document.getElementById('sidebar-avatar');
        if (sidebarName) sidebarName.textContent = savedUser.name;
        if (sidebarEmail) sidebarEmail.textContent = savedUser.email;
        if (sidebarAvatar) sidebarAvatar.textContent = savedUser.initials;
    }

    const fileExtensions = {
        c: 'c',
        cpp: 'cpp',
        python: 'py',
        java: 'java',
        javascript: 'js'
    };

    function updateFilename() {
        const lang = ideLang.value;
        const ext = fileExtensions[lang] || 'txt';
        ideFilename.textContent = lang === 'java' ? 'Main.java' : `main.${ext}`;
    }

    function updateGutterAndStats() {
        const lines = ideCode.value.split('\n').length;
        let html = '';
        for (let i = 1; i <= lines; i++) {
            html += `<div>${i}</div>`;
        }
        ideGutter.innerHTML = html;

        const text = ideCode.value;
        const lineCount = text ? lines : 0;
        ideStats.textContent = `Lines: ${lineCount} • Characters: ${text.length}`;
    }

    function appendConsole(text, cls = '') {
        const div = document.createElement('div');
        div.className = `console-line ${cls}`.trim();
        div.textContent = text;
        ideConsole.appendChild(div);
        ideConsole.scrollTop = ideConsole.scrollHeight;
    }

    function runCodeDemo() {
        const code = ideCode.value.trim();
        const lang = ideLang.value;
        if (!code) {
            showToast('Editor is empty. Write or paste code first.', 'warning');
            return;
        }

        const cmdMap = {
            python: `python3 ${ideFilename.textContent}`,
            javascript: `node ${ideFilename.textContent}`,
            c: `gcc ${ideFilename.textContent} -o main && ./main`,
            cpp: `g++ ${ideFilename.textContent} -o main && ./main`,
            java: `javac Main.java && java Main`
        };

        appendConsole(`$ ${cmdMap[lang] || lang}`, 'console-accent');
        appendConsole('Program exited with status 0 (UI simulation — connect Flask backend for live execution).', 'console-muted');

        ideStatus.textContent = 'Executed';
        ideStatus.className = 'status-pill status-converted';
        consoleMeta.textContent = `Last run: ${new Date().toLocaleTimeString()}`;
        showToast('Execution completed in sandbox console.', 'success');
    }

    // Tab indentation inside IDE editor
    ideCode.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = ideCode.selectionStart;
            const end = ideCode.selectionEnd;
            ideCode.value = ideCode.value.slice(0, start) + '    ' + ideCode.value.slice(end);
            ideCode.selectionStart = ideCode.selectionEnd = start + 4;
            updateGutterAndStats();
        }
    });

    ideCode.addEventListener('input', updateGutterAndStats);
    ideCode.addEventListener('scroll', () => {
        ideGutter.scrollTop = ideCode.scrollTop;
    });

    ideLang.addEventListener('change', () => {
        updateFilename();
        showToast(`IDE language: ${ideLang.value.toUpperCase()}`, 'info');
    });

    runCodeBtn.addEventListener('click', runCodeDemo);

    ideCopyBtn.addEventListener('click', () => {
        if (!ideCode.value.trim()) {
            showToast('Nothing to copy!', 'warning');
            return;
        }
        navigator.clipboard.writeText(ideCode.value).then(() => {
            showToast('IDE code copied to clipboard!', 'success');
        });
    });

    ideDownloadBtn.addEventListener('click', () => {
        if (!ideCode.value.trim()) {
            showToast('No code to download!', 'warning');
            return;
        }
        const blob = new Blob([ideCode.value], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = ideFilename.textContent;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(`Downloaded ${ideFilename.textContent}!`, 'success');
    });

    ideClearBtn.addEventListener('click', () => {
        ideCode.value = '';
        updateGutterAndStats();
        ideStatus.textContent = 'IDE Ready';
        ideStatus.className = 'status-pill status-ready';
        showToast('IDE editor cleared.', 'info');
    });

    clearConsoleBtn.addEventListener('click', () => {
        ideConsole.innerHTML = '<div class="console-line console-muted">// Console cleared.</div>';
    });

    // Load code passed from Prompt-to-Code page if present
    const transferred = JSON.parse(sessionStorage.getItem('codemorph_ide_transfer') || 'null');
    if (transferred && transferred.code) {
        if (transferred.lang && fileExtensions[transferred.lang]) {
            ideLang.value = transferred.lang;
        }
        ideCode.value = transferred.code;
        sessionStorage.removeItem('codemorph_ide_transfer');
    }

    updateFilename();
    updateGutterAndStats();
});
