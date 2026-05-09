// Utility Functions

/**
 * Store data in localStorage
 */
function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('LocalStorage error:', e);
    }
}

/**
 * Get data from localStorage
 */
function getLocalStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (e) {
        console.error('LocalStorage error:', e);
        return null;
    }
}

/**
 * Remove data from localStorage
 */
function removeLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (e) {
        console.error('LocalStorage error:', e);
    }
}

/**
 * Generate unique ID
 */
function generateId() {
    return 'id_' + Math.random().toString(36).substr(2, 9) + Date.now();
}

/**
 * Format timestamp
 */
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // Less than a minute
    if (diff < 60000) {
        return 'now';
    }
    
    // Less than an hour
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
    }
    
    // Less than a day
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}h ago`;
    }
    
    // Format as time
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Format date for display
 */
function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    const toastContainer = document.createElement('div');
    toastContainer.className = 'position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '11';
    toastContainer.innerHTML = toastHtml;
    
    document.body.appendChild(toastContainer);
    
    const toastElement = toastContainer.querySelector('.toast');
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    setTimeout(() => toastContainer.remove(), 5000);
}

/**
 * Validate email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate username
 */
function isValidUsername(username) {
    return username.length >= 3 && username.length <= 20 && /^[a-zA-Z0-9_-]+$/.test(username);
}

/**
 * Convert file to base64
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Get initials from name
 */
function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

/**
 * Check if user is online
 */
function isUserOnline(userId) {
    const users = getLocalStorage('users') || [];
    const user = users.find(u => u.id === userId);
    return user ? user.online : false;
}

/**
 * Get user by ID
 */
function getUserById(userId) {
    const users = getLocalStorage('users') || [];
    return users.find(u => u.id === userId);
}

/**
 * Get all users
 */
function getAllUsers() {
    return getLocalStorage('users') || [];
}

/**
 * Get all messages in a channel
 */
function getChannelMessages(channelId) {
    const messages = getLocalStorage('messages') || [];
    return messages.filter(msg => msg.channelId === channelId).sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Get all channels
 */
function getAllChannels() {
    return getLocalStorage('channels') || [
        { id: 'general', name: 'general', description: 'General discussion' },
        { id: 'random', name: 'random', description: 'Random stuff' },
        { id: 'announcements', name: 'announcements', description: 'Important announcements' }
    ];
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Get color for user avatar
 */
function getUserAvatarColor(userId) {
    const colors = [
        '#5865F2', '#57F287', '#EB459E', '#FFA500', '#00D4FF', '#FF6B6B'
    ];
    return colors[userId.charCodeAt(0) % colors.length];
}

/**
 * Highlight mentions in text
 */
function highlightMentions(text) {
    const mentionRegex = /@(\w+)/g;
    return text.replace(mentionRegex, '<span class="mention">@$1</span>');
}

/**
 * Parse hashtags in text
 */
function parseHashtags(text) {
    const hashtagRegex = /#(\w+)/g;
    return text.replace(hashtagRegex, '<span class="hashtag">#$1</span>');
}
