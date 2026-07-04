# Verified Network

Verified Network is a production-minded MVP for a professional networking platform where public profile visibility depends on identity and citizenship verification.

## GitHub Pages Preview

This repository includes a static `index.html` so the project page opens at:

```text
https://jmorsay.github.io/Secret-Project/
```

In GitHub, go to **Settings -> Pages**, set **Source** to **Deploy from a branch**, choose the `main` branch and the `/ (root)` folder, then click **Save**.

GitHub Pages is only the static preview. The full interactive app needs a Node.js host plus PostgreSQL because it uses Next.js API routes, NextAuth, Prisma, cookies, uploads, and database-backed workflows.

## What Is Included

- Next.js App Router with TypeScript and Tailwind CSS
- PostgreSQL with Prisma ORM
- NextAuth credentials authentication
- Registration, login, email verification, password reset, and TOTP two-factor setup
- Identity verification provider boundary for Persona, Veriff, Onfido, plus a local mock provider
- Citizenship verification with profile badges
- Document deletion workflow and audit logs
- Self-declared work authorization fields clearly labeled as not independently verified
- Profiles, skills, education, experience, resume upload
- Follow, connection requests, feed posts, comments, likes, shares
- Direct messaging
- Company pages, employer verification workflow, jobs, saved jobs, applications, applicant tracking
- Search for users, jobs, and companies with citizenship, skill, country, and verification filters
- Admin panel for users, verification review, moderation, suspension, and audit logs
- Unit and integration tests
- Docker support

## Privacy Model

Government ID uploads for identity verification are never persisted by the application. The API reads the upload into memory, sends it to the verification provider boundary, wipes the buffer, and stores only:

- verification status
- verified citizenship country
- provider reference
- document deletion timestamp
- audit logs proving verification and deletion occurred

Visa status and work authorization are self-declared profile fields. The UI and badges label them as self-declared.

## Local Setup With Docker

1. Copy `.env.example` to `.env`.
2. Set `AUTH_SECRET` to a long random value.
3. Run:

```bash
docker compose up --build
```

The web app will run at `http://localhost:3000`. Docker Compose starts PostgreSQL, pushes the Prisma schema, seeds demo data, and starts the local Next.js server.

## Demo Accounts

All seeded users use this password:

```text
Password12345!
```

- `admin@example.com` administrator
- `employer@example.com` employer
- `recruiter@example.com` recruiter
- `maya@example.com` verified professional
- `diego@example.com` verified professional
- `pending@example.com` professional with private pending verification profile

## Useful Commands

```bash
npm install
npm run dev
npm run db:push
npm run db:seed
npm run typecheck
npm run test
```

## REST API Overview

- `POST /api/register`
- `POST /api/auth/email/verify`
- `POST /api/auth/password-reset/request`
- `POST /api/auth/password-reset/confirm`
- `POST /api/auth/2fa/setup`
- `POST /api/auth/2fa/verify`
- `GET, POST /api/verification/identity`
- `POST /api/verification/webhook`
- `GET, PUT /api/profile`
- `POST /api/uploads/resume`
- `GET, POST /api/network`
- `GET, POST, PATCH /api/feed`
- `GET, POST, PATCH /api/companies`
- `GET, POST, PATCH /api/jobs`
- `GET, POST /api/messages`
- `GET /api/search`
- `GET, PATCH /api/admin`

Mutating application routes require an `x-csrf-token` header matching the `csrf-token` cookie. The frontend fetch helper obtains this token from `/api/security/csrf`.

## Verification Providers

Set `VERIFICATION_PROVIDER` to one of:

- `mock`
- `persona`
- `veriff`
- `onfido`

The external provider classes are intentionally isolated behind `src/lib/verification/providers.ts` so production credentials and SDK calls can be added without touching profile, audit, or admin logic.

## Security Notes

- Passwords are hashed with bcrypt.
- Role-based access control protects employer and admin APIs.
- Rate limiting is provided for sensitive endpoints. For multi-instance production deployments, replace the in-memory bucket with Redis or Upstash.
- CSRF protection covers mutating app APIs.
- Uploads validate type and size. Identity documents are not stored; resumes are stored as user file assets.
- Audit logs record verification, document deletion, profile updates, job applications, company events, and admin actions.
