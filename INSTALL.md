# 🎉 CHATZ v2.0 - Complete Setup Instructions

## ✅ What You've Got

CHATZ has been **completely rebuilt** with a real backend server! Here's everything included:

### New Features in v2.0
✅ Full Node.js/Express backend  
✅ Real user authentication with JWT + bcrypt  
✅ Multi-user support (people can actually chat together!)  
✅ Server-side data persistence  
✅ Professional REST API  
✅ File-based JSON database  
✅ Secure password hashing  
✅ Token-based authorization  

---

## 🚀 Quick Start (Choose Your Platform)

### Windows Users

1. **Open PowerShell or Command Prompt**
   - Right-click desktop → PowerShell
   - Or press `Win + R`, type `cmd`

2. **Navigate to CHATZ folder**
   ```cmd
   cd Desktop\CHATZ
   ```

3. **Double-click `start.bat`** 
   - OR run: `npm install && npm start`

4. **Open browser to `http://localhost:5000`**

### Mac/Linux Users

1. **Open Terminal**

2. **Navigate to CHATZ**
   ```bash
   cd ~/Desktop/CHATZ
   ```

3. **Make script executable**
   ```bash
   chmod +x start.sh
   ```

4. **Run start script**
   ```bash
   ./start.sh
   ```

5. **Open browser to `http://localhost:5000`**

---

## 🎯 First Time Setup

### Step 1: Install Node.js (if not already installed)

1. Go to https://nodejs.org/
2. Download the **LTS (Recommended)** version
3. Run the installer
4. Accept all defaults
5. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### Step 2: Install Dependencies

```cmd
cd Desktop\CHATZ
npm install
```

Wait for installation to complete (1-2 minutes).

### Step 3: Start the Server

```cmd
npm start
```

You should see:
```
🚀 CHATZ Server running on http://localhost:5000
📡 API: http://localhost:5000/api
```

### Step 4: Open in Browser

- Go to `http://localhost:5000`
- You should see the CHATZ landing page
- **Create an account** and start chatting!

---

## 👥 Try Multi-User Chat

1. **First user:** Open `http://localhost:5000` in one browser
   - Create account as "Alice"

2. **Second user:** Open `http://localhost:5000` in another browser/tab
   - Create account as "Bob"

3. **Both** select #general channel

4. **Type messages** - They should appear in real-time!

---

## 📁 Project Structure

```
CHATZ/
├── server/
│   ├── server.js           ← Backend server (Express)
│   └── data/
│       ├── users.json      ← User accounts
│       ├── channels.json   ← Channels
│       ├── messages.json   ← Messages
│       └── directmessages.json ← DMs
│
├── js/
│   ├── api.js              ← NEW: API client
│   ├── auth.js             ← UPDATED: Real backend auth
│   ├── app.js              ← UPDATED: Use API instead of localStorage
│   └── chat.js
│
├── index.html
├── chat.html
├── .env                    ← Configuration
├── package.json            ← Node dependencies
├── SETUP.md               ← Full setup guide
├── README.md              ← Updated for v2.0
└── start.bat/start.sh    ← Quick start scripts
```

---

## 🔑 Key Changes from v1.0

| Feature | v1.0 | v2.0 |
|---------|------|------|
| Backend | None | Node.js/Express ✅ |
| Auth | LocalStorage | JWT + bcrypt ✅ |
| Multi-User | ❌ | ✅ Real servers! |
| Passwords | Simple hash | bcryptjs (10 rounds) ✅ |
| Data Storage | Browser | Server (JSON files) ✅ |
| Real-Time | ❌ | Polling ✅ |
| API | None | Full REST API ✅ |

---

## 🧪 Test the API

### Create Account

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"password\":\"password123\"}"
```

### Get Channels

```bash
curl http://localhost:5000/api/channels
```

---

## 📊 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/register` | POST | Create account |
| `/api/auth/login` | POST | Login |
| `/api/channels` | GET | List channels |
| `/api/channels` | POST | Create channel |
| `/api/channels/:id/messages` | GET | Get messages |
| `/api/channels/:id/messages` | POST | Send message |
| `/api/dm/:userId` | GET | Get DMs |
| `/api/dm/:userId/send` | POST | Send DM |

Full API docs → [SETUP.md](SETUP.md#-api-endpoints)

---

## 🐛 Troubleshooting

### "npm: command not found"
❌ Node.js not installed  
✅ Install from https://nodejs.org/

### "Port 5000 already in use"
❌ Another app using port 5000  
✅ Change PORT in `.env` or kill the process

### "Cannot find module"
❌ Dependencies not installed  
✅ Run `npm install`

### "Can't create account"
❌ Server not running  
✅ Check: Is `npm start` still running?  
✅ Check: `http://localhost:5000/api/health`

### "Messages not saving"
❌ Server data folder issue  
✅ Check: Is `server/data/` folder created?  
✅ Check: Server console for errors

---

## 🚢 Deploy to Production

### Option 1: Railway.app (Easiest)

```bash
# Push to GitHub first
git add .
git commit -m "CHATZ v2.0"
git push origin main

# Then at railway.app:
# 1. Connect GitHub repo
# 2. Deploy (automatic!)
```

### Option 2: Heroku

```bash
npm install -g heroku
heroku login
heroku create chatz-app
git push heroku main
```

### Option 3: DigitalOcean

1. Create droplet (Ubuntu 20.04)
2. SSH in and install Node.js
3. Clone repo
4. `npm install && npm start`
5. Use PM2 to keep running

[Full deployment guide →](SETUP.md#-deployment-options)

---

## 🔒 Security Checklist

- [ ] Change `JWT_SECRET` in `.env` for production
- [ ] Enable HTTPS
- [ ] Validate all inputs
- [ ] Add rate limiting
- [ ] Use environment variables
- [ ] Regular backups
- [ ] Monitor logs
- [ ] Update dependencies

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| [README.md](README.md) | Project overview |
| [SETUP.md](SETUP.md) | Setup & deployment |
| [FEATURES.md](FEATURES.md) | Feature guide |
| [START_HERE.md](START_HERE.md) | Quick start |
| [QUICKSTART.html](QUICKSTART.html) | Interactive tutorial |

---

## 🎓 Learning Resources

- **Express.js**: https://expressjs.com/
- **Node.js**: https://nodejs.org/
- **REST APIs**: https://restfulapi.net/
- **JWT**: https://jwt.io/
- **bcryptjs**: https://www.npmjs.com/package/bcryptjs

---

## 💡 Next Steps

1. ✅ **Start server** - `npm start`
2. ✅ **Create account** - Test registration
3. ✅ **Chat with others** - Try multi-user chat
4. ✅ **Upload images** - Test image sharing
5. ✅ **Deploy** - Put on internet
6. ✅ **Customize** - Add your own features

---

## 🤔 Common Questions

**Q: Can I run this without Node.js?**  
A: No, v2.0 requires Node.js for the backend server.

**Q: Is my data secure?**  
A: Passwords are hashed with bcrypt. Use HTTPS in production.

**Q: Can I use a real database?**  
A: Yes! Connect MongoDB or PostgreSQL in `server/server.js`.

**Q: How do I add more features?**  
A: Add endpoints in `server/server.js` and API calls in `js/api.js`.

**Q: Can multiple people chat together?**  
A: Yes! That's the whole point of v2.0 - create multiple accounts and test!

---

## 📞 Need Help?

1. Check [SETUP.md](SETUP.md)
2. Read server console output
3. Check browser console (F12)
4. Verify `http://localhost:5000/api/health`
5. Check `.env` configuration

---

## 🎉 You're Ready!

Everything is set up and ready to go. Just:

```bash
npm start
```

Then visit `http://localhost:5000` and start chatting!

---

**Made with ❤️ using Node.js, Express, and vanilla JavaScript**

**Enjoy CHATZ v2.0! 🚀**
