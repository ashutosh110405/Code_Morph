document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'codemorph_admin_db_v1';

    function showToast(message, type = 'info') {
        if (window.CodeMorphUI && window.CodeMorphUI.showToast) {
            window.CodeMorphUI.showToast(message, type);
        }
    }

    const v = (window.CodeMorphUI && window.CodeMorphUI.validators) || {
        isValidEmail: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim()),
        showFieldError: () => { },
        clearFieldError: () => { }
    };

    const savedUser = JSON.parse(localStorage.getItem('codemorph_user') || 'null');
    if (savedUser) {
        const n = document.getElementById('sidebar-name');
        const e = document.getElementById('sidebar-email');
        const a = document.getElementById('sidebar-avatar');
        if (n && savedUser.name) n.textContent = savedUser.name;
        if (e && savedUser.email) e.textContent = savedUser.email;
        if (a && savedUser.initials) a.textContent = savedUser.initials;
    }

    function defaultDB() {
        return {
            USERS: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'username', label: 'username', type: 'text', required: true },
                    { key: 'email', label: 'email', type: 'email', required: true },
                    { key: 'role', label: 'role', type: 'select', options: ['user', 'admin'], required: true },
                    { key: 'auth_provider', label: 'auth_provider', type: 'select', options: ['local', 'github', 'google'], required: true },
                    { key: 'status', label: 'status', type: 'select', options: ['active', 'suspended'], required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 1, username: 'Ashutosh Uttekar', email: 'ashutosh110405@gmail.com', role: 'admin', auth_provider: 'local', status: 'active', created_at: '2026-11-10' },
                    { id: 2, username: 'Riya Sharma', email: 'riya.dev@gmail.com', role: 'user', auth_provider: 'github', status: 'active', created_at: '2026-11-15' },
                    { id: 3, username: 'Arjun Patel', email: 'arjun.patel@outlook.com', role: 'user', auth_provider: 'google', status: 'active', created_at: '2026-11-18' },
                    { id: 4, username: 'Neha Verma', email: 'neha.v@company.in', role: 'admin', auth_provider: 'local', status: 'active', created_at: '2026-11-22' },
                    { id: 5, username: 'Karan Mehta', email: 'karan.m@gmail.com', role: 'user', auth_provider: 'local', status: 'suspended', created_at: '2026-11-28' }
                ]
            },
            CONVERSION: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'user_id', label: 'user_id', type: 'number', required: true },
                    { key: 'source_language', label: 'source_language', type: 'select', options: ['python', 'javascript', 'cpp', 'java', 'c'], required: true },
                    { key: 'target_language', label: 'target_language', type: 'select', options: ['cpp', 'python', 'javascript', 'java', 'c'], required: true },
                    { key: 'input_code', label: 'input_code', type: 'text', required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 101, user_id: 1, source_language: 'python', target_language: 'cpp', input_code: 'def binary_search(arr, target): ...', created_at: '2026-12-04 10:42' },
                    { id: 102, user_id: 2, source_language: 'java', target_language: 'python', input_code: 'public class Main { ... }', created_at: '2026-12-03 16:20' },
                    { id: 103, user_id: 3, source_language: 'javascript', target_language: 'python', input_code: 'const sum = (a, b) => a + b;', created_at: '2026-12-02 11:05' },
                    { id: 104, user_id: 1, source_language: 'c', target_language: 'cpp', input_code: 'int main() { printf("Hi"); }', created_at: '2026-12-01 09:15' }
                ]
            },
            IDE_EXECUTION: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'user_id', label: 'user_id', type: 'number', required: true },
                    { key: 'language', label: 'language', type: 'select', options: ['python', 'javascript', 'cpp', 'java', 'c'], required: true },
                    { key: 'status', label: 'status', type: 'select', options: ['success', 'error', 'timeout'], required: true },
                    { key: 'execution_time', label: 'execution_time', type: 'text', required: true },
                    { key: 'console_output', label: 'console_output', type: 'text', required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 201, user_id: 1, language: 'python', status: 'success', execution_time: '0.02s', console_output: 'Hello from CodeMorph IDE!', created_at: '2026-12-04 10:15' },
                    { id: 202, user_id: 2, language: 'javascript', status: 'error', execution_time: '0.01s', console_output: "SyntaxError: Unexpected token '}'", created_at: '2026-12-03 18:40' },
                    { id: 203, user_id: 3, language: 'cpp', status: 'success', execution_time: '0.04s', console_output: 'Sorted array: 1 2 3 5 8', created_at: '2026-12-02 14:12' }
                ]
            },
            PROMPT_GENERATION: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'user_id', label: 'user_id', type: 'number', required: true },
                    { key: 'target_language', label: 'target_language', type: 'select', options: ['python', 'javascript', 'cpp', 'java', 'c'], required: true },
                    { key: 'prompt_text', label: 'prompt_text', type: 'text', required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 301, user_id: 1, target_language: 'python', prompt_text: 'Write a binary search function in Python', created_at: '2026-12-03 20:30' },
                    { id: 302, user_id: 2, target_language: 'javascript', prompt_text: 'Create a debounce helper function', created_at: '2026-12-02 15:18' }
                ]
            },
            USER_FILES: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'user_id', label: 'user_id', type: 'number', required: true },
                    { key: 'filename', label: 'filename', type: 'text', required: true },
                    { key: 'filepath', label: 'filepath', type: 'text', required: true },
                    { key: 'language', label: 'language', type: 'select', options: ['python', 'javascript', 'cpp', 'java', 'c'], required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 401, user_id: 1, filename: 'sort_algo.cpp', filepath: '/uploads/users/sort_algo.cpp', language: 'cpp', created_at: '2026-12-03 18:10' },
                    { id: 402, user_id: 3, filename: 'main.py', filepath: '/uploads/users/main.py', language: 'python', created_at: '2026-12-01 12:00' }
                ]
            },
            FEEDBACK: {
                core: true,
                columns: [
                    { key: 'id', label: 'id', type: 'number', pk: true },
                    { key: 'user_id', label: 'user_id', type: 'number', required: true },
                    { key: 'rating', label: 'rating', type: 'select', options: ['5', '4', '3', '2', '1'], required: true },
                    { key: 'comment', label: 'comment', type: 'text', required: true },
                    { key: 'created_at', label: 'created_at', type: 'text', required: true }
                ],
                rows: [
                    { id: 501, user_id: 2, rating: '5', comment: 'Super clean Python to C++ conversion!', created_at: '2026-12-04 09:30' },
                    { id: 502, user_id: 3, rating: '4', comment: 'Virtual IDE sandbox is fast and helpful.', created_at: '2026-12-02 17:45' }
                ]
            }
        };
    }

    function loadDB() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (_) { }
        return defaultDB();
    }

    let db = loadDB();
    function saveDB() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    let activeTable = Object.keys(db)[0] || 'USERS';
    let sortKey = 'id';
    let sortDir = 'asc';
    let searchQuery = '';
    let filterCol = '';
    let filterVal = 'all';
    let selectedIds = new Set();
    let editingRowId = null;

    const kpiGrid = document.getElementById('admin-kpi-grid');
    const tableTabs = document.getElementById('admin-table-tabs');
    const searchInput = document.getElementById('admin-search');
    const filterColSelect = document.getElementById('admin-filter-col');
    const filterValSelect = document.getElementById('admin-filter-val');
    const sortSelect = document.getElementById('admin-sort-select');
    const tableHead = document.getElementById('admin-table-head');
    const tableBody = document.getElementById('admin-table-body');
    const activeTableName = document.getElementById('admin-active-table-name');
    const rowCountTag = document.getElementById('admin-row-count-tag');
    const selectedCountEl = document.getElementById('admin-selected-count');
    const bulkDeleteBtn = document.getElementById('bulk-delete-btn');
    const bulkAdminBtn = document.getElementById('bulk-role-admin-btn');
    const bulkUserBtn = document.getElementById('bulk-role-user-btn');

    const recordModal = document.getElementById('admin-record-modal');
    const recordModalTitle = document.getElementById('record-modal-title');
    const recordForm = document.getElementById('admin-record-form');
    const schemaModal = document.getElementById('admin-schema-modal');

    function esc(s) {
        return String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderKPIs() {
        const users = db.USERS ? db.USERS.rows : [];
        const adminsCount = users.filter(u => u.role === 'admin').length;
        const convCount = db.CONVERSION ? db.CONVERSION.rows.length : 0;
        const ideRows = db.IDE_EXECUTION ? db.IDE_EXECUTION.rows : [];
        const ideSuccess = ideRows.filter(r => r.status === 'success').length;
        const passPct = ideRows.length ? Math.round((ideSuccess / ideRows.length) * 100) : 0;
        const tableCount = Object.keys(db).length;

        kpiGrid.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
                <div class="stat-meta">
                    <span class="stat-box-label">Total Users</span>
                    <span class="stat-box-value">${users.length}</span>
                    <span class="dash-trend dash-trend-up">${adminsCount} Admins • ${users.length - adminsCount} Users</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></div>
                <div class="stat-meta">
                    <span class="stat-box-label">Conversions</span>
                    <span class="stat-box-value">${convCount}</span>
                    <span class="dash-trend">CONVERSION table</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div>
                <div class="stat-meta">
                    <span class="stat-box-label">IDE Pass Rate</span>
                    <span class="stat-box-value">${passPct}%</span>
                    <span class="dash-trend dash-trend-up">${ideRows.length} total runs</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg></div>
                <div class="stat-meta">
                    <span class="stat-box-label">Active Tables</span>
                    <span class="stat-box-value">${tableCount}</span>
                    <span class="dash-trend">Full schema access</span>
                </div>
            </div>
        `;
    }

    function renderTabs() {
        tableTabs.innerHTML = Object.keys(db).map(name => {
            const count = db[name].rows.length;
            const active = name === activeTable ? 'active' : '';
            return `<button type="button" class="history-tab ${active}" data-table="${esc(name)}">${esc(name)} (${count})</button>`;
        }).join('');
    }

    function syncFilterAndSortControls() {
        const tbl = db[activeTable];
        if (!tbl) return;

        filterColSelect.innerHTML = `<option value="">Filter: All Columns</option>` +
            tbl.columns.map(c => `<option value="${esc(c.key)}">${esc(c.label)}</option>`).join('');
        filterColSelect.value = filterCol;

        syncFilterValues();

        sortSelect.innerHTML = tbl.columns.map(c =>
            `<option value="${esc(c.key)}:asc">Sort: ${esc(c.label)} (A-Z / Low)</option>` +
            `<option value="${esc(c.key)}:desc">Sort: ${esc(c.label)} (Z-A / High)</option>`
        ).join('');
        const targetSort = `${sortKey}:${sortDir}`;
        if ([...sortSelect.options].some(o => o.value === targetSort)) {
            sortSelect.value = targetSort;
        }
    }

    function syncFilterValues() {
        const tbl = db[activeTable];
        if (!tbl || !filterCol) {
            filterValSelect.innerHTML = `<option value="all">All Values</option>`;
            filterValSelect.disabled = true;
            filterVal = 'all';
            return;
        }
        filterValSelect.disabled = false;
        const unique = [...new Set(tbl.rows.map(r => String(r[filterCol] ?? '')))].sort();
        filterValSelect.innerHTML = `<option value="all">All (${unique.length})</option>` +
            unique.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join('');
        filterValSelect.value = unique.includes(filterVal) ? filterVal : 'all';
        filterVal = filterValSelect.value;
    }

    function getProcessedRows() {
        const tbl = db[activeTable];
        if (!tbl) return [];
        const q = searchQuery.trim().toLowerCase();

        const filtered = tbl.rows.filter(row => {
            const matchFilter = !filterCol || filterVal === 'all' || String(row[filterCol] ?? '') === filterVal;
            if (!matchFilter) return false;
            if (!q) return true;
            return tbl.columns.some(c => String(row[c.key] ?? '').toLowerCase().includes(q));
        });

        filtered.sort((a, b) => {
            const va = a[sortKey] ?? '';
            const vb = b[sortKey] ?? '';
            const na = Number(va), nb = Number(vb);
            let cmp = 0;
            if (!Number.isNaN(na) && !Number.isNaN(nb) && va !== '' && vb !== '') {
                cmp = na - nb;
            } else {
                cmp = String(va).localeCompare(String(vb), undefined, { sensitivity: 'base' });
            }
            return sortDir === 'asc' ? cmp : -cmp;
        });

        return filtered;
    }

    function renderBadgeCell(key, val) {
        const s = String(val ?? '');
        if (key === 'role') {
            const cls = s === 'admin' ? 'type-error' : 'type-file';
            return `<span class="history-type-badge ${cls}">${esc(s)}</span>`;
        }
        if (key === 'status') {
            const cls = s === 'active' || s === 'success' ? 'type-conversion' : s === 'suspended' || s === 'error' ? 'type-error' : 'type-prompt';
            return `<span class="history-type-badge ${cls}">${esc(s)}</span>`;
        }
        if (key === 'rating') {
            return `<span class="history-type-badge type-prompt">${'★'.repeat(Number(s) || 0)} (${esc(s)})</span>`;
        }
        return esc(s);
    }

    function updateBulkBar() {
        selectedCountEl.textContent = `${selectedIds.size} selected`;
        bulkDeleteBtn.disabled = selectedIds.size === 0;
        const isUsers = activeTable === 'USERS';
        bulkAdminBtn.classList.toggle('hidden', !isUsers);
        bulkUserBtn.classList.toggle('hidden', !isUsers);
        bulkAdminBtn.disabled = selectedIds.size === 0;
        bulkUserBtn.disabled = selectedIds.size === 0;
    }

    function renderTable() {
        const tbl = db[activeTable];
        if (!tbl) return;

        const rows = getProcessedRows();
        activeTableName.textContent = activeTable;
        rowCountTag.textContent = `${rows.length} of ${tbl.rows.length} rows`;

        const allVisibleSelected = rows.length > 0 && rows.every(r => selectedIds.has(r.id));

        tableHead.innerHTML = `
            <tr>
                <th class="admin-check-col"><input type="checkbox" id="admin-select-all" ${allVisibleSelected ? 'checked' : ''} aria-label="Select all rows"></th>
                ${tbl.columns.map(c => {
            const arrow = sortKey === c.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';
            return `<th class="admin-sortable-th" data-sort="${esc(c.key)}">${esc(c.label)}${arrow}</th>`;
        }).join('')}
                <th class="admin-actions-col">Actions</th>
            </tr>
        `;

        if (rows.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="${tbl.columns.length + 2}" class="admin-empty-cell">No matching records in ${esc(activeTable)}.</td></tr>`;
            updateBulkBar();
            return;
        }

        tableBody.innerHTML = rows.map(row => {
            const checked = selectedIds.has(row.id) ? 'checked' : '';
            const roleBtn = activeTable === 'USERS'
                ? `<button type="button" class="tool-btn admin-role-toggle" data-id="${row.id}">${row.role === 'admin' ? 'Demote' : 'Make Admin'}</button>`
                : '';
            return `
                <tr>
                    <td class="admin-check-col"><input type="checkbox" class="admin-row-check" data-id="${row.id}" ${checked}></td>
                    ${tbl.columns.map(c => `<td class="admin-td">${renderBadgeCell(c.key, row[c.key])}</td>`).join('')}
                    <td class="admin-actions-cell">
                        <div class="admin-actions-wrap">
                            ${roleBtn}
                            <button type="button" class="tool-btn admin-edit-btn" data-id="${row.id}">Edit</button>
                            <button type="button" class="tool-btn admin-btn-danger admin-del-btn" data-id="${row.id}">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        updateBulkBar();
    }

    function refreshAll() {
        renderKPIs();
        renderTabs();
        syncFilterAndSortControls();
        renderTable();
    }

    // Switch Tables
    tableTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.history-tab');
        if (!btn) return;
        activeTable = btn.dataset.table;
        sortKey = db[activeTable].columns[0]?.key || 'id';
        sortDir = 'asc';
        filterCol = '';
        filterVal = 'all';
        selectedIds.clear();
        refreshAll();
    });

    // Search, Filter, Sort
    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value;
        renderTable();
    });

    filterColSelect.addEventListener('change', () => {
        filterCol = filterColSelect.value;
        filterVal = 'all';
        syncFilterValues();
        renderTable();
    });

    filterValSelect.addEventListener('change', () => {
        filterVal = filterValSelect.value;
        renderTable();
    });

    sortSelect.addEventListener('change', () => {
        const [k, d] = sortSelect.value.split(':');
        sortKey = k;
        sortDir = d;
        renderTable();
    });

    tableHead.addEventListener('click', (e) => {
        if (e.target.id === 'admin-select-all') {
            const rows = getProcessedRows();
            if (e.target.checked) rows.forEach(r => selectedIds.add(r.id));
            else rows.forEach(r => selectedIds.delete(r.id));
            renderTable();
            return;
        }
        const th = e.target.closest('.admin-sortable-th');
        if (!th) return;
        const key = th.dataset.sort;
        if (sortKey === key) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        else { sortKey = key; sortDir = 'asc'; }
        syncFilterAndSortControls();
        renderTable();
    });

    // Row Actions (Checkbox, Role Toggle, Edit, Delete)
    tableBody.addEventListener('click', async (e) => {
        const cb = e.target.closest('.admin-row-check');
        if (cb) {
            const id = Number(cb.dataset.id);
            if (cb.checked) selectedIds.add(id);
            else selectedIds.delete(id);
            updateBulkBar();
            return;
        }

        const btn = e.target.closest('button[data-id]');
        if (!btn) return;
        const id = Number(btn.dataset.id);
        const tbl = db[activeTable];
        const row = tbl.rows.find(r => r.id === id);
        if (!row) return;

        if (btn.classList.contains('admin-role-toggle')) {
            const nextRole = row.role === 'admin' ? 'user' : 'admin';
            const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
                ? await window.CodeMorphUI.confirmAction({
                    title: 'Change User Role',
                    message: `Change ${row.username}'s role from "${row.role}" to "${nextRole}"?`,
                    confirmText: 'Change Role',
                    danger: false
                })
                : true;
            if (!ok) return;
            row.role = nextRole;
            const api = window.CodeMorphAPI;
            if (api && api.isBackendAvailable() && api.getToken()) {
                await api.request(`/api/admin/users/${id}/role`, {
                    method: 'PATCH',
                    body: JSON.stringify({ role: nextRole })
                });
            }
            saveDB();
            refreshAll();
            showToast(`${row.username} role changed to ${row.role}.`, 'success');
        } else if (btn.classList.contains('admin-edit-btn')) {
            openRecordModal(row);
        } else if (btn.classList.contains('admin-del-btn')) {
            const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
                ? await window.CodeMorphUI.confirmAction({
                    title: 'Delete Record',
                    message: `Delete record #${id} from ${activeTable}?`,
                    confirmText: 'Delete'
                })
                : true;
            if (!ok) return;
            const api = window.CodeMorphAPI;
            if (tbl.core && api && api.isBackendAvailable() && api.getToken()) {
                await api.request(`/api/admin/tables/${encodeURIComponent(activeTable)}/rows/${id}`, { method: 'DELETE' });
            }
            tbl.rows = tbl.rows.filter(r => r.id !== id);
            selectedIds.delete(id);
            saveDB();
            refreshAll();
            showToast(`Deleted record #${id} from ${activeTable}.`, 'info');
        }
    });

    // Bulk Actions
    bulkDeleteBtn.addEventListener('click', async () => {
        if (selectedIds.size === 0) return;
        const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
            ? await window.CodeMorphUI.confirmAction({
                title: 'Delete Selected Records',
                message: `Delete ${selectedIds.size} selected record(s) from ${activeTable}?`,
                confirmText: 'Delete Selected'
            })
            : true;
        if (!ok) return;
        const tbl = db[activeTable];
        const count = selectedIds.size;
        const api = window.CodeMorphAPI;
        if (tbl.core && api && api.isBackendAvailable() && api.getToken()) {
            for (const id of selectedIds) {
                await api.request(`/api/admin/tables/${encodeURIComponent(activeTable)}/rows/${id}`, { method: 'DELETE' });
            }
        }
        tbl.rows = tbl.rows.filter(r => !selectedIds.has(r.id));
        selectedIds.clear();
        saveDB();
        refreshAll();
        showToast(`Deleted ${count} selected record(s).`, 'info');
    });

    async function bulkSetRole(nextRole) {
        if (activeTable !== 'USERS' || selectedIds.size === 0) return;
        const api = window.CodeMorphAPI;
        db.USERS.rows.forEach(r => {
            if (selectedIds.has(r.id)) r.role = nextRole;
        });
        if (api && api.isBackendAvailable() && api.getToken()) {
            for (const id of selectedIds) {
                await api.request(`/api/admin/users/${id}/role`, {
                    method: 'PATCH',
                    body: JSON.stringify({ role: nextRole })
                });
            }
        }
        saveDB();
        refreshAll();
        showToast(`Updated selected users to role: ${nextRole}.`, 'success');
    }

    bulkAdminBtn.addEventListener('click', () => bulkSetRole('admin'));
    bulkUserBtn.addEventListener('click', () => bulkSetRole('user'));

    // Add / Edit Record Modal
    function openRecordModal(row = null) {
        editingRowId = row ? row.id : null;
        recordModalTitle.textContent = row ? `Modify ${activeTable} #${row.id}` : `Add New ${activeTable} Record`;
        const tbl = db[activeTable];

        recordForm.innerHTML = tbl.columns
            .filter(c => !c.pk)
            .map(c => {
                const val = row ? (row[c.key] ?? '') : (c.key === 'created_at' ? new Date().toISOString().slice(0, 10) : '');
                if (c.type === 'select' && c.options) {
                    return `
                        <div class="settings-field">
                            <label class="settings-label" for="rec-${esc(c.key)}">${esc(c.label)}</label>
                            <select id="rec-${esc(c.key)}" name="${esc(c.key)}" class="custom-select">
                                ${c.options.map(opt => `<option value="${esc(opt)}" ${String(val) === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                            </select>
                        </div>
                    `;
                }
                const inputType = c.type === 'email' ? 'email' : c.type === 'number' ? 'number' : 'text';
                return `
                    <div class="settings-field">
                        <label class="settings-label" for="rec-${esc(c.key)}">${esc(c.label)}</label>
                        <input type="${inputType}" id="rec-${esc(c.key)}" name="${esc(c.key)}" class="settings-input" value="${esc(val)}" required>
                    </div>
                `;
            }).join('') +
            `<div class="settings-actions">
                <button type="button" class="btn btn-outline" id="cancel-record-btn">Cancel</button>
                <button type="submit" class="btn btn-primary">${row ? 'Save Changes' : 'Insert Record'}</button>
            </div>`;

        recordForm.querySelector('#cancel-record-btn').addEventListener('click', () => recordModal.classList.add('hidden'));
        recordModal.classList.remove('hidden');
    }

    document.getElementById('admin-add-row-btn').addEventListener('click', () => openRecordModal(null));
    document.getElementById('close-record-modal').addEventListener('click', () => recordModal.classList.add('hidden'));

    recordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const tbl = db[activeTable];
        const editableCols = tbl.columns.filter(c => !c.pk);
        const payload = {};
        let firstInvalid = null;

        editableCols.forEach(c => {
            const el = recordForm.querySelector(`[name="${c.key}"]`);
            if (!el) return;
            v.clearFieldError(el);
            const val = el.value.trim();
            if (!val) {
                v.showFieldError(el, `${c.label} is compulsory.`);
                firstInvalid = firstInvalid || el;
            } else if (c.type === 'email' && !v.isValidEmail(val)) {
                v.showFieldError(el, 'Enter a valid email with @ and domain.');
                firstInvalid = firstInvalid || el;
            }
            payload[c.key] = c.type === 'number' ? Number(val) : val;
        });

        if (firstInvalid) {
            firstInvalid.focus();
            showToast('All record fields are compulsory and must be valid.', 'error');
            return;
        }

        if (editingRowId !== null) {
            const idx = tbl.rows.findIndex(r => r.id === editingRowId);
            if (idx > -1) tbl.rows[idx] = { ...tbl.rows[idx], ...payload };
            showToast(`Updated ${activeTable} #${editingRowId}.`, 'success');
        } else {
            let nextId = tbl.rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
            const api = window.CodeMorphAPI;
            if (tbl.core && api && api.isBackendAvailable() && api.getToken()) {
                const res = await api.request(`/api/admin/tables/${encodeURIComponent(activeTable)}/rows`, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                if (!res.offline) {
                    if (!res.ok) {
                        showToast(res.data?.error || 'Could not insert record.', 'error');
                        return;
                    }
                    if (res.data?.id) nextId = res.data.id;
                }
            }
            tbl.rows.unshift({ id: nextId, ...payload });
            showToast(`Added record #${nextId} to ${activeTable}.`, 'success');
        }

        saveDB();
        recordModal.classList.add('hidden');
        refreshAll();
    });

    // Schema & Table Manager (Add / Alter / Drop Tables & Columns)
    function renderSchemaModal() {
        const tbl = db[activeTable];
        document.getElementById('alter-table-label').textContent = activeTable;

        const colsList = document.getElementById('alter-columns-list');
        colsList.innerHTML = tbl.columns.map(c => `
            <div class="admin-col-chip">
                <span><strong>${esc(c.label)}</strong> <em>(${esc(c.type)}${c.pk ? ' PK' : ''})</em></span>
                ${c.pk ? '' : `<button type="button" class="admin-col-drop" data-col="${esc(c.key)}" title="Drop Column">&times;</button>`}
            </div>
        `).join('');

        const customTables = Object.keys(db).filter(name => !db[name].core);
        const dropSelect = document.getElementById('drop-table-select');
        const dropBtn = document.getElementById('drop-table-btn');
        if (customTables.length === 0) {
            dropSelect.innerHTML = '<option value="">No custom tables created</option>';
            dropBtn.disabled = true;
        } else {
            dropSelect.innerHTML = customTables.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
            dropBtn.disabled = false;
        }
    }

    document.getElementById('admin-schema-btn').addEventListener('click', () => {
        renderSchemaModal();
        schemaModal.classList.remove('hidden');
    });
    document.getElementById('close-schema-modal').addEventListener('click', () => schemaModal.classList.add('hidden'));

    document.getElementById('alter-columns-list').addEventListener('click', async (e) => {
        const btn = e.target.closest('.admin-col-drop');
        if (!btn) return;
        const colKey = btn.dataset.col;
        const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
            ? await window.CodeMorphUI.confirmAction({
                title: 'Drop Column',
                message: `Drop column "${colKey}" and its values from ${activeTable}?`,
                confirmText: 'Drop Column'
            })
            : true;
        if (!ok) return;
        const tbl = db[activeTable];
        tbl.columns = tbl.columns.filter(c => c.key !== colKey);
        tbl.rows.forEach(r => delete r[colKey]);
        saveDB();
        renderSchemaModal();
        refreshAll();
        showToast(`Dropped column "${colKey}" from ${activeTable}.`, 'info');
    });

    document.getElementById('add-column-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('new-col-name');
        const typeSelect = document.getElementById('new-col-type');
        const rawName = nameInput.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
        if (!rawName) {
            showToast('Column name is compulsory.', 'error');
            nameInput.focus();
            return;
        }
        const tbl = db[activeTable];
        if (tbl.columns.some(c => c.key === rawName)) {
            showToast(`Column "${rawName}" already exists.`, 'warning');
            return;
        }
        const newCol = { key: rawName, label: rawName, type: typeSelect.value, required: true };
        if (typeSelect.value === 'select') newCol.options = ['active', 'pending', 'archived'];
        tbl.columns.push(newCol);
        tbl.rows.forEach(r => { r[rawName] = typeSelect.value === 'select' ? 'active' : '-'; });
        nameInput.value = '';
        saveDB();
        renderSchemaModal();
        refreshAll();
        showToast(`Added column "${rawName}" to ${activeTable}.`, 'success');
    });

    document.getElementById('create-table-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const tInput = document.getElementById('new-table-name');
        const cInput = document.getElementById('new-table-cols');
        const tName = tInput.value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
        const colsRaw = cInput.value.split(',').map(s => s.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')).filter(Boolean);

        if (!tName || colsRaw.length === 0) {
            showToast('Table name and at least one column are compulsory.', 'error');
            return;
        }
        if (db[tName]) {
            showToast(`Table "${tName}" already exists.`, 'warning');
            return;
        }

        db[tName] = {
            core: false,
            columns: [
                { key: 'id', label: 'id', type: 'number', pk: true },
                ...colsRaw.map(k => ({ key: k, label: k, type: 'text', required: true }))
            ],
            rows: []
        };
        activeTable = tName;
        sortKey = 'id';
        sortDir = 'asc';
        tInput.value = '';
        cInput.value = '';
        saveDB();
        renderSchemaModal();
        refreshAll();
        showToast(`Created table "${tName}".`, 'success');
    });

    document.getElementById('drop-table-btn').addEventListener('click', async () => {
        const target = document.getElementById('drop-table-select').value;
        if (!target || !db[target] || db[target].core) return;
        const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
            ? await window.CodeMorphUI.confirmAction({
                title: 'Drop Custom Table',
                message: `Permanently delete custom table "${target}" and all its rows?`,
                confirmText: 'Drop Table'
            })
            : true;
        if (!ok) return;
        delete db[target];
        if (activeTable === target) {
            activeTable = Object.keys(db)[0];
            sortKey = 'id';
        }
        saveDB();
        renderSchemaModal();
        refreshAll();
        showToast(`Dropped table "${target}".`, 'info');
    });

    // Export CSV & Reset
    document.getElementById('admin-export-csv-btn').addEventListener('click', () => {
        const tbl = db[activeTable];
        const rows = getProcessedRows();
        const header = tbl.columns.map(c => `"${c.label}"`).join(',');
        const body = rows.map(r => tbl.columns.map(c => `"${String(r[c.key] ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${activeTable.toLowerCase()}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(`Exported ${rows.length} rows from ${activeTable} to CSV.`, 'success');
    });

    document.getElementById('admin-reset-btn').addEventListener('click', async () => {
        const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
            ? await window.CodeMorphUI.confirmAction({
                title: 'Reset Admin Data',
                message: 'Restore all default tables and demo records? Any custom changes will be lost.',
                confirmText: 'Reset Data'
            })
            : true;
        if (!ok) return;
        db = defaultDB();
        activeTable = 'USERS';
        sortKey = 'id';
        sortDir = 'asc';
        filterCol = '';
        filterVal = 'all';
        selectedIds.clear();
        saveDB();
        refreshAll();
        showToast('Admin tables reset to default schema & data.', 'info');
    });

    refreshAll();

    (async () => {
        const api = window.CodeMorphAPI;
        if (!api || !api.isBackendAvailable() || !api.getToken()) return;
        const res = await api.request('/api/admin/tables');
        if (!res.offline && res.ok && res.data?.tables) {
            Object.entries(res.data.tables).forEach(([tblKey, rows]) => {
                if (db[tblKey] && Array.isArray(rows)) {
                    db[tblKey].rows = rows;
                }
            });
            saveDB();
            refreshAll();
        }
    })();
});
