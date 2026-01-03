# Courses Backend API 🚀

A backend for a course-selling application built with Node.js, Express, MongoDB and JWT-based authentication. This project provides user and admin authentication, course management and purchase flows.

---

## Features ✅

- User signup / signin with JWT authentication
- Admin signup / signin with separate JWT secret
- Course creation, update and listing
- Purchase recording (users can purchase courses)
- Auth middlewares for protecting routes
- MongoDB models for users, admins, courses and purchases
- A small test script to exercise the main flows

---

## Quick Start ⚡

Prerequisites:

- Node.js (>= 18 recommended)
- MongoDB (local or Atlas)

Steps:

1. Install dependencies

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root (you can copy `.env.example`) and set the following values:

   ```env
   JWT_USER_PASSWORD=your-user-secret
   JWT_ADMIN_PASSWORD=your-admin-secret
   MONGO_URL=mongodb+srv://<user>:<pass>@cluster.example.mongodb.net/dbname
   ```

3. Start the backend server

   ```bash
   node index.js
   # or use nodemon if installed
   nodemon index.js
   ```

The server listens on port 3000 by default.

---

## API Reference 📚

Base URL: `http://localhost:3000/api/v1`

Auth headers: pass JWT via a `token` header (e.g. `token: <JWT>`)

### User

- POST `/user/signup` — Create a new user

  - Body: { email, firstName, lastName, password }
  - Response: { message, token } (token is returned on successful signup)

- POST `/user/signin` — Sign in existing user

  - Body: { email, password }
  - Response: { message, token }

- GET `/user/purchased` — Get purchases for authenticated user
  - Requires `token` header
  - Response: { purchases }

### Admin

- POST `/admin/signup` — Create admin user (returns token)

  - Body: { email, firstName, lastName, password }

- POST `/admin/signin` — Admin signin

  - Body: { email, password }

- POST `/admin/course` — Create course (admin only)

  - Headers: `token` (admin JWT)
  - Body: { title, description, imageUrl, price }

- PUT `/admin/updatecourse` — Update course (admin only)

  - Headers: `token` (admin JWT)
  - Body: { courseId, title, description, imageUrl, price }

- GET `/admin/bulkcourses` — List courses created by admin (admin only)

### Courses

- GET `/course/getcourses` — List all courses
- POST `/course/purchaseItem` — Purchase a course (user only)
  - Headers: `token`
  - Body: { courseId }

---

## Database Models (overview) 🗄️

- User: { email (unique), password (hashed), firstName, lastName }
- Admin: { email (unique), password (hashed), firstName, lastName }
- Course: { title, description, price, imageUrl, creatorId }
- Purchase: { userId, courseId }

---

## Scripts & Testing 🧪

- `node index.js` — Start the server
- `node scripts/testFlows.js` — Lightweight E2E script that signs up/signs in a test admin & user, creates a course, purchases it and verifies purchases. (Make sure `.env` and MongoDB are configured)

---

## Security Notes 🔒

- Keep JWT secrets safe (do not check `.env` into source control)
- Passwords are hashed with `bcrypt` before persisting
- Validate inputs on the client and server side. Server uses `zod` for validation.

---

## Contributing & Next Steps 🌱

If you'd like to expand this project:

- Add tests (Jest / Supertest)
- Add pagination / filtering to courses
- Add role-based access control and better error handling
- Add an admin dashboard frontend (separate project; use Vite/React)

---

## License

MIT — feel free to use and modify for learning and prototypes.

---

If you want, I can also add Postman collection or a short runbook for deploying to a cloud service. Let me know what you'd like next.
