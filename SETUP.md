# 🚀 CHATZ v2.0 - Setup & Deployment Guide

## What's New in v2.0?

✅ **Real Backend Server** - Node.js/Express  
✅ **Database Persistence** - File-based JSON storage  
✅ **Proper Authentication** - JWT tokens + bcrypt hashing  
✅ **Real API Endpoints** - Full REST API  
✅ **Multi-User Support** - Multiple users can chat together  
✅ **Server-Side Validation** - Secure data handling  
✅ **CORS Enabled** - Work across domains  

---

## 📋 Prerequisites

Before you start, make sure you have:

1. **Node.js** (v14 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

3. **Git** (optional, for version control)
   - Download: https://git-scm.com/

4. **A code editor** (VS Code, Sublime Text, etc.)

---

## 🏃 Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
# Navigate to CHATZ folder
cd CHATZ

# Install all dependencies
npm install
```

This installs:
- Express.js (web server)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- cors (cross-origin requests)
- dotenv (environment variables)

### Step 2: Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

You should see:
```
🚀 CHATZ Server running on http://localhost:5000
📡 API: http://localhost:5000/api
```

### Step 3: Start Using CHATZ

Open your browser and go to:
```
http://localhost:5000
```

---

## 📁 Project Structure

```
CHATZ/
├── server/
│   ├── server.js              ← Main backend server
│   ├── data/
│   │   ├── users.json         ← User accounts
│   │   ├── channels.json      ← Channel list
│   │   ├── messages.json      ← Channel messages
│   │   └── directmessages.json← Direct messages
│   ├── routes/
│   ├── models/
│   └── middleware/
│
├── public/                     ← Frontend files (served by server)
├── js/
│   ├── api.js                 ← API client (new!)
│   ├── auth.js                ← Authentication (updated!)
│   ├── app.js                 ← App logic (updated!)
│   ├── chat.js                ← Chat functions
│   └── utils.js               ← Utilities
│
├── css/
├── assets/
├── index.html
├── chat.html
├── package.json               ← Dependencies (updated!)
├── .env                       ← Configuration (new!)
└── README.md
```

---

## 🔧 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login to account |
| GET | `/api/auth/me` | Get current user (protected) |

### Channels

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/channels` | Get all channels |
| POST | `/api/channels` | Create channel (protected) |

### Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/channels/:id/messages` | Get channel messages |
| POST | `/api/channels/:id/messages` | Send message (protected) |
| PUT | `/api/messages/:id` | Edit message (protected) |
| DELETE | `/api/messages/:id` | Delete message (protected) |

### Direct Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dm/:userId` | Get DM history (protected) |
| POST | `/api/dm/:userId/send` | Send DM (protected) |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users (protected) |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/:id` | Update profile (protected) |
| PUT | `/api/users/:id/status` | Update status (protected) |

---

## 🔐 Environment Variables

Edit `.env` file to configure:

```env
PORT=5000                                    # Server port
NODE_ENV=development                         # development/production
JWT_SECRET=chatz_secret_key_2024            # Change this in production!
ALLOWED_ORIGINS=*                           # CORS origins
```

**⚠️ IMPORTANT**: Change `JWT_SECRET` to something unique in production!

---

## 📊 Data Storage

All data is stored in `server/data/` as JSON files:

- **users.json** - User accounts with hashed passwords
- **channels.json** - Channel information
- **messages.json** - All channel messages
- **directmessages.json** - Direct messages between users

**Note**: This is perfect for development/learning. For production, migrate to:
- MongoDB
- PostgreSQL
- Firebase
- AWS DynamoDB

---

## 🧪 Testing the API

### Using curl (command line):

```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'

# Get channels
curl http://localhost:5000/api/channels
```

### Using Postman:

1. Download: https://www.postman.com/downloads/
2. Create new request
3. Set method to POST
4. Enter URL: `http://localhost:5000/api/auth/register`
5. Go to Body → raw → JSON
6. Enter:
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```
7. Send!

---

## 🚢 Deployment Options

### Option 1: Heroku (Free tier ending)

```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create chatz-app

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option 2: Railway.app (Recommended)

1. Go to https://railway.app
2. Connect GitHub repo
3. Deploy automatically

### Option 3: Render

1. Go to https://render.com
2. New Web Service
3. Connect Git repo
4. Deploy

### Option 4: DigitalOcean

1. Create droplet (Ubuntu 20.04)
2. SSH into server
3. Install Node.js and npm
4. Clone repo
5. `npm install && npm start`
6. Use PM2 to keep running

### Option 5: AWS EC2

1. Launch EC2 instance
2. Install Node.js
3. Clone repo
4. Use PM2 or systemd
5. Set up Nginx reverse proxy

---

## 🔍 Troubleshooting

### "npm: command not found"
- Node.js not installed
- Solution: Download and install from https://nodejs.org/

### "Port 5000 already in use"
- Another app using port 5000
- Solutions:
  ```bash
  # Kill process using port 5000
  # On Windows:
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # On Mac/Linux:
  lsof -ti:5000 | xargs kill -9
  ```
- Or change PORT in `.env`

### "Cannot find module 'express'"
- Dependencies not installed
- Solution: Run `npm install`

### "Can't create account"
- Server not running
- Check: Is `npm start` running?
- Check: `http://localhost:5000/api/health` returns status
- Check browser console (F12) for errors

### "Messages not saving"
- Check `server/data/` folder exists
- Check file permissions
- Check server logs for errors

---

## 📈 Performance Tips

1. **Use PM2 for production**
   ```bash
   npm install -g pm2
   pm2 start server/server.js
   ```

2. **Use Nginx as reverse proxy**
   - Routes requests efficiently
   - Handles SSL/HTTPS

3. **Enable caching**
   - Cache channel list
   - Cache user profiles

4. **Database optimization**
   - Migrate to real database (MongoDB, PostgreSQL)
   - Add indexes
   - Archive old messages

5. **Rate limiting**
   - Prevent spam
   - Protect API

---

## 🔒 Security Checklist

- [ ] Change JWT_SECRET in .env
- [ ] Use HTTPS in production
- [ ] Validate all inputs
- [ ] Rate limit API endpoints
- [ ] Use environment variables for secrets
- [ ] Add CORS restrictions
- [ ] Regular backups
- [ ] Monitor error logs
- [ ] Update dependencies: `npm update`
- [ ] Use strong password requirements

---

## 📚 Next Steps

1. **Customize** - Edit styling and features
2. **Test** - Thoroughly test all functionality
3. **Deploy** - Choose deployment platform
4. **Monitor** - Watch logs and performance
5. **Scale** - Add database for growth
6. **Improve** - Add new features

---

## 🤝 Contributing

Want to improve CHATZ?

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

---

## 📞 Support

Need help?

1. Check troubleshooting section
2. Review server logs: `npm start` output
3. Check browser console (F12)
4. Read API documentation above
5. Check error messages

---

## 🎓 Learning Resources

- Express.js: https://expressjs.com/
- JWT: https://jwt.io/
- bcryptjs: https://www.npmjs.com/package/bcryptjs
- REST API design: https://restfulapi.net/
- Node.js: https://nodejs.org/

---

## 📝 Version History

- **v2.0.0** - Full backend with API (Current)
  - Node.js/Express server
  - Real authentication
  - Multi-user support
  - File-based database

- **v1.0.0** - Frontend only
  - Vanilla JS
  - LocalStorage only
  - Single browser

---

**Made with ❤️ using Node.js, Express, and vanilla JavaScript**

---

## Quick Commands Reference

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Check server health
curl http://localhost:5000/api/health

# View data
cat server/data/users.json
cat server/data/messages.json

# Kill server (if stuck)
Ctrl + C
```

---

**You're all set! Happy chatting! 🎉**
