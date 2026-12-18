# FoodCircle

**Rescue Food. Share Hope. Build a Better Circle.**

FoodCircle is a location-based food rescue and redistribution platform that connects surplus food donors with NGOs, orphanages, old-age homes, and community organizations to reduce food waste and help people in need.

## Project Architecture

The repository contains two independent packages:

- `client/` — React + Vite + Tailwind CSS + Axios single-page web application (public pages, auth flows, and Donor, Receiver, and Admin workspaces).
- `server/` — Node.js + Express 5 + Mongoose 9 REST API with MongoDB geospatial queries (`2dsphere`), JWT authentication, role-based access control (`donor`, `receiver`, `admin`), split reservation allocation, two-party pickup handover confirmation, persistent notifications, reviews, and a scheduled donation expiry worker.

## Prerequisites

- **Node.js** (LTS recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster connection string via `MONGODB_URI`)
- **SMTP credentials** (required in production for email verification and password reset emails)

## Local Development Setup

Install dependencies separately inside `client/` and `server/`. There is no root build script.

### 1. Backend (`server/`)

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example` and configure your local `MONGODB_URI`, `JWT_SECRET`, and (optionally in development) SMTP settings:

```bash
npm run dev
```

Available scripts in `server/package.json`:

- `npm run dev` — Starts the API server with `nodemon server.js` on `http://localhost:5000` (default `PORT=5000`).
- `npm start` — Starts the API server with `node server.js`.

### 2. Frontend (`client/`)

```bash
cd client
npm install
```

Create `client/.env` from `client/.env.example` (defaults to `http://localhost:5000/api/v1`):

```bash
npm run dev
```

Available scripts in `client/package.json`:

- `npm run dev` — Starts the Vite development server (`http://localhost:5173`).
- `npm run lint` — Runs `oxlint` static checks across the frontend.
- `npm run build` — Builds the production static bundle into `client/dist/`.
- `npm run preview` — Previews the production `dist/` bundle locally.

## Environment Variables

Frontend variables are resolved at **build time** by Vite, whereas backend variables are read at **runtime** by Node.js.

### Frontend (`client/.env` — Build Time)

| Variable | Purpose | Example / Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base REST API URL embedded into the frontend bundle at `npm run build` time | `http://localhost:5000/api/v1` |

### Backend (`server/.env` — Runtime)

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No (default `5000`) | HTTP listen port |
| `NODE_ENV` | Recommended (`production` in prod) | Controls security/HSTS headers, strict SMTP failure behavior, health payload detail, and default `trust proxy` |
| `TRUST_PROXY` | Recommended behind proxy | Express `trust proxy` setting (`false`, hop count `1`..`10`, or presets/CIDRs like `loopback`). Defaults to `1` in `production` and `false` otherwise |
| `CLIENT_URL` | Yes | Primary frontend origin used for CORS and email links |
| `CORS_ORIGINS` | Recommended | Comma-separated allowlist of browser origins |
| `FRONTEND_RESET_URL` | Recommended | Explicit frontend URL used in password-reset links |
| `MONGODB_URI` | Yes | MongoDB / MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Signing secret for JWTs (must not use the placeholder value) |
| `JWT_EXPIRES_IN` | No (default `1d`) | JWT lifetime |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Required in `production` | Nodemailer SMTP configuration for verification and reset emails |
| `AUTH_RATE_LIMIT_WINDOW_MS`, `AUTH_RATE_LIMIT_MAX` | No | Optional window/limit overrides for auth endpoints |
| `PASSWORD_RESET_RATE_LIMIT_WINDOW_MS`, `PASSWORD_RESET_RATE_LIMIT_MAX`, `PASSWORD_RESET_COOLDOWN_SECONDS` | No | Optional overrides for forgot-password throttling |

## Production Build & Startup

Build the static frontend in `client/` with the production `VITE_API_BASE_URL` set in the build environment:

```bash
cd client
npm ci
npm run lint
npm run build
```

Run the backend API in `server/` with runtime environment variables configured (do not deploy `.env` files with development secrets):

```bash
cd server
npm ci --omit=dev
npm start
```

## Health-Check Endpoint

```http
GET /api/v1/health
```

Returns HTTP `200` JSON with service status and Mongoose connection state (`database: "connected"` or `"disconnected"`). When `NODE_ENV=production`, internal `environment` and `allowedOrigins` details are omitted from the response.

## Important Deployment Considerations

- **Reverse Proxy & Client IP Accuracy**: FoodCircle's auth and password-reset rate limiters use `req.ip`. When deploying behind a platform load balancer or reverse proxy (such as Render, Railway, Cloud Run, or Nginx), ensure `TRUST_PROXY` matches your proxy topology (defaults to `1` hop when `NODE_ENV=production`) and never set `TRUST_PROXY=true` or `*`.
- **Single-Instance Background Services**: Rate-limiting counters (`server/middleware/rateLimitMiddleware.js`) and the 60-second donation expiry scheduler (`server/services/donationExpiryService.js`) run in-process per Node instance. Run a single backend instance for MVP deployment, or move rate limiting and scheduled expiry jobs to shared infrastructure before horizontal scaling.
- **Email Verification & Password Reset**: In `production`, missing or partial SMTP configuration causes `dispatchEmail` to return a `500` configuration error rather than silently succeeding. Verify SMTP credentials before opening public registration.
- **Donation Images**: Donation endpoints currently accept validated external `http`/`https` image URLs; direct multipart image upload / object storage (e.g., Cloudinary or S3) is not included in the current server routes.
- **Database**: Use a MongoDB Atlas replica-set cluster (supporting transactions when available via `runWithOptionalTransaction`), enable automated backups/snapshots, and verify `2dsphere` geospatial indexes are built.
