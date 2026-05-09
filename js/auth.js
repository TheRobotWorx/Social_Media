/**
 * CHATZ Authentication
 */

let currentUser = null;

async function initializeAuthState() {
    const token = localStorage.getItem('authToken');
    const savedUser = getLocalStorage('currentUser');

    if (token) {
        api.setToken(token);
        try {
            const user = await api.getCurrentUser();
            setCurrentUser(user);
            return;
        } catch (error) {
            console.warn('Saved auth token invalid:', error);
            api.clearToken();
            removeLocalStorage('currentUser');
            currentUser = null;
        }
    }

    if (savedUser && savedUser.isGuest) {
        currentUser = savedUser;
        return;
    }

    await createGuestSession();
}

async function createGuestSession() {
    try {
        const response = await api.guestLogin();
        if (response && response.user) {
            setCurrentUser(response.user);
            return response.user;
        }
    } catch (error) {
        console.warn('Guest login failed:', error);
    }

    return initializeGuestUser();
}

function setCurrentUser(user) {
    currentUser = user;
    setLocalStorage('currentUser', user);
}

function getCurrentUser() {
    if (currentUser) return currentUser;

    const savedUser = getLocalStorage('currentUser');
    if (savedUser) {
        currentUser = savedUser;
        return currentUser;
    }

    return initializeGuestUser();
}

function initializeGuestUser() {
    const guestUser = {
        id: generateId(),
        username: 'Guest_' + Math.floor(Math.random() * 10000),
        email: null,
        avatar: null,
        isGuest: true,
        createdAt: Date.now()
    };

    currentUser = guestUser;
    setLocalStorage('currentUser', guestUser);
    return guestUser;
}

async function handleSignIn(event) {
    event.preventDefault();

    const username = document.getElementById('signin-username').value.trim();
    const password = document.getElementById('signin-password').value;

    if (!username || !password) {
        showToast('Please enter username and password', 'warning');
        return;
    }

    try {
        const response = await api.login(username, password);
        setCurrentUser(response.user);

        showToast(`Welcome back, ${response.user.username}!`, 'success');
        bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
        setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
        console.error('Login error:', error);
        showToast(error.message || 'Login failed', 'danger');
    }
}

async function handleSignUp(event) {
    event.preventDefault();

    const username = document.getElementById('signup-username').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const avatarInput = document.getElementById('signup-avatar');

    if (!isValidUsername(username)) {
        showToast('Username must be 3-20 characters and may contain letters, numbers, -, and _', 'warning');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email', 'warning');
        return;
    }

    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'warning');
        return;
    }

    try {
        let avatar = null;
        if (avatarInput.files.length > 0) {
            avatar = await fileToBase64(avatarInput.files[0]);
        }

        const response = await api.register(username, email, password, avatar);
        setCurrentUser(response.user);

        showToast(`Account created successfully, ${username}!`, 'success');
        bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
        document.getElementById('signup-username').value = '';
        document.getElementById('signup-email').value = '';
        document.getElementById('signup-password').value = '';
        document.getElementById('signup-avatar').value = '';
        setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
        console.error('Registration error:', error);
        showToast(error.message || 'Registration failed', 'danger');
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        api.clearToken();
        removeLocalStorage('currentUser');
        currentUser = null;
        window.location.href = 'index.html';
    }
}

function signInWithGoogle() {
    showToast('Google sign-in is not available in browser-only mode.', 'warning');
}

function signInWithMicrosoft() {
    showToast('Microsoft sign-in is not available in browser-only mode.', 'warning');
}

function isAuthenticated() {
    const user = getCurrentUser();
    return user && !user.isGuest;
}

function requireAuth(callback) {
    const user = getCurrentUser();
    if (user.isGuest) {
        showToast('Create an account to access this feature', 'info');
        toggleAuthModal('signin');
        return;
    }

    if (typeof callback === 'function') {
        callback();
    }
}

document.addEventListener('DOMContentLoaded', initializeAuthState);
