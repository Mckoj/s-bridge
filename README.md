# S-Bridge — Internship Management and Matching System

A full-stack web platform that connects **students**, **recruiters**, and **universities** through a centralized system for internship management, application tracking, progress monitoring, and intelligent candidate matching.

## 🎯 Key Features

### Authentication System
- JWT-based authentication with role-based authorization
- Email verification with token-based flow
- Password reset functionality
- Protected routes on both backend and frontend

### Student Module
- Profile management (skills, GPA, programme, experience, CV)
- Browse and search internships with filters
- Smart internship recommendations sorted by **match score**
- Application submission with cover letters
- Progress report submission and tracking

### Recruiter Module
- Company profile management
- Post, edit, and delete internship listings
- Review applications sorted by candidate match percentage
- Accept/reject candidates with automatic notifications
- Skill-based job chip selector

### University Module
- Student directory and placement monitoring
- Report review and approval workflow
- Placement analytics dashboard

### Admin Module
- System-wide user management
- Recruiter approval workflow
- Dashboard with platform-wide statistics

### 🧮 Candidate Matching Engine
The system automatically calculates a match score for each student-internship pair:

| Factor | Weight | Description |
|--------|--------|-------------|
| Skills Match | 40% | Overlap between student skills and internship requirements |
| Programme Match | 30% | Student's academic programme vs. target programmes |
| Experience | 20% | Whether the student has relevant experience |
| GPA | 10% | Normalized GPA score (out of 4.0) |

## 🛠 Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS v4 |
| Routing | React Router v7 |
| HTTP Client | Axios |
| State | Context API |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| ORM | Prisma 5 |
| Database | PostgreSQL (Neon) |
| Auth | JWT (jsonwebtoken), bcrypt |
| Security | Helmet, express-rate-limit, CORS |
| Email | Nodemailer |
| Testing | Jest, Supertest |

## 📁 Project Structure

```
s-bridge-internship-management-system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Complete database schema
│   │   └── seed.js                # Database seeder
│   ├── src/
│   │   ├── config/db.js           # Prisma client instance
│   │   ├── controllers/           # Route handlers
│   │   │   ├── authController.js
│   │   │   ├── studentController.js
│   │   │   ├── recruiterController.js
│   │   │   ├── internshipController.js
│   │   │   ├── applicationController.js
│   │   │   ├── reportController.js
│   │   │   ├── notificationController.js
│   │   │   └── adminController.js
│   │   ├── middleware/auth.js      # JWT + role authorization
│   │   ├── routes/                 # Express route definitions
│   │   ├── services/matchService.js # Matching algorithm
│   │   ├── utils/helpers.js        # Password, JWT, email utils
│   │   ├── tests/                  # Jest test suites
│   │   ├── app.js                  # Express app config
│   │   └── server.js               # Server entry point
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── contexts/AuthContext.jsx # Auth state management
│   │   ├── layouts/DashboardLayout.jsx
│   │   ├── pages/                  # All application pages
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── student/
│   │   │   ├── recruiter/
│   │   │   ├── university/
│   │   │   └── admin/
│   │   ├── services/api.js         # Axios instance
│   │   ├── App.jsx                 # Router configuration
│   │   ├── main.jsx
│   │   └── index.css               # Tailwind CSS entry
│   ├── .env
│   └── package.json
└── docs/
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL database (or Neon account)

### 1. Backend Setup
```bash
cd backend
npm install
# Configure .env with your DATABASE_URL and JWT_SECRET
npx prisma db push
npx prisma db seed
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 🔑 API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/verify-email | Public |
| POST | /api/auth/forgot-password | Public |
| POST | /api/auth/reset-password | Public |
| GET | /api/auth/me | Authenticated |
| GET | /api/students | Admin, University |
| GET/PUT | /api/students/:id | Authenticated |
| GET | /api/recruiters | Admin, University |
| GET/PUT | /api/recruiters/:id | Authenticated |
| GET | /api/internships | Authenticated |
| POST | /api/internships | Recruiter |
| PUT/DELETE | /api/internships/:id | Recruiter, Admin |
| POST | /api/applications | Student |
| GET | /api/applications | Authenticated |
| PUT | /api/applications/:id | Recruiter, Admin |
| POST | /api/reports | Student |
| GET | /api/reports | Authenticated |
| PUT | /api/reports/:id/status | University, Admin |
| GET | /api/notifications | Authenticated |
| PUT | /api/notifications/:id/read | Authenticated |
| GET | /api/admin/dashboard | Admin |
| GET | /api/admin/users | Admin |
| PUT | /api/admin/recruiters/:id/approve | Admin, University |
| DELETE | /api/admin/users/:id | Admin |

## 🧪 Testing

```bash
cd backend
npm test
```

Unit tests verify the matching algorithm with edge cases:
- 100% match for fully qualified candidates
- Partial score calculations
- 0% match for unqualified candidates

## 📄 License

ISC