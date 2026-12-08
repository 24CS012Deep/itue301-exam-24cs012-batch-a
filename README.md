# MediSlot Clinic Appointment Booking System (SET B)

ITUE301 · Open-Book Practical Examination · CSPIT, CHARUSAT

## Project Structure

- `/backend` — Express REST API, Mongoose models, JWT auth, middleware pipeline, `node-cache`, and `EventEmitter` async reminder listener.
- `/frontend` — Vite + React frontend with React Router, `AuthContext`, protected routes, `AppointmentCard`, and lazy-loaded `DoctorPanel`.

## Setup & Run Steps

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI (e.g. mongodb://127.0.0.1:27017/medislot) and JWT_SECRET in .env
npm install
npm run seed
npm start   # or: node server.js (use npm run dev for nodemon)
```

### 2. MongoDB Setup
Ensure MongoDB Community Server is running locally on `127.0.0.1:27017` (or set a MongoDB Atlas URI in `backend/.env`), then run `npm run seed` inside `/backend` to populate the 3 doctors (including one with `isAvailable: false`) and the sample doctor account (`doctor@medislot.com` / `Doctor@123`).

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Richardson Maturity Model

This API reaches **Level 2 (HTTP Verbs & Status Codes)**.
Resources are modeled as distinct URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) manipulated via standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

## Lazy Loading Bundle Size Comparison

| Build | Main JS Bundle Size | DoctorPanel Chunk |
| --- | --- | --- |
| Before `React.lazy` | `274.87 kB` (gzip: `86.98 kB`) | None (bundled in main) |
| After `React.lazy` | `319.19 kB` (gzip: `98.09 kB`) | `DoctorPanel-D_D9L9A_.js` (`4.94 kB`) |

## Cache Response Time Evidence (`GET /api/v1/doctors`)

| Request # | Cache Status | Response Time (ms) |
| --- | --- | --- |
| 1 | MISS | 11.09 |
| 2 | MISS | 4.98 |
| 3 | MISS | 6.01 |
| **Average MISS** | — | **7.36** |
| 1 | HIT | 2.75 |
| 2 | HIT | 1.94 |
| 3 | HIT | 2.77 |
| **Average HIT** | — | **2.49** |

_Interpretation: Cache HIT responses are served directly from in-memory `node-cache`, avoiding MongoDB network/query overhead and reducing response latency._

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating on instance A leaves stale doctor data on B and C), in-process `EventEmitter` only notifies listeners in the same process (events are lost if an instance restarts or listeners run elsewhere), and the read-then-write slot-clash check has a race condition where two concurrent requests on different instances can both pass `findOne` and double-book the same slot. To make the service stateless and safe at scale, replace `node-cache` with a shared distributed cache like **Redis**, replace the in-process `EventEmitter` with a durable message broker (e.g., **Redis Streams / RabbitMQ / BullMQ**), and enforce slot uniqueness at the database layer using a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'` (or MongoDB transactions).
