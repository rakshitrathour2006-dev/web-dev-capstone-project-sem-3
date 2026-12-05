# HireNest — Job & Internship Portal (frontend)

React + TypeScript + Vite single-page app (Tailwind v4, shadcn/ui, react-router-dom).
It talks to the Express/MongoDB API in the `server` folder.

## Run

```bash
npm install
copy .env.example .env      # (Windows)  — on Mac/Linux: cp .env.example .env
npm run dev                 # http://localhost:5173
```

Start the backend first (see `server/README.md`). `VITE_API_URL` must point at it
(default `http://localhost:5000/api`).

## Roles & pages

| Role | Pages |
| --- | --- |
| Public | `/`, `/jobs`, `/jobs/:id`, `/login`, `/register` |
| Candidate | `/candidate/dashboard`, `/candidate/profile`, `/candidate/applications` |
| Employer | `/employer/dashboard`, `/employer/company`, `/employer/jobs/new`, `/employer/jobs/:id/edit`, `/employer/jobs/:id/applicants`, `/employer/applications/:id` |
| Admin | `/admin/dashboard` (users, companies, reported jobs) |
| Any user | `/notifications`, `/settings` |
