# Job Portal

A full-stack MERN job portal with two roles: **students** who browse and apply for jobs, and **recruiters** who register companies, post openings, and review applicants.

## Features

**Students**
- Sign up and log in with a profile photo upload
- Browse all jobs, search by keyword, and filter by location, role, and salary range
- View full job details and apply with one click (duplicate applications are blocked)
- Track applied jobs and their status (pending, accepted, rejected)
- Edit profile: bio, skills, contact details, and resume upload

**Recruiters**
- Register and manage companies (name, description, website, location, logo)
- Post jobs with title, description, requirements, salary, experience level, location, job type, and number of positions
- View all posted jobs and the applicants for each one
- Accept or reject applicants

**General**
- Role-based access: recruiter pages are guarded by a protected route on the frontend and a JWT check on the backend
- Cookie-based authentication with 1-day token expiry
- Passwords hashed with bcrypt
- Image and resume uploads stored on Cloudinary

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Redux Toolkit, Redux Persist, Tailwind CSS, Radix UI (shadcn/ui), Framer Motion, Axios, Sonner |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs, Multer, cookie-parser, CORS |
| Database | MongoDB |
| File storage | Cloudinary |

## Project Structure

```
.
├── backend
│   ├── controllers     # user, company, job, application logic
│   ├── middlewares     # JWT auth check, Multer (in-memory upload)
│   ├── models          # User, Company, Job, Application schemas
│   ├── routes          # Express routers
│   ├── utils           # DB connection, Cloudinary config, data-URI helper
│   └── index.js        # Server entry point
└── frontend
    └── src
        ├── components  # pages, auth, admin (recruiter), shared, ui
        ├── hooks       # data-fetching hooks for jobs, companies, applications
        ├── redux       # auth, job, company, application slices + store
        ├── utils       # API endpoint constants
        └── App.jsx     # Route definitions
```

## Data Model

- **User**: fullname, email (unique), phoneNumber, hashed password, role (`student` | `recruiter`), profile (bio, skills, resume URL, profile photo)
- **Company**: name (unique), description, website, location, logo, owner (`userId`)
- **Job**: title, description, requirements, salary, experienceLevel, location, jobType, position, company, created_by, applications
- **Application**: job, applicant, status (`pending` | `accepted` | `rejected`)
