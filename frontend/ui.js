// CodeMorph - Shared UI Enhancements
// Logo Protection • Enhanced Popups • Target-Aware Context Menu 

(function () {
    // Apply saved theme immediately across all pages
    const initialTheme = localStorage.getItem('codemorph_theme') || 'light';
    document.documentElement.setAttribute('data-theme', initialTheme);

    function applyTheme(theme) {
        const next = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('codemorph_theme', next);
    }

    function applyPreferences() {
        const prefs = JSON.parse(localStorage.getItem('codemorph_prefs') || 'null');
        if (!prefs) return;
        if (prefs.fontSize) {
            document.querySelectorAll('.code-textarea, .line-gutter').forEach(el => {
                el.style.fontSize = prefs.fontSize;
            });
        }
    }

    const toastIcons = {
        success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
    };

    const toastTitles = {
        success: 'Success',
        info: 'CodeMorph',
        warning: 'Attention',
        error: 'Error'
    };

    const menuIcons = {
        convert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        swap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
        sample: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
        copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
        cut: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
        paste: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>`,
        selectAll: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>`,
        download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        clear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
        converter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`
    };

    let toastTimeout;

    function showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;

        clearTimeout(toastTimeout);
        const safeType = toastIcons[type] ? type : 'info';

        toast.innerHTML = `
            <div class="toast-icon-wrap toast-icon-${safeType}">
                ${toastIcons[safeType]}
            </div>
            <div class="toast-body">
                <span class="toast-title">${toastTitles[safeType]}</span>
                <span class="toast-message"></span>
            </div>
            <button type="button" class="toast-close-btn" aria-label="Close notification">&times;</button>
        `;
        toast.querySelector('.toast-message').textContent = message;

        toast.querySelector('.toast-close-btn').addEventListener('click', () => {
            clearTimeout(toastTimeout);
            toast.className = 'toast hidden';
        });

        toast.className = `toast show ${safeType}`;
        toastTimeout = setTimeout(() => {
            toast.className = 'toast hidden';
        }, 3400);
    }

    // Clipboard Helpers
    const CLIPBOARD_CACHE_KEY = 'codemorph_clipboard_cache';

    function execCopySync(text) {
        const active = document.activeElement;
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.top = '0';
        temp.style.left = '-9999px';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.focus({ preventScroll: true });
        temp.select();
        temp.setSelectionRange(0, text.length);
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (_) {
            ok = false;
        }
        document.body.removeChild(temp);
        if (active && typeof active.focus === 'function') {
            active.focus({ preventScroll: true });
        }
        return ok;
    }

    async function writeClipboard(text, successMsg) {
        if (!text) return false;
        try { sessionStorage.setItem(CLIPBOARD_CACHE_KEY, text); } catch (_) { }

        const syncOk = execCopySync(text);
        let apiOk = false;
        if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(text);
                apiOk = true;
            } catch (_) {
                apiOk = false;
            }
        }
        if (syncOk || apiOk) {
            if (successMsg) showToast(successMsg, 'success');
            return true;
        }
        showToast('Clipboard blocked by browser — press Ctrl+C to copy.', 'warning');
        return false;
    }

    async function readClipboardText() {
        if (window.isSecureContext && navigator.clipboard && navigator.clipboard.readText) {
            try {
                const text = await navigator.clipboard.readText();
                if (text) return { text, fromCache: false };
                return { text: '', empty: true };
            } catch (_) {
                // Fall back to internal clipboard cache if browser denied clipboard read
            }
        }
        try {
            const cached = sessionStorage.getItem(CLIPBOARD_CACHE_KEY) || '';
            if (cached) return { text: cached, fromCache: true };
        } catch (_) { }
        return { text: '', blocked: true };
    }

    async function pasteIntoInput(el, replaceAll = false) {
        if (!el || el.readOnly || el.disabled) return;
        const { text, empty, blocked } = await readClipboardText();
        if (empty) {
            showToast('Clipboard is empty.', 'warning');
            return;
        }
        if (blocked || !text) {
            el.focus();
            showToast('Browser blocked clipboard paste — press Ctrl+V.', 'info');
            return;
        }
        if (replaceAll) {
            el.value = text;
            el.selectionStart = el.selectionEnd = text.length;
        } else {
            const start = el.selectionStart ?? el.value.length;
            const end = el.selectionEnd ?? el.value.length;
            el.value = el.value.slice(0, start) + text + el.value.slice(end);
            el.selectionStart = el.selectionEnd = start + text.length;
        }
        el.focus();
        el.dispatchEvent(new Event('input', { bubbles: true }));
        showToast('Pasted from clipboard!', 'success');
    }

    function cutFromInput(el) {
        if (!el || el.readOnly || el.disabled) return;
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? 0;
        if (end <= start) return;
        const selected = el.value.slice(start, end);
        writeClipboard(selected, 'Cut to clipboard.');
        el.value = el.value.slice(0, start) + el.value.slice(end);
        el.selectionStart = el.selectionEnd = start;
        el.focus();
        el.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // Logo Copy & Drag Protection
    function protectLogoElements() {
        const logoSelectors = '.brand-mark, .auth-badge-icon, .logo-img, .brand-link';
        document.querySelectorAll(logoSelectors).forEach(el => {
            el.setAttribute('draggable', 'false');
            el.addEventListener('dragstart', (e) => e.preventDefault());
            el.addEventListener('copy', (e) => e.preventDefault());
        });

        document.addEventListener('copy', (e) => {
            const sel = window.getSelection();
            if (!sel || sel.isCollapsed) return;
            const anchor = sel.anchorNode && sel.anchorNode.parentElement;
            if (anchor && anchor.closest('.brand-link, .brand-mark, .auth-badge-icon')) {
                e.preventDefault();
                showToast('CodeMorph brand logo cannot be copied.', 'warning');
            }
        });
    }

    // Target-Aware Custom Right-Click Context Menu
    function initCustomContextMenu() {
        const menu = document.createElement('div');
        menu.id = 'cm-context-menu';
        menu.className = 'cm-context-menu hidden';
        menu.setAttribute('role', 'menu');
        document.body.appendChild(menu);

        function getEditableInputTarget(target) {
            const el = target.closest('input, textarea');
            if (!el || el.disabled || el.readOnly) return null;
            const nonTextTypes = ['checkbox', 'radio', 'submit', 'button', 'reset', 'file', 'hidden'];
            if (el.tagName === 'INPUT' && nonTextTypes.includes((el.type || 'text').toLowerCase())) {
                return null;
            }
            return el;
        }

        function buildMenuForTarget(target) {
            const isLogoTarget = Boolean(target.closest('.brand-link, .brand-mark, .auth-badge-icon, .logo-img'));
            const sourceEl = document.getElementById('source-code');
            const targetEl = document.getElementById('target-code');
            const isConverterPage = Boolean(sourceEl && targetEl);

            // 1. Logo protected menu
            if (isLogoTarget) {
                return {
                    tag: 'Protected',
                    items: isConverterPage
                        ? [
                            { label: 'Convert Code', shortcut: 'Ctrl+↵', icon: menuIcons.convert, action: () => document.getElementById('convert-btn')?.click() },
                            { label: 'View Profile', icon: menuIcons.profile, action: () => { window.location.href = 'profile.html'; } }
                        ]
                        : [
                            { label: 'Open Code Converter', icon: menuIcons.converter, action: () => { window.location.href = 'index.html'; } },
                            { label: 'Refresh Page', icon: menuIcons.refresh, action: () => window.location.reload() }
                        ]
                };
            }

            // 2. Converter Page: Right-clicked inside Input Code Box (#source-code)
            if (isConverterPage && target.closest('#source-code')) {
                const start = sourceEl.selectionStart ?? 0;
                const end = sourceEl.selectionEnd ?? 0;
                const hasSelection = end > start;
                const hasCode = Boolean(sourceEl.value.trim());

                return {
                    tag: 'Input Box',
                    items: [
                        { label: 'Cut', shortcut: 'Ctrl+X', icon: menuIcons.cut, disabled: !hasSelection, action: () => cutFromInput(sourceEl) },
                        { label: hasSelection ? 'Copy Selection' : 'Copy Input Code', shortcut: 'Ctrl+C', icon: menuIcons.copy, disabled: !hasSelection && !hasCode, action: () => writeClipboard(hasSelection ? sourceEl.value.slice(start, end) : sourceEl.value, 'Input code copied!') },
                        { label: 'Paste', shortcut: 'Ctrl+V', icon: menuIcons.paste, action: () => pasteIntoInput(sourceEl) },
                        { label: 'Select All', shortcut: 'Ctrl+A', icon: menuIcons.selectAll, disabled: !sourceEl.value.length, action: () => { sourceEl.focus(); sourceEl.select(); } },
                        { divider: true },
                        { label: 'Paste Sample Code', icon: menuIcons.sample, action: () => document.getElementById('sample-btn')?.click() },
                        { label: 'Convert Code', shortcut: 'Ctrl+↵', icon: menuIcons.convert, disabled: !hasCode, action: () => document.getElementById('convert-btn')?.click() },
                        { label: 'Clear Input', icon: menuIcons.clear, disabled: !sourceEl.value.length, action: () => document.getElementById('clear-btn')?.click() }
                    ]
                };
            }

            // 3. Converter Page: Right-clicked inside Output Code Box (#target-code, read-only)
            if (isConverterPage && target.closest('#target-code')) {
                const start = targetEl.selectionStart ?? 0;
                const end = targetEl.selectionEnd ?? 0;
                const hasSelection = end > start;
                const hasOutput = Boolean(targetEl.value.trim());

                return {
                    tag: 'Output (Read-Only)',
                    items: [
                        { label: hasSelection ? 'Copy Selected Output' : 'Copy Output', shortcut: 'Ctrl+C', icon: menuIcons.copy, disabled: !hasOutput, action: () => writeClipboard(hasSelection ? targetEl.value.slice(start, end) : targetEl.value, 'Converted output copied!') },
                        { label: 'Select All', shortcut: 'Ctrl+A', icon: menuIcons.selectAll, disabled: !targetEl.value.length, action: () => { targetEl.focus(); targetEl.select(); } },
                        { divider: true },
                        { label: 'Download Output', icon: menuIcons.download, disabled: !hasOutput, action: () => document.getElementById('download-btn')?.click() }
                    ]
                };
            }

            // 4. Enabled Text Input Box (e.g. Login / Sign Up inputs)
            const editableInput = getEditableInputTarget(target);
            if (editableInput) {
                const isPassword = (editableInput.type || '').toLowerCase() === 'password';
                const start = editableInput.selectionStart ?? 0;
                const end = editableInput.selectionEnd ?? 0;
                const hasSelection = end > start;

                return {
                    tag: 'Text Input',
                    items: [
                        { label: 'Cut', shortcut: 'Ctrl+X', icon: menuIcons.cut, disabled: isPassword || !hasSelection, action: () => cutFromInput(editableInput) },
                        { label: 'Copy', shortcut: 'Ctrl+C', icon: menuIcons.copy, disabled: isPassword || !hasSelection, action: () => writeClipboard(editableInput.value.slice(start, end), 'Copied!') },
                        { label: 'Paste', shortcut: 'Ctrl+V', icon: menuIcons.paste, action: () => pasteIntoInput(editableInput) },
                        { label: 'Select All', shortcut: 'Ctrl+A', icon: menuIcons.selectAll, disabled: !editableInput.value.length, action: () => { editableInput.focus(); editableInput.select(); } }
                    ]
                };
            }

            // 5. Converter Page general area (outside code textareas)
            if (isConverterPage) {
                return {
                    tag: 'Studio',
                    items: [
                        { label: 'Convert Code', shortcut: 'Ctrl+↵', icon: menuIcons.convert, action: () => document.getElementById('convert-btn')?.click() },
                        { label: 'Swap Languages', shortcut: '⇄', icon: menuIcons.swap, action: () => document.getElementById('swap-btn')?.click() },
                        { label: 'Clear Editors', icon: menuIcons.clear, action: () => document.getElementById('clear-btn')?.click() },
                        { divider: true },
                        { label: 'View Profile', icon: menuIcons.profile, action: () => { window.location.href = 'profile.html'; } }
                    ]
                };
            }

            // 6. Profile & Auth Pages general area (NO copy code / NO sample code)
            const selectedText = (window.getSelection()?.toString() || '').trim();
            const isProfilePage = window.location.pathname.endsWith('profile.html');
            const isAuthPage = window.location.pathname.endsWith('auth.html');

            const pageItems = [];
            if (selectedText) {
                pageItems.push({ label: 'Copy Selected Text', shortcut: 'Ctrl+C', icon: menuIcons.copy, action: () => writeClipboard(selectedText, 'Copied!') });
                pageItems.push({ divider: true });
            }

            pageItems.push({ label: 'Open Code Converter', icon: menuIcons.converter, action: () => { window.location.href = 'index.html'; } });
            if (!isProfilePage) {
                pageItems.push({ label: 'View Profile', icon: menuIcons.profile, action: () => { window.location.href = 'profile.html'; } });
            }
            pageItems.push({ divider: true });
            pageItems.push({ label: 'Refresh Page', icon: menuIcons.refresh, action: () => window.location.reload() });

            return {
                tag: isAuthPage ? 'Auth' : 'Profile',
                items: pageItems
            };
        }

        function hideMenu() {
            menu.classList.add('hidden');
        }

        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();

            const { tag, items } = buildMenuForTarget(e.target);

            menu.innerHTML = `
                <div class="cm-menu-header">
                    <span class="cm-menu-brand">Code<span>Morph</span></span>
                    <span class="cm-menu-tag">${tag}</span>
                </div>
                <div class="cm-menu-list"></div>
            `;

            const list = menu.querySelector('.cm-menu-list');
            items.forEach(item => {
                if (item.divider) {
                    const div = document.createElement('div');
                    div.className = 'cm-menu-divider';
                    list.appendChild(div);
                    return;
                }
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cm-menu-item';
                if (item.disabled) btn.disabled = true;
                btn.innerHTML = `
                    <span class="cm-menu-item-left">${item.icon}<span>${item.label}</span></span>
                    ${item.shortcut ? `<kbd class="cm-menu-kbd">${item.shortcut}</kbd>` : ''}
                `;
                if (!item.disabled) {
                    btn.addEventListener('click', () => {
                        hideMenu();
                        item.action();
                    });
                }
                list.appendChild(btn);
            });

            menu.classList.remove('hidden');

            const menuRect = menu.getBoundingClientRect();
            const left = Math.min(e.clientX, window.innerWidth - menuRect.width - 10);
            const top = Math.min(e.clientY, window.innerHeight - menuRect.height - 10);
            menu.style.left = `${Math.max(8, left)}px`;
            menu.style.top = `${Math.max(8, top)}px`;
        });

        document.addEventListener('click', (e) => {
            if (!menu.contains(e.target)) hideMenu();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') hideMenu();
        });
        window.addEventListener('resize', hideMenu);
        window.addEventListener('scroll', hideMenu, true);
    }

    function confirmAction({
        title = 'Confirm Action',
        message = 'Are you sure you want to proceed?',
        confirmText = 'Confirm',
        cancelText = 'Cancel',
        danger = true
    } = {}) {
        return new Promise((resolve) => {
            let overlay = document.getElementById('cm-confirm-modal');
            if (overlay) overlay.remove();

            overlay = document.createElement('div');
            overlay.id = 'cm-confirm-modal';
            overlay.className = 'cm-confirm-overlay';
            overlay.innerHTML = `
                <div class="cm-confirm-card" role="dialog" aria-modal="true" aria-labelledby="cm-confirm-title">
                    <div class="cm-confirm-head">
                        <div class="cm-confirm-icon ${danger ? 'is-danger' : ''}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </div>
                        <h3 id="cm-confirm-title" class="cm-confirm-title"></h3>
                    </div>
                    <p class="cm-confirm-msg"></p>
                    <div class="cm-confirm-actions">
                        <button type="button" class="btn btn-outline" id="cm-confirm-cancel"></button>
                        <button type="button" class="btn btn-primary" id="cm-confirm-ok"></button>
                    </div>
                </div>
            `;

            overlay.querySelector('#cm-confirm-title').textContent = title;
            overlay.querySelector('.cm-confirm-msg').textContent = message;
            overlay.querySelector('#cm-confirm-cancel').textContent = cancelText;
            overlay.querySelector('#cm-confirm-ok').textContent = confirmText;

            const close = (result) => {
                document.removeEventListener('keydown', onKey);
                overlay.remove();
                resolve(result);
            };
            const onKey = (e) => {
                if (e.key === 'Escape') close(false);
            };

            overlay.querySelector('#cm-confirm-cancel').addEventListener('click', () => close(false));
            overlay.querySelector('#cm-confirm-ok').addEventListener('click', () => close(true));
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) close(false);
            });
            document.addEventListener('keydown', onKey);
            document.body.appendChild(overlay);
            overlay.querySelector('#cm-confirm-ok').focus();
        });
    }

    function syncAuthUI() {
        const user = JSON.parse(localStorage.getItem('codemorph_user') || 'null');
        const loggedIn = Boolean(user && user.isLoggedIn);

        const sName = document.getElementById('sidebar-name');
        const sEmail = document.getElementById('sidebar-email');
        const sAvatar = document.getElementById('sidebar-avatar');
        if (sName) sName.textContent = loggedIn ? (user.name || 'User') : 'Guest User';
        if (sEmail) sEmail.textContent = loggedIn ? (user.email || '') : 'Not signed in';
        if (sAvatar) sAvatar.textContent = loggedIn ? (user.initials || 'U') : 'GU';

        const headerAuth = document.querySelector('.studio-quick-actions a[href="auth.html"], .studio-quick-actions a[data-auth-mode]');
        if (headerAuth) {
            headerAuth.dataset.authMode = loggedIn ? 'logout' : 'login';
            headerAuth.title = loggedIn ? 'Logout of CodeMorph' : 'Sign In or Create Account';
            headerAuth.innerHTML = loggedIn
                ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span>Logout</span>`
                : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg><span>Sign In</span>`;
        }

        const sidebarAuth = document.getElementById('auth-action-link');
        if (sidebarAuth) {
            sidebarAuth.dataset.authMode = loggedIn ? 'logout' : 'login';
            sidebarAuth.textContent = loggedIn ? 'Logout' : 'Sign In / Create Account';
        }
    }

    function initSmoothPageNavigation() {
        document.addEventListener('click', async (e) => {
            const link = e.target.closest('a[href]');
            if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('http') || link.target === '_blank') return;

            if (link.dataset.authMode === 'logout') {
                e.preventDefault();
                const ok = await confirmAction({
                    title: 'Logout',
                    message: 'Are you sure you want to log out of CodeMorph?',
                    confirmText: 'Logout'
                });
                if (!ok) return;
                localStorage.removeItem('codemorph_user');
                localStorage.removeItem('codemorph_token');
                syncAuthUI();
                showToast('Logged out successfully.', 'info');
                setTimeout(() => { window.location.href = 'auth.html'; }, 350);
                return;
            }

            if (link.id === 'signout-link') return;

            // On HTTP/Live Server, CSS @view-transition handles smooth morphing natively
            if (window.location.protocol !== 'file:' && 'CSSViewTransitionRule' in window) return;

            e.preventDefault();
            document.documentElement.classList.add('cm-page-leaving');
            setTimeout(() => {
                window.location.href = href;
            }, 150);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        applyPreferences();
        protectLogoElements();
        syncAuthUI();
        initCustomContextMenu();
        initSmoothPageNavigation();
    });

    const validators = {
        isValidEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
        },
        isValidName(name) {
            return /^[A-Za-z][A-Za-z\s.'-]{1,49}$/.test(String(name || '').trim());
        },
        isValidBio(bio) {
            const v = String(bio || '').trim();
            return v.length >= 2 && v.length <= 120;
        },
        isStrongPassword(pwd) {
            const v = String(pwd || '');
            return v.length >= 8 && /[A-Za-z]/.test(v) && /[0-9]/.test(v);
        },
        showFieldError(input, message) {
            if (!input) return;
            input.classList.add('is-invalid');
            const group = input.closest('.form-group, .settings-field, .form-row-checkbox') || input.parentElement;
            if (!group) return;
            let err = group.querySelector('.field-error');
            if (!err) {
                err = document.createElement('span');
                err.className = 'field-error';
                group.appendChild(err);
            }
            err.textContent = message;
        },
        clearFieldError(input) {
            if (!input) return;
            input.classList.remove('is-invalid');
            const group = input.closest('.form-group, .settings-field, .form-row-checkbox') || input.parentElement;
            const err = group && group.querySelector('.field-error');
            if (err) err.remove();
        }
    };

    const TOKEN_KEY = 'codemorph_token';
    const CodeMorphAPI = {
        isBackendAvailable() {
            return window.location.protocol !== 'file:';
        },
        getToken() {
            return localStorage.getItem(TOKEN_KEY) || '';
        },
        setToken(token) {
            if (token) localStorage.setItem(TOKEN_KEY, token);
            else localStorage.removeItem(TOKEN_KEY);
        },
        clearSession() {
            localStorage.removeItem('codemorph_user');
            localStorage.removeItem(TOKEN_KEY);
        },
        async request(path, options = {}) {
            if (!this.isBackendAvailable()) {
                return { ok: false, offline: true, status: 0, data: null };
            }
            const headers = { ...(options.headers || {}) };
            if (!(options.body instanceof FormData) && !headers['Content-Type']) {
                headers['Content-Type'] = 'application/json';
            }
            const token = this.getToken();
            if (token && !headers.Authorization) {
                headers.Authorization = `Bearer ${token}`;
            }
            try {
                const res = await fetch(path, { ...options, headers });
                const contentType = res.headers.get('content-type') || '';
                const data = contentType.includes('application/json') ? await res.json() : null;
                if (!data && [404, 405, 501, 502, 503].includes(res.status)) {
                    return { ok: false, offline: true, status: res.status, data: null };
                }
                return { ok: res.ok, offline: false, status: res.status, data };
            } catch (_) {
                return { ok: false, offline: true, status: 0, data: null };
            }
        }
    };

    window.CodeMorphUI = { showToast, confirmAction, syncAuthUI, applyTheme, applyPreferences, validators, copyToClipboard: writeClipboard, pasteIntoInput };
    window.CodeMorphAPI = CodeMorphAPI;
})();
