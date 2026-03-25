# Sacred Verses — Backend Setup Guide
### Complete beginner-friendly instructions

---

## What you'll need to download/install (one-time setup)

### Step 1 — Install Node.js
Node.js is the engine that runs this backend.

1. Go to **https://nodejs.org**
2. Download the **LTS** version (the green button)
3. Run the installer — just click Next through everything
4. When done, open your **Terminal** (Mac) or **Command Prompt** (Windows) and type:
   ```
   node --version
   ```
   You should see something like `v20.x.x` — that means it worked ✅

---

### Step 2 — Create a free MongoDB database
MongoDB Atlas is a free cloud database — no credit card needed.

1. Go to **https://mongodb.com/cloud/atlas** and click **"Try Free"**
2. Create an account (use Google or email)
3. When asked to create a cluster, choose **"M0 Free"** and click **Create**
4. Under **Security → Database Access**, click **"Add New Database User"**:
   - Username: `sacredverses` (or anything you like)
   - Password: click "Autogenerate" and **copy the password somewhere safe**
   - Role: "Read and write to any database"
   - Click **Add User**
5. Under **Security → Network Access**, click **"Add IP Address"**:
   - Click **"Allow Access From Anywhere"** → Confirm
6. Under **Deployment → Database**, click **"Connect"** on your cluster:
   - Choose **"Drivers"**
   - Copy the connection string — it looks like:
     `mongodb+srv://sacredverses:<password>@cluster0.xxxxx.mongodb.net/`
   - Replace `<password>` with your actual password from step 4

---

### Step 3 — Set up this project

1. Open Terminal / Command Prompt
2. Navigate to this folder:
   ```
   cd path/to/sacred-verses-backend
   ```
   (replace `path/to` with wherever you put the folder)

3. Install all dependencies:
   ```
   npm install
   ```
   This downloads all required packages automatically.

4. Create your `.env` file:
   - Find the file called `.env.example` in this folder
   - **Copy it** and rename the copy to `.env`
   - Open `.env` and fill in your values:
     ```
     MONGODB_URI=mongodb+srv://sacredverses:yourpassword@cluster0.xxxxx.mongodb.net/sacred-verses
     JWT_SECRET=pick_any_long_random_string_here_like_this_abc123xyz789
     PORT=5000
     ```

---

### Step 4 — Run the server

```
npm run dev
```

You should see:
```
✅  Connected to MongoDB
✅  Server running at http://localhost:5000
```

Open your browser and go to **http://localhost:5000** — you'll see a list of all API endpoints.

---

## API Endpoints Reference

Once the server is running, here are all available endpoints:

### Auth
| Method | URL | What it does |
|--------|-----|-------------|
| POST | `/api/auth/signup` | Create a new account |
| POST | `/api/auth/login` | Log in and get a token |
| GET  | `/api/auth/me` | Get your profile (requires login) |

**Signup body example:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "mypassword123"
}
```

**Login body example:**
```json
{
  "email": "john@example.com",
  "password": "mypassword123"
}
```

### Verses
| Method | URL | What it does |
|--------|-----|-------------|
| GET | `/api/verses` | Get all verses |
| GET | `/api/verses?category=Hope` | Filter by category |
| GET | `/api/verses?search=love` | Search verses |
| GET | `/api/verses/categories` | Get all categories |
| GET | `/api/verses/verse-of-the-day` | Today's verse (same for everyone) |

### Favorites (requires login token)
| Method | URL | What it does |
|--------|-----|-------------|
| GET    | `/api/favorites` | Get your saved favorites |
| POST   | `/api/favorites` | Save a verse to favorites |
| DELETE | `/api/favorites/John%203%3A16` | Remove a verse |
| GET    | `/api/favorites/check/John%203%3A16` | Check if verse is saved |

**How to send the login token:**
After logging in, you get a `token`. Send it in every protected request like this:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## Connecting the Frontend

In your `sacred-verses-royal.html`, you can now fetch data from this backend.
Replace the hardcoded VERSES array with API calls. Example:

```javascript
// Fetch all verses from backend
const response = await fetch('http://localhost:5000/api/verses');
const data = await response.json();
// data.verses is now your array

// Fetch verse of the day
const votd = await fetch('http://localhost:5000/api/verses/verse-of-the-day');
const { verse } = await votd.json();

// Login
const login = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'you@email.com', password: 'yourpass' })
});
const { token } = await login.json();
localStorage.setItem('token', token);  // save token for future requests

// Save a favorite (must be logged in)
await fetch('http://localhost:5000/api/favorites', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({ ref: 'John 3:16', text: '...', category: 'Love' })
});
```

---

## Folder Structure
```
sacred-verses-backend/
├── server.js          ← Main entry point, starts the server
├── package.json       ← Project info and dependencies
├── .env               ← Your secret config (never share this!)
├── .env.example       ← Template showing what .env should look like
├── models/
│   ├── User.js        ← User data structure (username, email, password, favorites)
│   └── VerseOfDay.js  ← Tracks which verse is shown each day
├── routes/
│   ├── auth.js        ← Signup, login, profile endpoints
│   ├── favorites.js   ← Save/get/remove favorite verses
│   └── verses.js      ← All verses, categories, verse of the day
└── middleware/
    └── auth.js        ← Checks login tokens on protected routes
```

---

## Common Issues

**"Cannot find module" error** → Run `npm install` first

**"MONGODB_URI is not set"** → Make sure your `.env` file exists and has the correct value

**MongoDB connection failed** → Check your IP is whitelisted in Atlas Network Access, and your password is correct in the connection string

**Port already in use** → Change PORT in `.env` to `5001` or another number
