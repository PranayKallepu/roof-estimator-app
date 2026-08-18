# Northline Roofing & Exteriors — Config-Driven Estimator & Owner Panel

A full-stack app with two surfaces backed by one API and database:

- **Public Estimator** (`/`) — a mobile-responsive, multi-step quote tool. Every question, option, and rate is fetched from the database at runtime; nothing is hardcoded in the frontend.
- **Owner Panel** (`/admin`) — an authenticated dashboard where Dale (owner) or Marcus (bookkeeper) can edit rates, toggle questions on/off, edit labels, and review captured leads with their submitted answers.

## Live Deployment

- Public Estimator: `<add live URL here>`
- Owner Panel: `<add live URL here>/admin`
- API: `<add live URL here>`

## Stack

- **Frontend:** React (Vite) + React Router + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Auth:** JWT stored in an httpOnly cookie, scoped to `/api/admin/*`

See `DECISIONS.md` for the reasoning behind these choices.

## Project Structure

```
roof-estimator-monorepo/
├── client/     # React (Vite) frontend — public estimator + owner panel
├── server/     # Express API — config, estimate, auth, admin routes
├── DECISIONS.md
├── AI_LOG.md
└── README.md
```

## Running Locally (clean clone)

### Prerequisites

- Node.js v18+
- A MongoDB connection string (local `mongod`, or a free Atlas cluster)

### 1. Clone and install

```bash
git clone <repo-url>
cd roof-estimator-monorepo
npm run install:all
```

### 2. Configure environment variables

**server/.env** (copy from `server/.env.example`):

```
DATABASE_URL=mongodb://localhost:27017/roof_estimator
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=change_this_to_a_long_random_string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=roofing2026!
```

**client/.env** (copy from `client/.env.example`):

```
VITE_API_BASE_URL=http://localhost:4000/api
```

### 3. Seed the database

Loads the Version 3 config (business info, questions, rates) and creates the bootstrap admin user from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

```bash
npm run seed
```

### 4. Start both apps

```bash
npm run dev
```

- API: http://localhost:4000
- Frontend: http://localhost:5173
- Owner Panel: http://localhost:5173/admin/login

## Admin Test Credentials

```
Username: admin
Password: roofing2026!
```

(Set via `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `server/.env` before seeding — change these before any real deployment.)

## Environment Variables Reference

| Variable                            | Location | Purpose                                                    |
| ----------------------------------- | -------- | ---------------------------------------------------------- |
| `DATABASE_URL`                      | server   | MongoDB connection string                                  |
| `PORT`                              | server   | API port (default 4000)                                    |
| `CLIENT_ORIGIN`                     | server   | Comma-separated list of allowed CORS origins               |
| `JWT_SECRET`                        | server   | Signs the owner panel session token                        |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | server   | Used only by `npm run seed` to create the first admin user |
| `VITE_API_BASE_URL`                 | client   | Base URL the frontend calls (must include `/api`)          |

## Key API Endpoints

| Method | Path                | Auth   | Purpose                                          |
| ------ | ------------------- | ------ | ------------------------------------------------ |
| GET    | `/api/config`       | Public | Active questions + business info                 |
| POST   | `/api/estimate`     | Public | Validates answers, calculates range, stores lead |
| POST   | `/api/auth/login`   | Public | Owner login, sets session cookie                 |
| POST   | `/api/auth/logout`  | Public | Clears session cookie                            |
| GET    | `/api/auth/me`      | Owner  | Session check                                    |
| GET    | `/api/admin/config` | Owner  | Full active config (incl. inactive questions)    |
| PUT    | `/api/admin/config` | Owner  | Saves edits, increments `config_version`         |
| GET    | `/api/admin/leads`  | Owner  | All captured leads, most recent first            |

## Verifying the "No Hardcoded Pricing" Requirement

```bash
grep -r "asphalt_3tab\|4.25" client/src
```

should return **no matches** — those values live only in the database, surfaced through `/api/config`.
