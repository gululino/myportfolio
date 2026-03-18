# Portfolio Backend — Manzi Joseph

Node.js + Express + PostgreSQL backend for the portfolio site.

## Stack
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: PostgreSQL (hosted on Railway)
- **Auth**: JWT (jsonwebtoken)
- **Email**: Nodemailer + Gmail SMTP
- **Hosting**: Railway

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` with your values (see below).

### 3. Run the dev server
```bash
npm run dev
```
Server runs at `http://localhost:3000`

---

## Deploy to Railway

### Step 1 — Push to GitHub
1. Create a new repo on GitHub called `portfolio-backend`
2. Push this folder:
```bash
git init
git add .
git commit -m "Initial backend"
git remote add origin https://github.com/YOUR_USERNAME/portfolio-backend.git
git push -u origin main
```

### Step 2 — Create Railway project
1. Go to [railway.app](https://railway.app) → sign in with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `portfolio-backend` repo
4. Click **Add PostgreSQL** (in the same project) → Railway creates the DB automatically

### Step 3 — Set environment variables in Railway
Go to your service → **Variables** tab → add each one:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Auto-filled by Railway when you add PostgreSQL |
| `JWT_SECRET` | Any long random string (e.g. 64 random chars) |
| `ADMIN_EMAIL` | Your email address |
| `ADMIN_PASSWORD` | A strong password |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Your Gmail address |
| `SMTP_PASS` | Your Gmail App Password (see below) |
| `NOTIFY_EMAIL` | Where contact form emails go (your email) |
| `FRONTEND_URL` | Your Netlify URL e.g. `https://manzijoseph.netlify.app` |
| `NODE_ENV` | `production` |

### Step 4 — Set up the database
1. In Railway, click your **PostgreSQL** service → **Query** tab
2. Paste the entire contents of `db/schema.sql` and run it
3. This creates all tables and seeds your 6 projects

### Step 5 — Create your admin account
Once deployed, call this endpoint once:
```bash
curl -X POST https://your-backend.railway.app/api/admin/seed
```
This creates your admin account using ADMIN_EMAIL + ADMIN_PASSWORD from the env.
**Important: delete the `/seed` route from `routes/admin.js` after running this.**

### Step 6 — Get your Railway URL
Railway gives you a URL like `portfolio-backend-production.up.railway.app`
Copy this — you'll need it in two places:
1. The admin panel (`admin/index.html` → update the `API` variable at the top)
2. Your frontend `index.html` (update API calls to use this URL)

---

## Gmail App Password Setup
Gmail requires an App Password (not your regular password) for SMTP:
1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Security → 2-Step Verification → enable it
3. Security → App Passwords → create one for "Mail"
4. Copy the 16-character password → paste as `SMTP_PASS` in Railway

---

## API Endpoints

### Public
| Method | Path | Description |
|---|---|---|
| GET | `/api/projects` | All published projects |
| GET | `/api/projects/:slug` | Single project |
| GET | `/api/posts` | All published posts |
| GET | `/api/posts/:slug` | Single post |
| POST | `/api/contact` | Submit contact form |

### Admin (require JWT in Authorization header)
| Method | Path | Description |
|---|---|---|
| POST | `/api/admin/login` | Get JWT token |
| GET | `/api/admin/me` | Verify token |
| GET | `/api/admin/messages` | All contact messages |
| PATCH | `/api/admin/messages/:id/read` | Mark message read |
| GET | `/api/projects/admin/all` | All projects incl. drafts |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET | `/api/posts/admin/all` | All posts incl. drafts |
| POST | `/api/posts` | Create post |
| PUT | `/api/posts/:id` | Update post |
| DELETE | `/api/posts/:id` | Delete post |

---

## Connecting the Frontend

Add this to your `index.html` before `</body>` to load projects and posts from the API:

```javascript
const API_URL = 'https://your-backend.railway.app';

async function loadProjectsFromAPI() {
  const res = await fetch(`${API_URL}/api/projects`);
  const projects = await res.json();
  // render projects into the DOM
}

async function loadPostsFromAPI() {
  const res = await fetch(`${API_URL}/api/posts`);
  const posts = await res.json();
  // render posts into the DOM
}

loadProjectsFromAPI();
loadPostsFromAPI();
```

---

## Folder Structure
```
portfolio-backend/
├── server.js          — Express app entry point
├── package.json
├── .env.example       — Copy to .env and fill in values
├── routes/
│   ├── contact.js     — Contact form + email
│   ├── projects.js    — Projects CRUD
│   ├── posts.js       — Blog posts CRUD
│   └── admin.js       — Auth + admin utilities
├── middleware/
│   └── auth.js        — JWT verification
├── db/
│   ├── pool.js        — PostgreSQL connection
│   └── schema.sql     — Database setup + seed data
└── admin/
    └── index.html     — Admin dashboard UI
```
