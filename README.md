# MediSlot – Clinic Appointment Booking System

## Project Overview

MediSlot is a web-based clinic appointment booking system developed using React, Node.js, Express.js and MongoDB.

It allows patients to book and manage appointments, doctors to manage patient visits, and administrators to manage the system.

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router DOM
- JavaScript

**Backend**
- Node.js
- Express.js
- Mongoose
- JWT Authentication
- bcrypt
- Node-cache
- EventEmitter

**Database**
- MongoDB
- MongoDB Compass

## Project Structure

```text
MediSlot/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Requirements

Install the following before running the project:

- Node.js
- npm
- MongoDB Community Server
- MongoDB Compass
- VS Code

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd MediSlot
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env` inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## MongoDB Compass Connection

1. Start MongoDB Community Server.
2. Open MongoDB Compass.
3. Enter the following connection string:

```text
mongodb://127.0.0.1:27017/
```

4. Click Connect.
5. The application database name is `medislot`.

## API Health Check

Open the following URL in your browser:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "MediSlot API is running",
  "database": "connected"
}
```

## Main Features

- Patient registration and login.
- JWT-based authentication.
- Doctor listing and availability.
- Appointment booking and cancellation.
- Patient appointment history.
- Doctor appointment status management.
- Role-based access control.
- API response caching.
- Asynchronous appointment reminders.

*Features will be implemented progressively as part of the practical tasks.*

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | JWT authentication secret |
| VITE_API_URL | Frontend API base URL |

## Academic Information

- **Subject:** ITUE301 – Advanced Web Development Frameworks
- **University:** CHARUSAT
- **Branch:** Information Technology
- **Semester:** 5
- **Project:** MediSlot Clinic Appointment Booking System
- **Practical Set:** B

## Performance Testing (Lazy Loading)

| Version | Main JS Bundle Size |
|---|---|
| Before lazy loading | 276.91 kB (gzip: 87.28 kB) |
| After lazy loading | 277.16 kB (gzip: 87.58 kB) + `DoctorPanel` chunk: 1.13 kB (gzip: 0.46 kB) |

## Database Schema Design, Indexes & Business Rules

### Schemas (`backend/models/`)
- **User (`User.js`):** `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (required, 10-digit pattern), `role` (`patient`, `doctor`, `admin`; default `patient`), `{ timestamps: true }`.
- **Doctor (`Doctor.js`):** `name` (required), `specialization` (required), `consultationFee` (required, `100`–`5000`), `isAvailable` (Boolean, default `true`), `{ timestamps: true }`.
- **Appointment (`Appointment.js`):** `appointmentNo` (required, unique), `patientId` (ref `User`, required), `doctorId` (ref `Doctor`, required), `date` (Date at midnight UTC, required), `timeSlot` (enum `09:00`–`12:30`, required), `visitType` (`in-person` / `video`, default `in-person`), `fee` (min `0`), `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`; default `booked`), `{ timestamps: true }`.

### Database Indexes
- `{ doctorId: 1, date: 1, timeSlot: 1 }` — Speeds up double-booking slot conflict checks.
- `{ patientId: 1, date: -1 }` — Optimizes fetching a patient's appointments sorted newest first.

### Business Rules
- **Server-Side Fee Calculation:** `in-person` = 100% of `consultationFee`; `video` = 80% of `consultationFee` rounded to the nearest rupee (client-sent fees are ignored).
- **Double-Booking Prevention:** Returns `409 Conflict` if a non-cancelled appointment already exists for the same `doctorId`, `date` (midnight UTC), and `timeSlot`.
- **Doctor Availability:** Returns `400 Bad Request` if the doctor does not exist or has `isAvailable: false`.
- **Cancellation:** Only the appointment owner can cancel, and only when `status === 'booked'` (`400` otherwise); cancelled slots become available for rebooking.
- **Forward-Only Status Transitions:** Doctors can only advance status sequentially: `booked → checked-in → in-consultation → completed` (backward or skipped transitions return `400`).

## Richardson Maturity Model

The MediSlot REST API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/auth`, `/doctors`, `/appointments`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 (HATEOAS hypermedia links in every response), keeping JSON payloads simple and lightweight for the React client.

## Cache Performance Testing (`GET /api/v1/doctors`)

| Request | Response Time |
|---|---|
| MISS 1 | 95.69 ms |
| MISS 2 | 23.24 ms |
| MISS 3 | 24.75 ms |
| HIT 1 | 27.09 ms |
| HIT 2 | 21.98 ms |
| HIT 3 | 22.05 ms |
| Average MISS | 47.89 ms |
| Average HIT | 23.71 ms |

Cache HIT responses are faster on average because `node-cache` serves the doctor list directly from RAM instead of querying MongoDB over the network/socket.

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If MediSlot runs across 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating on instance A leaves stale data on instances B and C), in-process `EventEmitter` reminders are lost if that instance restarts, and separate read-then-write slot checks can cause race conditions when two patients book the same slot simultaneously on different instances. To solve this, replace `node-cache` with a shared **Redis** cache, move background reminders to a centralized **message queue** (such as BullMQ or RabbitMQ), enforce database-level atomic booking protection using **MongoDB transactions or partial unique constraints** on `{ doctorId, date, timeSlot }`, and keep all backend instances **stateless**.

## Security

- Passwords are stored using bcrypt hashing.
- JWT is used for authentication.
- Environment variables are used for sensitive configuration.
- `.env` files are excluded from Git.

## License

This project is developed for academic and educational purposes.
