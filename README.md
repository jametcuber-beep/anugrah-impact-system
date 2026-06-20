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

The app runs in **demo mode** by default (in-memory mock data). Start the API server to remove the "Wake up servers" banner.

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
