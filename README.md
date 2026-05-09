# CHATZ - Static Social Chat for GitHub Pages

CHATZ is now optimized as a static chat demo that works beautifully on **GitHub Pages** and in any modern browser.

## ✨ Why this version is better

- ✅ No Node.js server required
- ✅ Fully functional chat UI using browser `localStorage`
- ✅ Profile editing with avatar, status, and bio
- ✅ Channels and direct messaging
- ✅ Image sharing and rich chat UI
- ✅ Deploy easily to GitHub Pages

## 🚀 What’s included

### Core features
- Group channels with channel creation
- Private direct messages
- Profile editing panel
- Image attachments in chat
- Dark, modern interface
- LocalStorage persistence for users, channels, and messages

### Static hosting perks
- Deploy directly on GitHub Pages
- No server backend needed for the demo
- Works by opening `index.html` locally or on a static host
- Ideal for portfolios and demos

## 📁 Project structure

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
│   ├── api.js              # LocalStorage chat API
│   ├── app.js              # Main chat experience
│   └── chat.js             # Chat helpers and UI improvements
├── assets/
│   ├── images/             # Static assets
├── .github/                # GitHub Pages deployment workflow
├── README.md               # This file
└── .gitignore              # Git ignore rules
```

## 🧪 Run locally

1. Open `index.html` in your browser.
2. Click **Start Chatting Now**.
3. Use guest mode or create a profile.

> Tip: If your browser blocks local file requests, you can use a simple static server like Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## 💡 GitHub Pages setup

### Manual setup
1. Push this repository to GitHub.
2. Go to **Settings > Pages**.
3. Choose the branch `main` and folder `/ (root)`.
4. Save and wait for the site to publish.

Your site will be available at `https://<your-username>.github.io/<repo-name>/`.

### Automatic deployment with GitHub Actions
This repo includes a workflow in `.github/workflows/pages.yml` that deploys the site automatically from the `main` branch.

### Recommended GitHub Pages setup
- Branch: `main`
- Folder: `/ (root)`
- Build: none (static site)

## ⚙️ How to use CHATZ

### Create an account
1. Open the site and click **Sign In to Account**.
2. Switch to the **Create Account** tab.
3. Enter a username, email, and password.
4. Upload an avatar if you want.
5. Save and jump into chat.

### Edit your profile
- Click **Profile** in the top menu.
- Update your display name, status, and about info.
- Upload a new avatar.
- Save changes in the modal.

### Send messages
- Choose a channel or DM a user.
- Type your message and press **Enter**.
- Add an image using the paperclip icon.

## 📦 Local data storage

CHATZ stores chat data in your browser using `localStorage`:
- Users and profiles
- Channel list
- Messages in each channel
- Direct messages
- Uploaded images (base64)

> Note: clearing browser data will erase chat history.

## 🛠️ Customize the app

### Add new feature cards
Edit `index.html` and `css/landing.css`.

### Modify the chat UI
Update `chat.html`, `css/style.css`, and `js/app.js`.

### Change local storage defaults
Edit `js/api.js` to adjust initial channels, default status text, or user defaults.

## 🍾 Deployment checklist

- [ ] Push repo to GitHub
- [ ] Configure Pages on `main` branch
- [ ] Enable GitHub Pages action if desired
- [ ] Open `index.html` or deployed URL

## 📌 Notes

This version is designed for demo and static hosting. If you want a full backend later, the `server/` folder contains a Node.js/Express implementation, but it is not required for GitHub Pages.

## 🧠 Want more?

Some great next upgrades:
- real-time socket chat
- user mentions and hashtags
- message search
- custom themes
- notifications
- activity badges
- data sync across devices

---

### GitHub Pages quick command
```bash
git add .
git commit -m "Deploy CHATZ static site"
git push origin main
```
Then enable Pages in repo settings.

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
