/**
 * CHATZ Local Storage API
 * Browser-only mode without Node.js backend.
 */

class ChatzAPI {
    constructor() {
        this.token = localStorage.getItem('authToken');
        this.ensureLocalStorageDefaults();
    }

    ensureLocalStorageDefaults() {
        if (!getLocalStorage('users')) {
            setLocalStorage('users', []);
        }
        if (!getLocalStorage('channels')) {
            setLocalStorage('channels', [
                { id: 'general', name: 'general', description: 'General discussion', createdAt: Date.now() },
                { id: 'random', name: 'random', description: 'Random stuff', createdAt: Date.now() },
                { id: 'announcements', name: 'announcements', description: 'Important announcements', createdAt: Date.now() }
            ]);
        }
        if (!getLocalStorage('messages')) {
            setLocalStorage('messages', []);
        }
        if (!getLocalStorage('directmessages')) {
            setLocalStorage('directmessages', []);
        }
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('authToken', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('authToken');
    }

    async register(username, email, password, avatar = null) {
        const users = getLocalStorage('users') || [];

        if (users.find(u => u.username === username)) {
            throw new Error('Username already exists');
        }
        if (users.find(u => u.email === email)) {
            throw new Error('Email already registered');
        }

        const userId = 'user_' + Date.now();
        const user = {
            id: userId,
            username,
            email,
            password,
            avatar: avatar || null,
            about: '',
            status: 'Ready to chat',
            createdAt: Date.now(),
            online: true,
            isGuest: false
        };

        users.push(user);
        setLocalStorage('users', users);

        const token = 'local_' + Date.now();
        this.setToken(token);
        const safeUser = { id: user.id, username: user.username, email: user.email, avatar: user.avatar, about: user.about, status: user.status, createdAt: user.createdAt, isGuest: false };
        setLocalStorage('currentUser', safeUser);

        return {
            message: 'Account created successfully',
            token,
            user: safeUser
        };
    }

    async login(username, password) {
        const users = getLocalStorage('users') || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (!user) {
            throw new Error('Invalid credentials');
        }

        user.online = true;
        setLocalStorage('users', users);

        const token = 'local_' + Date.now();
        this.setToken(token);
        const safeUser = { id: user.id, username: user.username, email: user.email, avatar: user.avatar, about: user.about || '', status: user.status || 'Ready to chat', createdAt: user.createdAt, isGuest: false };
        setLocalStorage('currentUser', safeUser);

        return {
            message: 'Login successful',
            token,
            user: safeUser
        };
    }

    async guestLogin() {
        const users = getLocalStorage('users') || [];
        const guestName = `Guest_${Math.floor(Math.random() * 9000 + 1000)}`;
        let username = guestName;
        let suffix = 1;
        while (users.find(u => u.username === username)) {
            username = `${guestName}_${suffix++}`;
        }

        const userId = 'user_' + Date.now();
        const user = {
            id: userId,
            username,
            email: null,
            password: null,
            avatar: null,
            about: '',
            status: 'Ready to chat',
            createdAt: Date.now(),
            online: true,
            isGuest: true
        };

        users.push(user);
        setLocalStorage('users', users);

        const token = 'local_' + Date.now();
        this.setToken(token);
        const safeUser = { id: user.id, username: user.username, email: user.email, avatar: user.avatar, about: user.about, status: user.status, createdAt: user.createdAt, isGuest: true };
        setLocalStorage('currentUser', safeUser);

        return {
            message: 'Guest session created',
            token,
            user: safeUser
        };
    }

    async getCurrentUser() {
        const user = getLocalStorage('currentUser');
        if (!user) {
            throw new Error('No authenticated user');
        }
        return user;
    }

    async getChannels() {
        return getLocalStorage('channels') || [];
    }

    async createChannel(name, description = '') {
        const channels = getLocalStorage('channels') || [];
        if (channels.find(c => c.name === name)) {
            throw new Error('Channel already exists');
        }

        const channel = {
            id: 'ch_' + Date.now(),
            name,
            description: description || '',
            createdAt: Date.now(),
            createdBy: getLocalStorage('currentUser')?.id || 'unknown'
        };

        channels.push(channel);
        setLocalStorage('channels', channels);
        return channel;
    }

    async getChannelMessages(channelId) {
        const messages = getLocalStorage('messages') || [];
        return messages.filter(m => m.channelId === channelId).sort((a, b) => a.timestamp - b.timestamp);
    }

    async sendChannelMessage(channelId, text, image = null) {
        if (!text && !image) {
            throw new Error('Message or image required');
        }

        const currentUser = getLocalStorage('currentUser');
        if (!currentUser) {
            throw new Error('User not authenticated');
        }

        const messages = getLocalStorage('messages') || [];
        const message = {
            id: 'msg_' + Date.now(),
            channelId,
            senderId: currentUser.id,
            senderName: currentUser.username,
            senderAvatar: currentUser.avatar,
            text: text || '',
            image: image || null,
            timestamp: Date.now(),
            edited: false,
            editedAt: null
        };

        messages.push(message);
        setLocalStorage('messages', messages);
        return message;
    }

    async editMessage(messageId, text) {
        const messages = getLocalStorage('messages') || [];
        const message = messages.find(m => m.id === messageId);
        if (!message) {
            throw new Error('Message not found');
        }

        const currentUser = getLocalStorage('currentUser');
        if (message.senderId !== currentUser?.id) {
            throw new Error('Can only edit your own messages');
        }

        message.text = text;
        message.edited = true;
        message.editedAt = Date.now();
        setLocalStorage('messages', messages);
        return message;
    }

    async deleteMessage(messageId) {
        const messages = getLocalStorage('messages') || [];
        const index = messages.findIndex(m => m.id === messageId);
        if (index === -1) {
            throw new Error('Message not found');
        }

        const currentUser = getLocalStorage('currentUser');
        if (messages[index].senderId !== currentUser?.id) {
            throw new Error('Can only delete your own messages');
        }

        messages.splice(index, 1);
        setLocalStorage('messages', messages);
        return { message: 'Message deleted' };
    }

    async getDirectMessages(userId) {
        const directMessages = getLocalStorage('directmessages') || [];
        const currentUser = getLocalStorage('currentUser');
        return directMessages
            .filter(m => (m.senderId === currentUser?.id && m.recipientId === userId) || (m.senderId === userId && m.recipientId === currentUser?.id))
            .sort((a, b) => a.timestamp - b.timestamp);
    }

    async sendDirectMessage(userId, text, image = null) {
        if (!text && !image) {
            throw new Error('Message or image required');
        }

        const currentUser = getLocalStorage('currentUser');
        const users = getLocalStorage('users') || [];
        const recipient = users.find(u => u.id === userId);
        if (!currentUser || !recipient) {
            throw new Error('User not found');
        }

        const directMessages = getLocalStorage('directmessages') || [];
        const message = {
            id: 'dm_' + Date.now(),
            senderId: currentUser.id,
            senderName: currentUser.username,
            senderAvatar: currentUser.avatar,
            recipientId: userId,
            text: text || '',
            image: image || null,
            timestamp: Date.now(),
            read: false
        };

        directMessages.push(message);
        setLocalStorage('directmessages', directMessages);
        return message;
    }

    async getUsers() {
        const users = getLocalStorage('users') || [];
        return users.map(u => ({ id: u.id, username: u.username, avatar: u.avatar, online: u.online }));
    }

    async getUser(userId) {
        const users = getLocalStorage('users') || [];
        const user = users.find(u => u.id === userId);
        if (!user) {
            throw new Error('User not found');
        }
        return { id: user.id, username: user.username, avatar: user.avatar, createdAt: user.createdAt, online: user.online };
    }

    async updateUser(userId, username = null, avatar = null, status = null, about = null) {
        const users = getLocalStorage('users') || [];
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            throw new Error('User not found');
        }

        if (username) {
            if (users.find(u => u.username === username && u.id !== userId)) {
                throw new Error('Username already taken');
            }
            users[userIndex].username = username;
        }

        if (avatar) {
            users[userIndex].avatar = avatar;
        }

        if (status !== null) {
            users[userIndex].status = status;
        }

        if (about !== null) {
            users[userIndex].about = about;
        }

        setLocalStorage('users', users);
        const currentUser = getLocalStorage('currentUser');
        if (currentUser && currentUser.id === userId) {
            currentUser.username = users[userIndex].username;
            currentUser.avatar = users[userIndex].avatar;
            currentUser.status = users[userIndex].status;
            currentUser.about = users[userIndex].about;
            setLocalStorage('currentUser', currentUser);
        }

        return {
            id: users[userIndex].id,
            username: users[userIndex].username,
            avatar: users[userIndex].avatar,
            status: users[userIndex].status,
            about: users[userIndex].about,
            email: users[userIndex].email
        };
    }

    async updateUserStatus(userId, online) {
        const users = getLocalStorage('users') || [];
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            throw new Error('User not found');
        }

        users[userIndex].online = online;
        setLocalStorage('users', users);
        return { online };
    }

    async checkHealth() {
        return { status: 'Local CHATZ is ready' };
    }
}

const api = new ChatzAPI();

document.addEventListener('DOMContentLoaded', () => {
    api.checkHealth()
        .then(data => console.log('✅ Local CHATZ ready:', data))
        .catch(err => console.warn('⚠️ Local CHATZ error:', err.message));
});
