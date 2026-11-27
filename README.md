# Smart Lost & Found System

A full-stack **Smart Lost & Found System** built with React (Vite), Node.js, Express.js, and MongoDB (Mongoose + automatic `mongodb-memory-server` fallback).

## Features
- **Authentication:** JWT-based registration, login, and protected routes with `bcryptjs` password hashing.
- **Dashboard:** Real-time metrics for Total Lost Items, Total Found Items, Resolved/Claimed Items, and Active Reports.
- **Report Lost / Found Items:** Unified form with category selection, location, date, description, and optional local image upload via `multer`.
- **Browse & Search:** Filter items by keyword (`search`), `type` (`Lost` / `Found`), `category`, `location`, and `status` (`Active` / `Resolved`).
- **Claim Workflow:** Users can submit claims on active `Found` items reported by others. Item owners can review incoming claims and **Approve** (automatically marking the item `Resolved` and rejecting other pending claims) or **Reject** them.
- **Zero-Config Database:** Automatically connects to local MongoDB (`mongodb://127.0.0.1:27017/lost_and_found`) or `MONGO_URI` if available, and seamlessly falls back to `mongodb-memory-server` if no MongoDB instance is running.

## Project Structure
```text
.
├── backend/
│   ├── config/db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Claim.js
│   │   ├── Item.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── claimRoutes.js
│   │   └── itemRoutes.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
# Optional: edit .env if you want a custom PORT, JWT_SECRET, or MONGO_URI
npm run dev
```
The backend API runs on `http://localhost:5000`.

### 2. Frontend Setup
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend app runs on `http://localhost:5173`.

## API Endpoints
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Items:** `GET /api/items`, `GET /api/items/stats`, `GET /api/items/my-reports`, `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`
- **Claims:** `POST /api/claims`, `GET /api/claims/my-claims`, `GET /api/claims/item/:itemId`, `PUT /api/claims/:id`
