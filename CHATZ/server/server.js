require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const MicrosoftStrategy = require('passport-microsoft').Strategy;

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'chatz_secret_key_2024';
const ROOT_DIR = path.join(__dirname, '..');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID || '';
const MICROSOFT_CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET || '';
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || '*';

app.use(cors({
    origin: ALLOWED_ORIGINS === '*' ? '*' : ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(passport.initialize());
app.use(express.static(ROOT_DIR));

// Block access to sensitive files
app.use((req, res, next) => {
    const forbidden = ['.env', '.env.example', 'package.json', 'package-lock.json', 'yarn.lock', '.git'];
    if (forbidden.some(filename => req.path.includes(filename))) {
        return res.status(404).end();
    }
    next();
});

// Data directory
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize data files
function initializeDataFiles() {
    const files = {
        'users.json': [],
        'channels.json': [
            { id: 'general', name: 'general', description: 'General discussion', createdAt: Date.now() },
            { id: 'random', name: 'random', description: 'Random stuff', createdAt: Date.now() },
            { id: 'announcements', name: 'announcements', description: 'Important announcements', createdAt: Date.now() }
        ],
        'messages.json': [],
        'directmessages.json': []
    };

    Object.entries(files).forEach(([filename, defaultData]) => {
        const filepath = path.join(dataDir, filename);
        if (!fs.existsSync(filepath)) {
            fs.writeFileSync(filepath, JSON.stringify(defaultData, null, 2));
        }
    });
}

initializeDataFiles();

// OAuth helpers and Passport configuration
function getEmailFromProfile(profile, provider) {
    if (profile.emails && profile.emails.length > 0) {
        return profile.emails[0].value;
    }
    return `${provider}.${profile.id}@noemail.chatz`;
}

function normalizeUsername(username) {
    if (!username) return '';
    return username.toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

function findOrCreateOAuthUser(profile, provider) {
    const email = getEmailFromProfile(profile, provider);
    const users = readData('users.json');
    let user = users.find(u => u.email === email || (u.oauthProvider === provider && u.oauthId === profile.id));

    if (user) {
        user.online = true;
        writeData('users.json', users);
        return user;
    }

    let baseName = normalizeUsername(profile.displayName || profile.username || `${provider}_${profile.id}`);
    if (!baseName) {
        baseName = `${provider}_${profile.id}`;
    }

    let username = baseName;
    let suffix = 1;
    while (users.find(u => u.username === username)) {
        username = `${baseName}${suffix++}`;
    }

    const userId = 'user_' + Date.now();
    user = {
        id: userId,
        username,
        email,
        password: null,
        avatar: profile.photos && profile.photos.length > 0 ? profile.photos[0].value : null,
        oauthProvider: provider,
        oauthId: profile.id,
        createdAt: Date.now(),
        online: true
    };

    users.push(user);
    writeData('users.json', users);
    return user;
}

if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: '/auth/google/callback'
    }, (accessToken, refreshToken, profile, done) => {
        try {
            const user = findOrCreateOAuthUser(profile, 'google');
            done(null, user);
        } catch (error) {
            done(error);
        }
    }));
}

if (MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET) {
    passport.use(new MicrosoftStrategy({
        clientID: MICROSOFT_CLIENT_ID,
        clientSecret: MICROSOFT_CLIENT_SECRET,
        callbackURL: '/auth/microsoft/callback'
    }, (accessToken, refreshToken, profile, done) => {
        try {
            const user = findOrCreateOAuthUser(profile, 'microsoft');
            done(null, user);
        } catch (error) {
            done(error);
        }
    }));
}

// Helper functions to read/write data
function readData(filename) {
    const filepath = path.join(dataDir, filename);
    try {
        return JSON.parse(fs.readFileSync(filepath, 'utf8'));
    } catch (err) {
        return filename === 'channels.json' ? [] : [];
    }
}

function writeData(filename, data) {
    const filepath = path.join(dataDir, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// Middleware: Verify JWT token
function verifyToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.id;
        req.username = decoded.username;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', (req, res) => {
    try {
        const { username, email, password, avatar } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (username.length < 3 || username.length > 20) {
            return res.status(400).json({ error: 'Username must be 3-20 characters' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if user exists
        const users = readData('users.json');
        if (users.find(u => u.username === username)) {
            return res.status(409).json({ error: 'Username already exists' });
        }

        if (users.find(u => u.email === email)) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = bcrypt.hashSync(password, 10);

        // Create user
        const userId = 'user_' + Date.now();
        const newUser = {
            id: userId,
            username,
            email,
            password: hashedPassword,
            avatar: avatar || null,
            createdAt: Date.now(),
            online: true
        };

        users.push(newUser);
        writeData('users.json', users);

        // Create token
        const token = jwt.sign({ id: userId, username }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            message: 'Account created successfully',
            token,
            user: {
                id: userId,
                username,
                email,
                avatar: newUser.avatar,
                createdAt: Date.now()
            }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
app.post('/api/auth/login', (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const users = readData('users.json');
        const user = users.find(u => u.username === username);

        if (!user || !user.password || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        user.online = true;
        user.lastLogin = Date.now();
        const userIndex = users.findIndex(u => u.id === user.id);
        users[userIndex] = user;
        writeData('users.json', users);

        const token = jwt.sign({ id: user.id, username: user.username, isGuest: false }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                createdAt: user.createdAt,
                isGuest: false
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Guest login
app.post('/api/auth/guest', (req, res) => {
    try {
        const users = readData('users.json');
        const guestName = `Guest_${Math.floor(Math.random() * 9000 + 1000)}`;
        let username = guestName;
        let suffix = 1;

        while (users.find(u => u.username === username)) {
            username = `${guestName}_${suffix++}`;
        }

        const userId = 'user_' + Date.now();
        const guestUser = {
            id: userId,
            username,
            email: null,
            password: null,
            avatar: null,
            isGuest: true,
            createdAt: Date.now(),
            online: true
        };

        users.push(guestUser);
        writeData('users.json', users);

        const token = jwt.sign({ id: userId, username, isGuest: true }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: 'Guest session created',
            token,
            user: {
                id: userId,
                username,
                email: null,
                avatar: null,
                createdAt: guestUser.createdAt,
                isGuest: true
            }
        });
    } catch (err) {
        console.error('Guest login error:', err);
        res.status(500).json({ error: 'Guest login failed' });
    }
});

// OAuth routes
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
    app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
    app.get('/auth/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/auth/error' }), (req, res) => {
        const token = jwt.sign({ id: req.user.id, username: req.user.username, isGuest: false }, JWT_SECRET, { expiresIn: '7d' });
        res.redirect(`/auth/success?token=${encodeURIComponent(token)}`);
    });
} else {
    app.get('/auth/google', (req, res) => res.status(501).send('Google OAuth is not configured.'));
}

if (MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET) {
    app.get('/auth/microsoft', passport.authenticate('microsoft', { scope: ['user.read'] }));
    app.get('/auth/microsoft/callback', passport.authenticate('microsoft', { session: false, failureRedirect: '/auth/error' }), (req, res) => {
        const token = jwt.sign({ id: req.user.id, username: req.user.username, isGuest: false }, JWT_SECRET, { expiresIn: '7d' });
        res.redirect(`/auth/success?token=${encodeURIComponent(token)}`);
    });
} else {
    app.get('/auth/microsoft', (req, res) => res.status(501).send('Microsoft OAuth is not configured.'));
}

app.get('/auth/success', (req, res) => {
    const token = req.query.token;
    res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>CHATZ OAuth Redirect</title></head><body><script>if (window.location.search) { const params = new URLSearchParams(window.location.search); const token = params.get('token'); if (token) { localStorage.setItem('authToken', token); window.location.href = '/chat.html'; } else { window.location.href = '/'; } } else { window.location.href = '/'; }</script></body></html>`);
});

app.get('/auth/error', (req, res) => {
    res.send('<h3>Authentication failed. Please try again.</h3><p><a href="/">Return to home</a></p>');
});

// Get current user
app.get('/api/auth/me', verifyToken, (req, res) => {
    try {
        const users = readData('users.json');
        const user = users.find(u => u.id === req.userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            createdAt: user.createdAt,
            online: user.online
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to get user' });
    }
});

// ==================== CHANNEL ROUTES ====================

// Get all channels
app.get('/api/channels', (req, res) => {
    try {
        const channels = readData('channels.json');
        res.json(channels);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get channels' });
    }
});

// Create channel
app.post('/api/channels', verifyToken, (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Channel name required' });
        }

        const channels = readData('channels.json');
        if (channels.find(c => c.name === name)) {
            return res.status(409).json({ error: 'Channel already exists' });
        }

        const channelId = 'ch_' + Date.now();
        const newChannel = {
            id: channelId,
            name,
            description: description || '',
            createdAt: Date.now(),
            createdBy: req.userId
        };

        channels.push(newChannel);
        writeData('channels.json', channels);

        res.status(201).json(newChannel);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create channel' });
    }
});

// ==================== MESSAGE ROUTES ====================

// Get channel messages
app.get('/api/channels/:channelId/messages', (req, res) => {
    try {
        const { channelId } = req.params;
        const messages = readData('messages.json');
        const channelMessages = messages
            .filter(m => m.channelId === channelId)
            .sort((a, b) => a.timestamp - b.timestamp);

        res.json(channelMessages);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get messages' });
    }
});

// Send message to channel
app.post('/api/channels/:channelId/messages', verifyToken, (req, res) => {
    try {
        const { channelId } = req.params;
        const { text, image } = req.body;

        if (!text && !image) {
            return res.status(400).json({ error: 'Message or image required' });
        }

        const users = readData('users.json');
        const sender = users.find(u => u.id === req.userId);

        if (!sender) {
            return res.status(404).json({ error: 'User not found' });
        }

        const messageId = 'msg_' + Date.now();
        const newMessage = {
            id: messageId,
            channelId,
            senderId: req.userId,
            senderName: sender.username,
            senderAvatar: sender.avatar,
            text: text || '',
            image: image || null,
            timestamp: Date.now(),
            edited: false,
            editedAt: null
        };

        const messages = readData('messages.json');
        messages.push(newMessage);
        writeData('messages.json', messages);

        res.status(201).json(newMessage);
    } catch (err) {
        console.error('Message error:', err);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Edit message
app.put('/api/messages/:messageId', verifyToken, (req, res) => {
    try {
        const { messageId } = req.params;
        const { text } = req.body;

        const messages = readData('messages.json');
        const messageIndex = messages.findIndex(m => m.id === messageId);

        if (messageIndex === -1) {
            return res.status(404).json({ error: 'Message not found' });
        }

        const message = messages[messageIndex];
        if (message.senderId !== req.userId) {
            return res.status(403).json({ error: 'Can only edit your own messages' });
        }

        message.text = text;
        message.edited = true;
        message.editedAt = Date.now();
        messages[messageIndex] = message;
        writeData('messages.json', messages);

        res.json(message);
    } catch (err) {
        res.status(500).json({ error: 'Failed to edit message' });
    }
});

// Delete message
app.delete('/api/messages/:messageId', verifyToken, (req, res) => {
    try {
        const { messageId } = req.params;
        const messages = readData('messages.json');
        const messageIndex = messages.findIndex(m => m.id === messageId);

        if (messageIndex === -1) {
            return res.status(404).json({ error: 'Message not found' });
        }

        const message = messages[messageIndex];
        if (message.senderId !== req.userId) {
            return res.status(403).json({ error: 'Can only delete your own messages' });
        }

        messages.splice(messageIndex, 1);
        writeData('messages.json', messages);

        res.json({ message: 'Message deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete message' });
    }
});

// ==================== DIRECT MESSAGE ROUTES ====================

// Get direct messages
app.get('/api/dm/:userId', verifyToken, (req, res) => {
    try {
        const { userId } = req.params;
        const directMessages = readData('directmessages.json');
        
        const dms = directMessages
            .filter(m => 
                (m.senderId === req.userId && m.recipientId === userId) ||
                (m.senderId === userId && m.recipientId === req.userId)
            )
            .sort((a, b) => a.timestamp - b.timestamp);

        res.json(dms);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get messages' });
    }
});

// Send direct message
app.post('/api/dm/:userId/send', verifyToken, (req, res) => {
    try {
        const { userId } = req.params;
        const { text, image } = req.body;

        if (!text && !image) {
            return res.status(400).json({ error: 'Message or image required' });
        }

        const users = readData('users.json');
        const sender = users.find(u => u.id === req.userId);
        const recipient = users.find(u => u.id === userId);

        if (!sender || !recipient) {
            return res.status(404).json({ error: 'User not found' });
        }

        const messageId = 'dm_' + Date.now();
        const newMessage = {
            id: messageId,
            senderId: req.userId,
            senderName: sender.username,
            senderAvatar: sender.avatar,
            recipientId: userId,
            text: text || '',
            image: image || null,
            timestamp: Date.now(),
            read: false
        };

        const directMessages = readData('directmessages.json');
        directMessages.push(newMessage);
        writeData('directmessages.json', directMessages);

        res.status(201).json(newMessage);
    } catch (err) {
        console.error('DM error:', err);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// ==================== USER ROUTES ====================

// Get all users (for DM listing)
app.get('/api/users', verifyToken, (req, res) => {
    try {
        const users = readData('users.json');
        const userList = users
            .filter(u => u.id !== req.userId)
            .map(u => ({
                id: u.id,
                username: u.username,
                avatar: u.avatar,
                online: u.online
            }));

        res.json(userList);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get users' });
    }
});

// Get user profile
app.get('/api/users/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const users = readData('users.json');
        const user = users.find(u => u.id === userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            createdAt: user.createdAt,
            online: user.online
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to get user' });
    }
});

// Update user profile
app.put('/api/users/:userId', verifyToken, (req, res) => {
    try {
        if (req.userId !== req.params.userId) {
            return res.status(403).json({ error: 'Can only update your own profile' });
        }

        const { username, avatar } = req.body;
        const users = readData('users.json');
        const userIndex = users.findIndex(u => u.id === req.userId);

        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[userIndex];
        if (username && username !== user.username) {
            if (users.find(u => u.username === username)) {
                return res.status(409).json({ error: 'Username already taken' });
            }
            user.username = username;
        }

        if (avatar) {
            user.avatar = avatar;
        }

        users[userIndex] = user;
        writeData('users.json', users);

        res.json({
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            email: user.email
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// ==================== STATUS ROUTES ====================

// Update user online status
app.put('/api/users/:userId/status', verifyToken, (req, res) => {
    try {
        if (req.userId !== req.params.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const { online } = req.body;
        const users = readData('users.json');
        const userIndex = users.findIndex(u => u.id === req.userId);

        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found' });
        }

        users[userIndex].online = online;
        writeData('users.json', users);

        res.json({ online: users[userIndex].online });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update status' });
    }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
    res.json({ status: 'CHATZ Server is running!', timestamp: new Date().toISOString() });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

// Handle 404
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 CHATZ Server running on http://localhost:${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
});

module.exports = app;
