# School Examination & CBT System

A professional Computer-Based Testing (CBT) platform built with **Next.js 15**, **Turso (SQLite)**, and **Tailwind CSS**.

## Features

- **Student login** — Secure authentication with role-based access (admin / student)
- **Timed examinations** — Countdown timer with automatic submission when time expires
- **Random questions** — Each exam session draws a random subset from the question bank
- **Automatic scoring** — Instant results on submission
- **Result history** — Students view their past scores; admins see all results
- **Admin question management** — Full CRUD for questions, exams, and student accounts

## Getting Started (Local)

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
cd Projects/school-cbt
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database auto-seeds on first login (stored in `data/cbt.db` locally).

### Demo Accounts

| Role    | Username    | Password    |
|---------|-------------|-------------|
| Admin   | admin       | admin123    |
| Student | student001  | student123  |

---

## Deploy to Netlify

Netlify runs your app in **serverless functions** — a local SQLite file won't persist. This project uses **[Turso](https://turso.tech)** (free cloud SQLite) for production.

### Step 1 — Push code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/school-cbt.git
git push -u origin main
```

### Step 2 — Create a Turso database

1. Sign up at [turso.tech](https://turso.tech) (free tier works)
2. Install the Turso CLI: https://docs.turso.tech/cli
3. Run:

```bash
turso auth login
turso db create school-cbt
turso db show school-cbt --url
turso db tokens create school-cbt
```

Save the **Database URL** and **Auth Token**.

### Step 3 — Seed the production database (once)

From your project folder, with Turso credentials set:

```bash
set TURSO_DATABASE_URL=libsql://your-db-url.turso.io
set TURSO_AUTH_TOKEN=your-token
npm run seed
```

Or seed automatically by visiting your site and logging in once (demo data loads if the database is empty).

### Step 4 — Deploy on Netlify

1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**
2. Connect your GitHub repo
3. Build settings (auto-detected for Next.js):
   - **Build command:** `npm run build`
   - **Publish directory:** leave default (Netlify handles Next.js automatically)
4. Add **Environment variables** under Site settings → Environment variables:

| Variable | Value |
|----------|-------|
| `TURSO_DATABASE_URL` | Your Turso database URL |
| `TURSO_AUTH_TOKEN` | Your Turso auth token |
| `JWT_SECRET` | A long random string (e.g. `openssl rand -hex 32`) |

5. Click **Deploy site**

Your app will be live at `https://your-site-name.netlify.app`.

### Step 5 — After deploy

- Log in as **admin / admin123** and change the default password
- Add your real students and questions via the admin panel

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TURSO_DATABASE_URL` | Production only | Turso database URL |
| `TURSO_AUTH_TOKEN` | Production only | Turso auth token |
| `JWT_SECRET` | Production | Secret for session tokens |

Copy `.env.example` to `.env.local` for local overrides.

## Project Structure

```
src/
├── app/
│   ├── admin/          # Admin dashboard & management pages
│   ├── student/        # Student dashboard, exam, results
│   ├── api/            # REST API routes
│   └── login/          # Authentication page
├── components/         # Shared UI components
└── lib/
    ├── db.ts           # Turso / SQLite database layer
    ├── auth.ts         # JWT session management
    ├── services.ts     # Business logic
    └── types.ts        # TypeScript types
```

## License

MIT
