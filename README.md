# HireNest – Job & Internship Portal

HireNest is a full-stack job and internship portal designed to connect candidates with employers through a single platform. It provides role-based dashboards for candidates, employers and administrators, allowing users to manage profiles, publish job opportunities, submit applications and monitor recruitment activities.

## 1. Project Overview

HireNest provides three types of user accounts:

- **Candidate:** Browse jobs, search and filter opportunities, manage profiles, upload resumes and track applications.
- **Employer:** Manage company information, publish and manage job listings, view applicants and update application statuses.
- **Administrator:** Monitor platform activity, manage users, verify companies and moderate reported job listings.

## 2. Technologies Used

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router DOM
- Radix UI
- Lucide React
- Recharts
- React Hook Form
- Zod

### Backend
- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- Helmet
- CORS

## 3. Project Structure

```text
HireNest/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── Layout.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── Shared.tsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   │
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   ├── format.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── candidate/
│   │   │   ├── employer/
│   │   │   └── [public pages]
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   │   ├── logos/
│   │   └── resumes/
│   │
│   ├── utils/
│   ├── index.js
│   ├── seed.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## 4. Main Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected routes.
- Role-based access control for candidates, employers and administrators.
- Password change functionality.

### Candidate Module
- Candidate dashboard.
- Profile creation and management.
- Resume upload (PDF).
- Job searching and filtering.
- Job applications.
- Application status tracking.
- Notifications.

### Employer Module
- Employer dashboard.
- Company profile management.
- Company logo upload.
- Job creation, editing and deletion.
- Applicant management.
- Application status updates.

### Administrator Module
- Admin dashboard and statistics.
- User management.
- User activation and deactivation.
- Company verification.
- Reported job listings.
- Job moderation.

### Additional Features
- Search and filter functionality.
- Database-backed records.
- File uploads.
- Centralized API error handling.
- Responsive user interface.

## 5. Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas account)
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd HireNest
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### Step 2: Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

**Windows:**
```bash
copy .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

Open `.env` and configure the following variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hirenest
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=admin@hirenest.com
ADMIN_PASSWORD=your_secure_admin_password
```

For MongoDB Atlas, replace the local MongoDB connection string with your Atlas connection URI.

### Step 3: Initialize the Database

Create the administrator account:

```bash
npm run seed
```

To optionally create demo users, a company and sample jobs:

```bash
npm run seed:demo
```

The demo seed creates:

| Role | Email | Password |
|---|---|---|
| Employer | employer@demo.com | Demo@123 |
| Candidate | candidate@demo.com | Demo@123 |

The administrator credentials are taken from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your backend environment file.

### Step 4: Start the Backend

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Step 5: Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

**Windows:**
```bash
copy .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

You can now access HireNest through your browser.

## 6. API Documentation

All backend API routes use the base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get logged-in user |
| PATCH | `/auth/me` | Update user information |
| PATCH | `/auth/password` | Change password |

### Candidate APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/candidate/profile` | Get candidate profile |
| PUT | `/candidate/profile` | Update candidate profile |
| POST | `/candidate/resume` | Upload resume |

### Company APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/company/me` | Get employer's company |
| PUT | `/company/me` | Update company details |
| POST | `/company/logo` | Upload company logo |

### Job APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/jobs` | Get and search jobs |
| GET | `/jobs/:id` | Get job details |
| GET | `/jobs/mine/list` | Get employer's jobs |
| POST | `/jobs` | Create a job |
| PUT | `/jobs/:id` | Update a job |
| DELETE | `/jobs/:id` | Delete a job |
| POST | `/jobs/:id/report` | Report a job |

### Application APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/applications` | Apply for a job |
| GET | `/applications/mine` | Get candidate applications |
| GET | `/applications/job/:jobId` | Get job applicants |
| GET | `/applications/:id` | Get application details |
| PATCH | `/applications/:id` | Update application status |

### Notification APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | Get notifications |
| PATCH | `/notifications/read-all` | Mark all as read |
| PATCH | `/notifications/:id/read` | Mark notification as read |

### Administrator APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Get platform statistics |
| GET | `/admin/users` | List users |
| PATCH | `/admin/users/:id/active` | Update user activation |
| GET | `/admin/companies` | List companies |
| PATCH | `/admin/companies/:id/verify` | Verify a company |
| GET | `/admin/jobs/reported` | View reported jobs |
| PATCH | `/admin/jobs/:id/moderate` | Moderate a job |

Protected endpoints require a JWT token in the request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 7. Frontend Routes

| User Type | Route | Description |
|---|---|---|
| Public | `/` | Home page |
| Public | `/jobs` | Browse jobs |
| Public | `/jobs/:id` | Job details |
| Public | `/login` | Login |
| Public | `/register` | Registration |
| Candidate | `/candidate/dashboard` | Candidate dashboard |
| Candidate | `/candidate/profile` | Manage profile |
| Candidate | `/candidate/applications` | Track applications |
| Employer | `/employer/dashboard` | Employer dashboard |
| Employer | `/employer/company` | Manage company |
| Employer | `/employer/jobs/new` | Create job |
| Employer | `/employer/jobs/:id/edit` | Edit job |
| Employer | `/employer/jobs/:jobId/applicants` | View applicants |
| Employer | `/employer/applications/:id` | Application details |
| Admin | `/admin/dashboard` | Admin dashboard |
| Authenticated | `/notifications` | Notifications |
| Authenticated | `/settings` | Account settings |

## 8. Available Scripts

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run build:dev` | Create development-mode build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run frontend tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run format` | Format code using Prettier |

### Backend

| Command | Purpose |
|---|---|
| `npm start` | Start backend server |
| `npm run dev` | Start backend using Nodemon |
| `npm run seed` | Create administrator account |
| `npm run seed:demo` | Create administrator and demo data |

## 9. Database Models

The backend uses MongoDB with Mongoose schemas.

| Model | Purpose |
|---|---|
| User | Stores user accounts and authentication information |
| CandidateProfile | Stores candidate-specific profile details |
| Company | Stores employer and company information |
| Job | Stores job and internship listings |
| Application | Stores job application records |
| Notification | Stores user notifications |

## 10. Security and Validation

The application includes:

- JWT authentication for protected API routes.
- Role-based authorization middleware.
- Password hashing using bcryptjs.
- Helmet security middleware.
- CORS configuration.
- Request validation and centralized error handling.
- Duplicate record error handling.
- File upload handling using Multer.

**Important:** Never commit actual `.env` files, database credentials, JWT secrets or private uploaded documents to a public repository. Use `.env.example` to share configuration templates.

## 11. Testing

The frontend includes a Vitest testing setup.

Run frontend tests:

```bash
cd frontend
npm test
```

Run lint checks:

```bash
npm run lint
```

Additional manual API testing can be performed using Postman.

Recommended testing areas:

- User registration and login.
- Role-based access restrictions.
- Job creation and management.
- Candidate applications.
- Database persistence.
- Resume and logo uploads.
- Invalid requests and error handling.

## 12. Future Improvements

Potential future enhancements include:

- Email notifications.
- Advanced job recommendation system.
- Resume parsing and skill matching.
- Real-time messaging between candidates and recruiters.
- Analytics and recruitment reports.
- Cloud-based file storage.
- Automated backend integration testing.

## 13. Project Information

**Project Name:** HireNest – Job & Internship Portal

**Project Type:** Full-Stack Web Application

**Frontend:** React, TypeScript and Vite

**Backend:** Node.js and Express.js

**Database:** MongoDB

**Authentication:** JWT

---

HireNest aims to simplify the recruitment process by providing candidates, employers and administrators with a centralized, accessible and easy-to-use job and internship management platform.
