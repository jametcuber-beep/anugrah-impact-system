# Anugrah Impact System

Admin dashboard for managing programs, projects, donations, expenses, and impact reporting — built for the Anugrah operations team.

## Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite, Recharts |
| Backend  | Node.js, Express, TypeScript        |
| Database | MongoDB (Mongoose) — optional demo mode without DB   |
| Deploy   | AWS-ready (S3, App Runner/EC2, Atlas) |

## Project structure

```
anugrah-impact-system/
├── client/          # React SPA (port 5173)
├── server/          # Express API (port 5000)
├── .env.example     # Environment template
└── package.json     # npm workspaces root
```

## Prerequisites

- **Node.js 18+** and **npm** ([nodejs.org](https://nodejs.org))

## Quick start

```bash
cd ~/Projects/anugrah-impact-system

# Install dependencies (root + client + server)
npm install

# Copy env and start both apps
cp .env.example .env
npm run dev
```

- **Frontend:** http://localhost:5173  
- **API:** http://localhost:5000/api/health  

Sign in at http://localhost:5173/login.

The first visit opens **Create the Super Admin account**. That person fills the organization profile and chooses their password. After that, Super Admin invites everyone else from **Team** by name, email, and role. The app emails an onboarding link. The new person sets their own password and uploads the document for their role:

| Role | Document |
|------|----------|
| Admin Staff | Staff ID |
| Programs Staff | Field assignment letter |
| Finance Staff | Finance authorization |
| Partner | Partnership agreement |

Password resets use the same branded email. Add Mailjet’s API key, secret key, and a verified sender in `.env` before inviting people.

Record IDs are assigned by the system. Each one is `{type}-{year}-{sequence}`. The year is the timeline you choose when you create the record: an old import, this year’s work, or a future plan. The sequence restarts every year. A later save keeps the same ID and stores the next version (`v2`, `v3`). The year cannot be changed after create, because it is part of the ID. Timeline can still be set to Historical, Current, or Planned.

| Page | Example |
|------|---------|
| Programs | PRG-2019-002 |
| Projects | PRJ-2027-001 |
| Partners | PTR-2020-003 |
| Donations | DON-2024-001 |
| Expenses | EXP-2023-004 |
| Updates | UPD-2026-002 |
| Media | MED-2022-006 |
| Receipts | RCP-2026-002 |
| Reports | RPT-2025-001 |

Bank references and invoice numbers stay in their own fields. They are not the record ID.

Super Admin invites people on **Team**. They sign in at the same URL after they finish the email link. **Admin Staff** can run the full ledger without Team or Settings.

### Roles (one app URL)

Do not create a Cloudflare DNS record, Worker route, or Access policy per role. One hostname (for example `impact.anugrah.org`) is enough. A new Partner still uses `/login` — Super Admin sets role **Partner** and picks the organization from the Partners register.

| Page | Super Admin | Admin Staff | Programs Staff | Finance Staff | Partner |
|------|-------------|-------------|----------------|---------------|---------|
| Overview | Yes | Yes | Yes | Yes | Scoped to their org |
| Donations | Read + write | Read + write | Hidden | Read + write | Own gifts, read-only |
| Partners | Yes | Yes | Hidden | Yes | Hidden |
| Expenses | Yes | Yes | Hidden | Yes | Hidden |
| Receipts | Read + write | Read + write | Hidden | Read + write | Own receipts, read-only |
| Programs, Projects, Updates, Media | Read + write | Read + write | Read + write | Hidden | Partner-visible, read-only |
| Reports | Read + write | Read + write | Read + write | Read + write | Partner-visible, read-only |
| Team | Yes | Hidden | Hidden | Hidden | Hidden |
| Settings | Yes | Hidden | Hidden | Hidden | Hidden |

Set a user to **Inactive** on Team to revoke sign-in. No extra URL is required.

Change `JWT_SECRET` in `.env` before any real deployment. Mailjet or Mailgun must be set before onboarding emails can send.

The app runs in **demo mode** by default (in-memory mock data) unless `MONGODB_URI` is set.

## Tests

```bash
npm test
```

CI (GitHub Actions) runs install, tests, and production build on each push.

## Production deploy

1. Set `NODE_ENV=production`, a strong `JWT_SECRET`, `CLIENT_URL` (if the SPA is on a different origin), and `MONGODB_URI`.
2. `npm run build` then `npm start` — the API serves `client/dist` and `/uploads` from port 5000.
3. Optional split: upload `client/dist` to S3/CloudFront and run only `server/dist` on App Runner/EC2. Set `VITE_API_URL` at client build time.
4. Optional: Mailgun (`MAILGUN_*` or `SMTP_*`) to email receipts; AWS S3 (`AWS_S3_BUCKET` + access keys) for logo/media. Paste all of these into the **project-root** `.env` (copy from `.env.example`).

GitHub Actions (`.github/workflows/ci.yml`) runs `npm test` and `npm run build` on every push.


## MongoDB (when ready)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add to `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/anugrah
   ```
3. Restart the server — it will connect automatically.
4. Mongoose models are in `server/src/models/` (Program, Project, Organization). Extend these for Donations, Expenses, etc.

## API routes

| Method | Path                      | Description              |
|--------|---------------------------|--------------------------|
| POST   | `/api/auth/login`         | Sign in (JWT cookie + token) |
| POST   | `/api/auth/logout`        | Clear session                |
| GET    | `/api/auth/me`            | Current user                 |
| GET    | `/api/health`             | Server status            |
| GET    | `/api/dashboard`          | Dashboard aggregates     |
| GET    | `/api/programs`           | List programs            |
| GET    | `/api/projects`           | List projects            |
| GET    | `/api/partners`           | List partners            |
| GET    | `/api/donations`          | Donations ledger         |
| GET    | `/api/expenses`           | Expenses                 |
| GET    | `/api/updates`            | Project updates          |
| GET    | `/api/media`              | Media library            |
| GET    | `/api/receipts`           | Receipts                 |
| GET    | `/api/reports`            | Reports                  |
| GET    | `/api/users`              | Team & access            |
| GET/PUT| `/api/settings/organization` | Org profile settings |

## AWS deployment (planned)

| Component  | Suggested service        |
|------------|--------------------------|
| Frontend   | S3 + CloudFront, or Amplify |
| Backend    | App Runner or EC2 + ALB |
| Database   | MongoDB Atlas            |
| Media/files| S3 (`AWS_S3_BUCKET`)     |
| Secrets    | AWS Secrets Manager or SSM |

Build for production:

```bash
npm run build
# client/dist → upload to S3
# server/dist → deploy to App Runner / EC2
```

Set `CLIENT_URL` to your CloudFront/Amplify URL and `VITE_API_URL` to your API URL at build time.

## Pages

Dashboard · Programs · Projects · Partners · Donations · Expenses · Project Updates · Media Library · Receipts · Reports · Users · Settings

## License

Private — Anugrah Foundation
