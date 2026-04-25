<!-- README.md — Project overview, setup, and API routes. -->

# MERN Healthcare Appointment System

React (Vite) frontend + Node.js/Express/MongoDB backend.

## Backend

1) Copy `.env.example` → `.env` and set `JWT_SECRET` (and optionally `MONGO_URI`).

2) Start MongoDB (local or Atlas).

3) Run:
   - `npm run dev:server` (watch mode)
- API: `http://localhost:5050`

To re-seed hospitals/doctors from `server/config/seed.js`, set `SEED_RESET=true` and restart the backend once (then set it back to `false`).

Seeded demo admin:
- Email: `admin@demo.com`
- Password: `Admin123!`

Email notifications (optional):
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (and optional `SMTP_FROM`) to send emails for login, appointment booked, and reminders.
- If SMTP is not configured, the server logs email contents to the console.

## Frontend

- `npm run dev`
- Vite proxies `/api/*` to `VITE_API_PROXY_TARGET` (defaults to `http://localhost:5050`).

## API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/hospitals` (optional `?city=...`)
- `GET /api/doctors` (optional `?hospitalId=...`)
- `POST /api/appointments` (JWT)
- `GET /api/appointments/user/:id` (JWT)
- `GET /api/appointments/admin` (admin JWT)
- `PUT /api/appointments/:id` (admin JWT)
- `POST /api/chat`
