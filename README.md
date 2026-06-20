# ServiceHub — Multi-Vendor Service Booking Platform

A full-stack MERN application that connects service providers (photographers, tutors, salons, etc.) with customers. Built to demonstrate scalable REST API design, role-based auth, and real-world booking workflows.

## Problem It Solves
Local service businesses have no unified platform to list services and manage bookings. ServiceHub gives providers a dashboard to manage availability, and customers a clean interface to discover, book, and track appointments.

## Tech Stack
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcrypt, Nodemailer
- **Frontend:** React.js, Tailwind CSS, React Router DOM, Axios
- **Deployment:** Render (API) + Vercel (Client) + MongoDB Atlas

## Roles
| Role | Capabilities |
|------|-------------|
| Customer | Browse services, book appointments, view booking history |
| Provider | Create service listings, manage bookings (confirm/reject) |
| Admin | Full dashboard — manage users, listings, bookings |

## Project Structure
```
servicehub/
├── server/               # Express.js backend (MVC)
│   ├── config/           # DB connection, env config
│   ├── models/           # Mongoose schemas
│   ├── controllers/      # Business logic
│   ├── routes/           # API route definitions
│   ├── middleware/        # Auth, role guard, error handler
│   └── utils/            # Email helper, response helper
└── client/               # React.js frontend
    └── src/
        ├── api/          # Axios instances + API calls
        ├── context/      # Auth context (global state)
        ├── hooks/        # Custom hooks
        ├── pages/        # Route-level components
        └── components/   # Reusable UI components
```

## API Endpoints
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/services            (public — browse all)
POST   /api/services            (provider only — create)
GET    /api/services/:id        (public)
PUT    /api/services/:id        (provider — edit own)
DELETE /api/services/:id        (provider/admin)

POST   /api/bookings            (customer — create booking)
GET    /api/bookings/mine       (customer — own bookings)
GET    /api/bookings/provider   (provider — incoming bookings)
PUT    /api/bookings/:id/status (provider — confirm/reject)

GET    /api/admin/users         (admin only)
GET    /api/admin/bookings      (admin only)
PUT    /api/admin/users/:id/status (admin — suspend user)
```

## Setup
```bash
# Backend
cd server && npm install
cp .env.example .env   # fill in your values
npm run dev

# Frontend
cd client && npm install
npm run dev
```
