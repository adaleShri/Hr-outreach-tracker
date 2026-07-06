# HR Outreach Tracker

Full-stack web app for placement teams to track daily HR outreach.
Built with **React + Node.js + MongoDB**.

---

## Project structure

```
hr-outreach/
├── backend/          Node.js + Express API
│   ├── models/       Mongoose schemas
│   ├── routes/       REST endpoints
│   ├── server.js     Entry point
│   └── .env.example  Environment variables template
└── frontend/         React + Vite app
    └── src/
        ├── pages/    Dashboard, Entries, FollowUps, Analytics
        ├── components/ Sidebar, EntryModal
        └── utils/    API client, constants
```

---

## Prerequisites

- Node.js v18+
- MongoDB (local) OR MongoDB Atlas (cloud, free tier works)
- npm v9+

---

## Setup — Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set MONGODB_URI to your MongoDB connection string
npm run dev        # runs on http://localhost:5000
```

### MongoDB options

**Local MongoDB:**
```
MONGODB_URI=mongodb://localhost:27017/hr_outreach
```

**MongoDB Atlas (free cloud):**
1. Create account at mongodb.com/atlas
2. Create a free M0 cluster
3. Get connection string → replace in .env
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hr_outreach
```

---

## Setup — Frontend

```bash
cd frontend
npm install
npm run dev        # runs on http://localhost:3000
```

Vite proxies `/api` requests to `localhost:5000` automatically.

---

## API endpoints

| Method | Endpoint                    | Description               |
|--------|-----------------------------|---------------------------|
| GET    | /api/outreach               | List all (with filters)   |
| POST   | /api/outreach               | Create entry              |
| PUT    | /api/outreach/:id           | Update entry              |
| DELETE | /api/outreach/:id           | Delete entry              |
| GET    | /api/outreach/meta/followups| Follow-ups due today      |
| GET    | /api/stats/summary          | Dashboard stats           |
| GET    | /api/stats/trend            | 7-day daily trend         |

### Query params for GET /api/outreach
- `search` — text search across hrName, company, notes
- `outcome` — filter by outcome
- `channel` — filter by channel
- `hrStatus` — filter by HR status
- `dateFrom`, `dateTo` — date range filter
- `page`, `limit` — pagination
- `sort` — field to sort by (default: -outreachDate)

---

## Features

- **Dashboard** — today's stats, 7-day bar chart, outcomes pie chart, recent entries, follow-ups due
- **All entries** — full searchable, filterable, paginated table with edit/delete
- **Follow-ups** — grouped by overdue / today / upcoming with one-click clear
- **Analytics** — channel breakdown, outcome distribution, industry breakdown, date range filter

---

## Production build

```bash
# Frontend
cd frontend && npm run build    # outputs to frontend/dist/

# Serve static files from backend (optional)
# Copy dist/ into backend/public/ and add:
# app.use(express.static('public'))
# app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')))
```
