# HireNest API (Express + MongoDB)

```bash
npm install
copy .env.example .env     # Windows  (Mac/Linux: cp .env.example .env) then edit .env
npm run seed               # creates the admin account
npm run seed:demo          # optional: admin + demo employer, candidate and 3 jobs
npm run dev                # http://localhost:5000
```

Health check: http://localhost:5000/api/health

## Endpoints

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PATCH /api/auth/me`, `PATCH /api/auth/password` |
| Candidate | `GET/PUT /api/candidate/profile`, `POST /api/candidate/resume` (PDF) |
| Company | `GET/PUT /api/company/me`, `POST /api/company/logo` |
| Jobs | `GET /api/jobs?q=&jobType=&workMode=&location=&skills=&experienceLevel=&page=`, `GET /api/jobs/:id`, `POST/PUT/DELETE /api/jobs[/:id]`, `GET /api/jobs/mine/list`, `POST /api/jobs/:id/report` |
| Applications | `POST /api/applications`, `GET /api/applications/mine`, `GET /api/applications/job/:jobId`, `GET/PATCH /api/applications/:id` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read` |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/active`, `GET /api/admin/companies`, `PATCH /api/admin/companies/:id/verify`, `GET /api/admin/jobs/reported`, `PATCH /api/admin/jobs/:id/moderate` |
