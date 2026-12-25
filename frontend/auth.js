document.addEventListener('DOMContentLoaded', () => {
    const ACCOUNTS_KEY = 'codemorph_accounts';
    const USER_KEY = 'codemorph_user';

    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabSignupBtn = document.getElementById('tab-signup-btn');
    const authCardTitle = document.getElementById('auth-card-title');
    const authCardSubtitle = document.getElementById('auth-card-subtitle');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authSwitchText = document.getElementById('auth-switch-text');
    const authSwitchBtn = document.getElementById('auth-switch-btn');

    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const signupNameInput = document.getElementById('signup-name');
    const signupEmailInput = document.getElementById('signup-email');
    const signupPasswordInput = document.getElementById('signup-password');
    const signupConfirmPasswordInput = document.getElementById('signup-confirm-password');
    const signupTermsInput = document.getElementById('signup-terms');
    const pwdStrengthBar = document.getElementById('pwd-strength-bar');
    const pwdStrengthLabel = document.getElementById('pwd-strength-label');
    const pwdMatchHint = document.getElementById('pwd-match-hint');

    const ui = window.CodeMorphUI || {};
    const v = ui.validators || {
        isValidEmail: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e),
        isValidName: (n) => /^[A-Za-z][A-Za-z\s.'-]{1,49}$/.test(n),
        isStrongPassword: (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p),
        showFieldError: () => { },
        clearFieldError: () => { }
    };
    const showToast = (msg, type = 'info') => ui.showToast && ui.showToast(msg, type);

    function getAccounts() {
        const list = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || 'null');
        if (Array.isArray(list) && list.length) return list;
        const seed = [{ name: 'Ashutosh Uttekar', email: 'ashutosh110405@gmail.com', password: 'demo123456', bio: 'Developer • CodeMorph Studio', initials: 'AU' }];
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(seed));
        return seed;
    }

    function getInitials(name) {
        const parts = name.trim().split(/\s+/);
        return parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
    }

    function saveSession(acc, token) {
        if (token && window.CodeMorphAPI) window.CodeMorphAPI.setToken(token);
        localStorage.setItem(USER_KEY, JSON.stringify({
            isLoggedIn: true,
            id: acc.id || null,
            name: acc.name,
            email: acc.email,
            role: acc.role || 'Developer',
            bio: acc.bio || 'Developer • CodeMorph Studio',
            initials: acc.initials || getInitials(acc.name)
        }));
    }

    function setAuthTab(tab) {
        const isLogin = tab === 'login';
        tabLoginBtn.classList.toggle('active', isLogin);
        tabSignupBtn.classList.toggle('active', !isLogin);
        loginForm.classList.toggle('hidden-form', !isLogin);
        signupForm.classList.toggle('hidden-form', isLogin);
        authCardTitle.textContent = isLogin ? 'Welcome to CodeMorph' : 'Create Account';
        authCardSubtitle.textContent = isLogin ? 'Sign in to sync your conversion history and custom templates' : 'Create a local account to start converting & running code';
        if (authSwitchText) authSwitchText.textContent = isLogin ? "Don't have an account?" : 'Already have an account?';
        if (authSwitchBtn) authSwitchBtn.textContent = isLogin ? 'Sign Up' : 'Sign In';
    }

    if (tabLoginBtn) tabLoginBtn.addEventListener('click', () => setAuthTab('login'));
    if (tabSignupBtn) tabSignupBtn.addEventListener('click', () => setAuthTab('signup'));
    if (authSwitchBtn) authSwitchBtn.addEventListener('click', () => setAuthTab(loginForm.classList.contains('hidden-form') ? 'login' : 'signup'));

    document.querySelectorAll('.password-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            if (!input) return;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            btn.querySelector('.eye-open').classList.toggle('hidden', show);
            btn.querySelector('.eye-closed').classList.toggle('hidden', !show);
        });
    });

    function checkPasswordMatch() {
        const p1 = signupPasswordInput.value, p2 = signupConfirmPasswordInput.value;
        pwdMatchHint.textContent = !p2 ? '' : p1 === p2 ? '✓ Passwords match' : '✗ Passwords do not match';
        pwdMatchHint.className = !p2 ? 'input-hint' : `input-hint ${p1 === p2 ? 'success' : 'error'}`;
    }

    if (signupPasswordInput) {
        signupPasswordInput.addEventListener('input', () => {
            const val = signupPasswordInput.value;
            const score = (val.length >= 8) + (/[A-Z]/.test(val) && /[a-z]/.test(val)) + (/[0-9]|[^A-Za-z0-9]/.test(val));
            pwdStrengthBar.className = 'meter-bar-fill';
            if (!val) pwdStrengthLabel.textContent = 'Enter a password';
            else if (score <= 1) { pwdStrengthBar.classList.add('weak'); pwdStrengthLabel.textContent = 'Weak password'; }
            else if (score === 2) { pwdStrengthBar.classList.add('medium'); pwdStrengthLabel.textContent = 'Moderate password'; }
            else { pwdStrengthBar.classList.add('strong'); pwdStrengthLabel.textContent = 'Strong password!'; }
            checkPasswordMatch();
        });
    }
    if (signupConfirmPasswordInput) signupConfirmPasswordInput.addEventListener('input', checkPasswordMatch);

    [loginEmailInput, loginPasswordInput, signupNameInput, signupEmailInput, signupPasswordInput, signupConfirmPasswordInput, signupTermsInput]
        .filter(Boolean)
        .forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => v.clearFieldError(el)));

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = loginEmailInput.value.trim();
            const password = loginPasswordInput.value;
            [loginEmailInput, loginPasswordInput].forEach(el => v.clearFieldError(el));

            let bad = null;
            if (!email) bad = (v.showFieldError(loginEmailInput, 'Email is compulsory.'), loginEmailInput);
            else if (!v.isValidEmail(email)) bad = (v.showFieldError(loginEmailInput, 'Enter a valid email with @ and domain.'), loginEmailInput);
            if (!password) { v.showFieldError(loginPasswordInput, 'Password is compulsory.'); bad = bad || loginPasswordInput; }
            else if (password.length < 6) { v.showFieldError(loginPasswordInput, 'Minimum 6 characters required.'); bad = bad || loginPasswordInput; }
            if (bad) { bad.focus(); showToast('Please fix highlighted fields.', 'error'); return; }

            const api = window.CodeMorphAPI;
            if (api && api.isBackendAvailable()) {
                const res = await api.request('/api/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });
                if (!res.offline) {
                    if (res.ok && res.data?.user) {
                        saveSession(res.data.user, res.data.token);
                        showToast(`Welcome back, ${res.data.user.name}!`, 'success');
                        setTimeout(() => { window.location.href = 'index.html'; }, 500);
                        return;
                    }
                    const msg = res.data?.error || 'Invalid credentials.';
                    if (res.status === 404) {
                        v.showFieldError(loginEmailInput, msg);
                        loginEmailInput.focus();
                    } else {
                        v.showFieldError(loginPasswordInput, msg);
                        loginPasswordInput.focus();
                    }
                    showToast(msg, 'error');
                    return;
                }
            }

            const acc = getAccounts().find(a => a.email.toLowerCase() === email.toLowerCase());
            if (!acc) { v.showFieldError(loginEmailInput, 'Account not found. Create an account first.'); loginEmailInput.focus(); showToast('Account not found.', 'error'); return; }
            if (acc.password !== password) { v.showFieldError(loginPasswordInput, 'Incorrect password.'); loginPasswordInput.focus(); showToast('Incorrect password.', 'error'); return; }

            saveSession(acc);
            showToast(`Welcome back, ${acc.name}!`, 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 500);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = signupNameInput.value.trim();
            const email = signupEmailInput.value.trim();
            const password = signupPasswordInput.value;
            const confirm = signupConfirmPasswordInput.value;
            const terms = signupTermsInput && signupTermsInput.checked;
            [signupNameInput, signupEmailInput, signupPasswordInput, signupConfirmPasswordInput, signupTermsInput].forEach(el => v.clearFieldError(el));

            let bad = null;
            if (!name) bad = (v.showFieldError(signupNameInput, 'Full name is compulsory.'), signupNameInput);
            else if (!v.isValidName(name)) bad = (v.showFieldError(signupNameInput, 'Use 2–50 letters only.'), signupNameInput);
            if (!email) { v.showFieldError(signupEmailInput, 'Email is compulsory.'); bad = bad || signupEmailInput; }
            else if (!v.isValidEmail(email)) { v.showFieldError(signupEmailInput, 'Enter a valid email with @.'); bad = bad || signupEmailInput; }
            if (!password) { v.showFieldError(signupPasswordInput, 'Password is compulsory.'); bad = bad || signupPasswordInput; }
            else if (!v.isStrongPassword(password)) { v.showFieldError(signupPasswordInput, 'Use 8+ chars with letters & numbers.'); bad = bad || signupPasswordInput; }
            if (!confirm || password !== confirm) { v.showFieldError(signupConfirmPasswordInput, confirm ? 'Passwords do not match.' : 'Confirm your password.'); bad = bad || signupConfirmPasswordInput; }
            if (!terms) { v.showFieldError(signupTermsInput, 'Accept Terms & Privacy Policy.'); bad = bad || signupTermsInput; }
            if (bad) { bad.focus(); showToast('Please fix all required fields.', 'error'); return; }

            const api = window.CodeMorphAPI;
            if (api && api.isBackendAvailable()) {
                const res = await api.request('/api/auth/signup', {
                    method: 'POST',
                    body: JSON.stringify({ name, email, password, confirmPassword: confirm, terms: Boolean(terms) })
                });
                if (!res.offline) {
                    if (res.ok && res.data?.user) {
                        saveSession(res.data.user, res.data.token);
                        showToast(`Account created! Welcome, ${res.data.user.name}!`, 'success');
                        setTimeout(() => { window.location.href = 'index.html'; }, 500);
                        return;
                    }
                    const msg = res.data?.error || 'Could not create account.';
                    if (res.status === 409) {
                        v.showFieldError(signupEmailInput, msg);
                        signupEmailInput.focus();
                    }
                    showToast(msg, res.status === 409 ? 'warning' : 'error');
                    return;
                }
            }

            const accounts = getAccounts();
            if (accounts.some(a => a.email.toLowerCase() === email.toLowerCase())) {
                v.showFieldError(signupEmailInput, 'Email already registered. Please sign in.');
                signupEmailInput.focus();
                showToast('Account already exists.', 'warning');
                return;
            }

            const newAcc = { name, email, password, bio: 'Developer • CodeMorph Studio', initials: getInitials(name) };
            accounts.push(newAcc);
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
            saveSession(newAcc);
            showToast(`Account created! Welcome, ${name}!`, 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 500);
        });
    }

    document.getElementById('github-auth-btn')?.addEventListener('click', () => showToast('GitHub OAuth ready for backend integration.', 'info'));
    document.getElementById('google-auth-btn')?.addEventListener('click', () => showToast('Google OAuth ready for backend integration.', 'info'));
    document.getElementById('forgot-password-link')?.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Password reset link requires backend integration.', 'info');
    });
});
