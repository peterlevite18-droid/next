// Simple client-side auth demo using localStorage (not for production)
/* Initialize after DOM ready to ensure elements exist */
function initAuth() {
    const signupBtn = document.getElementById('signup-btn');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userArea = document.getElementById('user-area');
    const userGreeting = document.getElementById('user-greeting');

    const signupModal = document.getElementById('signup-modal');
    const loginModal = document.getElementById('login-modal');
    const backdrop = document.getElementById('modal-backdrop');

    function showBackdrop(show) {
        if (!backdrop) return;
        backdrop.style.display = show ? 'block' : 'none';
    }

    // overlay/gating removed — no-op

    async function hashPassword(password) {
        const enc = new TextEncoder();
        const data = enc.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function loadUsers() {
        try { return JSON.parse(localStorage.getItem('users') || '{}'); } catch { return {}; }
    }

    function saveUsers(users) { localStorage.setItem('users', JSON.stringify(users)); }

    function findUserByEmail(users, email) {
        return Object.keys(users).find(k => users[k].email && users[k].email.toLowerCase() === email.toLowerCase());
    }

    async function handleSignup(e) {
        console.log('handleSignup invoked');
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        const fullname = document.getElementById('signup-fullname').value.trim();
        const username = document.getElementById('signup-username').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const dob = document.getElementById('signup-dob').value;
        if (!fullname || !username || !email || !password || !dob) return alert('Please complete all fields');
        const users = loadUsers();
        if (users[username]) return alert('Username already exists');
        if (findUserByEmail(users, email)) return alert('An account with that email already exists');
        const hash = await hashPassword(password);
        users[username] = { hash, fullname, email, dob, createdAt: Date.now() };
        saveUsers(users);
        // auto-login after signup
        const session = { user: username, token: (crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2) };
        localStorage.setItem('session', JSON.stringify(session));
        closeModal(signupModal);
        updateUIForSession();
    }

    async function handleLogin(e) {
        console.log('handleLogin invoked');
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        const id = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        if (!id || !password) return alert('Provide username or email and password');
        const users = loadUsers();
        let username = id;
        if (!users[id]) {
            const byEmail = findUserByEmail(users, id);
            if (byEmail) username = byEmail;
        }
        const user = users[username];
        if (!user) return alert('No such account');
        const hash = await hashPassword(password);
        if (hash !== user.hash) return alert('Invalid credentials');
        const session = { user: username, token: (crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2) };
        localStorage.setItem('session', JSON.stringify(session));
        closeModal(loginModal);
        updateUIForSession();
    }

    function logout() {
        localStorage.removeItem('session');
        updateUIForSession();
    }

    function getSession() {
        try { return JSON.parse(localStorage.getItem('session') || 'null'); } catch { return null; }
    }

    function updateUIForSession() {
        const s = getSession();
        if (s && s.user) {
            userGreeting.textContent = `${s.user}`;
            userArea.style.display = 'flex';
            signupBtn.style.display = 'none';
            loginBtn.style.display = 'none';
        } else {
            userArea.style.display = 'none';
            signupBtn.style.display = '';
            loginBtn.style.display = '';
        }
    }

    function openModal(modal) {
        try {
            if (modal && typeof modal.showModal === 'function') modal.showModal();
            else if (modal) modal.setAttribute('open', '');
        } catch (e) {
            try { modal.setAttribute('open', ''); } catch (err) { /* ignore */ }
        }
        showBackdrop(true);
    }

    function closeModal(modal) {
        if (!modal) { showBackdrop(false); return; }
        try { if (typeof modal.close === 'function') modal.close(); } catch (e) { /* ignore */ }
        try { modal.removeAttribute('open'); } catch (e) { /* ignore */ }
        showBackdrop(false);
    }

    // attach events
    console.log('auth.js initializing event listeners');
    if (signupBtn) signupBtn.addEventListener('click', () => { console.log('signupBtn clicked'); openModal(signupModal); });
    if (loginBtn) loginBtn.addEventListener('click', () => { console.log('loginBtn clicked'); openModal(loginModal); });
    const signupCancel = document.getElementById('signup-cancel');
    const loginCancel = document.getElementById('login-cancel');
    const signupSubmit = document.getElementById('signup-submit');
    const loginSubmit = document.getElementById('login-submit');
    if (signupCancel) signupCancel.addEventListener('click', () => { console.log('signupCancel clicked'); closeModal(signupModal); });
    if (loginCancel) loginCancel.addEventListener('click', () => { console.log('loginCancel clicked'); closeModal(loginModal); });
    if (signupSubmit) signupSubmit.addEventListener('click', (e) => { console.log('signupSubmit clicked'); handleSignup(e); });
    if (loginSubmit) loginSubmit.addEventListener('click', (e) => { console.log('loginSubmit clicked'); handleLogin(e); });
    if (logoutBtn) logoutBtn.addEventListener('click', () => { console.log('logout clicked'); logout(); });

    // overlay/gating removed — no extra overlay listeners

    // close dialogs when backdrop clicked
    if (backdrop) backdrop.addEventListener('click', () => {
        closeModal(signupModal); closeModal(loginModal);
    });

    // initial UI
    updateUIForSession();
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAuth);
} else {
    initAuth();
}
