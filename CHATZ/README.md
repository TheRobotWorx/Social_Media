# CHATZ - The Better Discord Alternative

Welcome to **CHATZ v2.0**, a modern social media platform with a **real backend server**! Chat with friends online. Create accounts, share images, and build communities.

## ✨ What's New in v2.0?

✅ **Real Backend Server** - Node.js/Express  
✅ **Real Authentication** - JWT tokens + bcrypt hashing  
✅ **Multi-User Online Chat** - Users can actually chat together!  
✅ **Database Persistence** - Data saves on server  
✅ **Full REST API** - Production-ready endpoints  
✅ **No More LocalStorage** - Real server-side storage  

## 🚀 Features

### Core Features
- ✨ **Account Creation** - Create accounts and login
- 👤 **Real User Profiles** - Avatar uploads and profiles
- 💬 **Real-Time Messaging** - Chat with other users online
- 🖼️ **Image Sharing** - Upload and share pictures
- 📱 **Responsive Design** - Works on all devices
- 🎨 **Beautiful UI** - Modern dark theme
- ⚡ **Lightning Fast** - Optimized backend

### Channel Features
- Create new channels for different topics
- Default channels: general, random, announcements
- Channel descriptions
- Real-time message updates

### Direct Messaging
- Start direct conversations with other users
- 1-on-1 messaging
- Message history

### User Features
- User profiles with avatars
- Online/offline status
- Member lists
- User authentication (optional)

### Message Features
- Text messaging
- Image uploads
- Message timestamps
- Edit and delete messages (for your own messages)
- Emoji support
- Text formatting (bold, italic)
- Message reactions
- Reply to messages

## 📁 Project Structure

```
CHATZ/
├── index.html              # Landing page
├── chat.html               # Main chat interface
├── css/
│   ├── landing.css         # Landing page styles
│   └── style.css           # Chat page styles
├── js/
│   ├── utils.js            # Utility functions
│   ├── auth.js             # Authentication logic
│   ├── app.js              # Main app logic
│   └── chat.js             # Chat-specific functions
├── assets/
│   ├── images/             # Image assets
│   └── uploads/            # User uploaded files
├── README.md               # This file
└── .gitignore              # Git ignore file
```

## 🛠️ Technologies Used

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- Bootstrap 5, Font Awesome
- Vanilla JS (no frameworks)

**Backend:**
- Node.js + Express.js
- bcryptjs (password hashing)
- JSON Web Tokens (JWT)
- File-based storage (JSON)
Node.js v14+ ([Download](https://nodejs.org/))
- npm (comes with Node.js)

### Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/CHATZ.git
   cd CHATZ
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Server**
   ```bash
   # Development mode (auto-reload)
   npm run dev
   
   # Or production mode
   npm start
   ```

4. **Open in Browser**
   - Go to `http://localhost:5000`
   - Create an account
   - Start chatting!

### Quick Start Scripts

**Windows:**
```bash
start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```
     python -m SimpleHTTPServer 8000
    Creating an Account
1. Click "Sign In to Account"
2. Click "Create one" 
3. Fill in username, email, password
4. Optionally upload a profile picture
5. Click "Create Account"
6. You're now logged in!

### Chatting with Others
1. Select a channel from the left sidebar
2. Type your message
3. Press Enter to send
4. Messages appear in real-time for all users

### Sharing Images
1. Click the 📎 paperclip icon
2. Select an image from your computer
3. Add an optional caption
4. Click send

### Direct Messaging
1. Click + in the "DIRECT MESSAGES" section
2. Start a private conversation
3. Your messages are saved

### Managing Messages
- **Edit**: Hover over your message and click edit
- **Delete**: Hover over your message and click delete
- **React**: Hover over any message and add emoji reactions
- **Reply**: Click reply on any message to respond

### Creating Channels
1. Click the + button next to "CHANNELS"
2. Enter channel name and description
3. Click "Create"
4. New channel appears in your sidebar

## 💾 Data Storage

All data is stored locally in your browser using the **LocalStorage API**:
- User accounts (encrypted passwords)
- Channel list
- Message history
- Direct messages
- User profiles with avatars (base64 encoded)

**Note:** Data persists within the same browser. Clearing browser data will delete everything.

## 🔐 Security Notes

⚠️ **Important**: This is a demo application. For production use:
- Implement proper password hashing (bcrypt, argon2)
- Move to a real backend (Node.js, Python, etc.)
Data is stored on the **server** in JSON files:

- `server/data/users.json` - User accounts (passwords hashed with bcrypt)
- `server/data/channels.json` - Channel information
- `server/data/messages.json` - All channel messages
- `server/data/directmessages.json` - Direct messages

For📖 Documentation

- **[SETUP.md](SETUP.md)** - Complete setup and deployment guide
- **[FEATURES.md](FEATURES.md)** - Detailed feature guide
- **[QUICKSTART.html](QUICKSTART.html)** - Interactive tutorial
- **[START_HERE.md](START_HERE.md)** - Project overview

## 🚀 Deployment

### Quick Deployment Options

1. **Railway.app** (Recommended)
   - Connect GitHub repo
   - Auto-deploys on push

2. **Heroku**
   - `heroku create chatz-app`
   - `git push heroku main`

3. **Render**
   - Connect GitHub
   - Deploy button

4. **DigitalOcean, AWS, Netlify**
   - See [SETUP.md](SETUP.md) for details

[Full deployment guide →](SETUP.md#-deployment-options)
- `POST /api/dm/:userId/send` - Send DM

See [SETUP.md](SETUP.md) for full API documentation
### Add More Default Channels
Edit `js/app.js` in the `getAllChannels()` function:
```javascript
return getLocalStorage('channels') || [
    { id: 'general', name: 'general', description: 'General discussion' },
    { id: 'your-channel', name: 'your-channel', description: 'Your description' },
    // Add more here
];
```

### Modify UI Elements
All HTML elements are in `index.html` and `chat.html`. Feel free to customize!

## 📊 Features to Implement
for real-time updates
- [ ] Voice and video calling
- [ ] MongoDB/PostgreSQL database
- [ ] User following system
- [ ] Message search
- [ ] Custom themes
- [ ] Notifications
- [ ] User roles and permissions
- [ ] Message threading
- [ ] Emoji reactions
- [ ] User banning
- [ ] Spam detection
- [ ] Admin dashboard
- [ ] Analytics

## 🐛 Known Limitations

- ⚠️ **File-based Storage**: Use real database for production
- ⚠️ **No Real-Time Updates**: Currently polling-based
- ⚠️ **Single Server Instance**: Need load balancing for scale
- ⚠️ **Basic Error Handling**: Can be improvts (~5-10MB)
- ⚠️ **No Real Backend**: This is a frontend-only demo
- ⚠️ **No User Verification**: Emails are not verified
📞 Support & Documentation

- 📖 [SETUP.md](SETUP.md) - Setup and deployment guide
- ✨ [FEATURES.md](FEATURES.md) - Feature reference
- 🚀 [START_HERE.md](START_HERE.md) - Getting started
- 💬 [GitHub Issues](https://github.com/yourusername/CHATZ/issues) - Report bugs

## 🏆 What You Can Do

1. **Learn** - Study Node.js, Express, REST APIs
2. **Deploy** - Make it live on the internet
3. **Customize** - Add your own features
4. **Scale** - Add database and real-time updates
5. **Teach** - Use as learning resource

---

## 📝 Version History

- **v2.0.0** - Full backend server (Current)
  - Node.js/Express
  - JWT authentication
  - Real database
  - Multi-user support

- **v1.0.0** - Frontend only
  - Vanilla JS
  - LocalStorage only

---

**Made with ❤️ using Node.js, Express, and vanilla
**Made with 💜 using vanilla HTML, CSS & JavaScript**

Enjoy CHATZ! 🎉
