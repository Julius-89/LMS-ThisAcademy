# ThisAcademy LMS

A full-stack Learning Management System built with **React**, **Tailwind CSS**, and **Node.js**.

## Features

### Teacher / Admin Dashboard
- Create, edit, and delete courses
- Add video lessons (YouTube embeds or direct video URLs)
- Build quizzes with multiple-choice questions
- View student enrollment counts

### Student Dashboard
- Browse and enroll in available courses
- Watch video lessons with an embedded player
- Mark lessons as complete and track course progress
- Take quizzes and view scores with pass/fail results

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend  | Node.js, Express, SQLite (better-sqlite3)  |
| Auth     | JWT with bcrypt password hashing    |

## Getting Started

### Prerequisites
- Node.js 18+

### Installation

```bash
# Install all dependencies (root, server, and client)
npm run install:all
```

### Development

Run both the API server and React dev server:

```bash
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001

Or run them separately:

```bash
npm run dev:server   # API on port 3001
npm run dev:client   # React on port 5173
```

### Demo Accounts

| Role    | Email                      | Password    |
|---------|----------------------------|-------------|
| Teacher | teacher@thisacademy.com    | teacher123  |
| Student | student@thisacademy.com    | student123  |

## Project Structure

```
LMS-ThisAcademy/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/            # API client
│   │   ├── components/     # Shared UI components
│   │   ├── context/        # Auth context
│   │   └── pages/          # Route pages
│   └── ...
├── server/                 # Express backend
│   ├── routes/             # API route handlers
│   ├── middleware/         # Auth middleware
│   ├── data/               # SQLite database (auto-created)
│   └── index.js
└── package.json            # Root scripts
```

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/register          | Register new user        |
| POST   | /api/auth/login             | Login                    |
| GET    | /api/auth/me                | Current user             |
| GET    | /api/courses                | List courses             |
| POST   | /api/courses                | Create course (teacher)  |
| GET    | /api/courses/:id            | Course details           |
| POST   | /api/courses/:id/enroll     | Enroll (student)         |
| POST   | /api/lessons                | Add lesson (teacher)     |
| POST   | /api/lessons/:id/complete   | Mark complete (student)  |
| POST   | /api/quizzes                | Create quiz (teacher)    |
| GET    | /api/quizzes/:id            | Get quiz                 |
| POST   | /api/quizzes/:id/submit     | Submit answers (student) |
| GET    | /api/progress/dashboard     | Student progress stats   |

## Production Build

```bash
npm run build        # Build React app to client/dist
npm start            # Start API server
```

---

ThisAcademy copyright reserved
