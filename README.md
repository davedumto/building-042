# Velu

Skills that move you forward. A site for Velu (David Ejere and Amaka Asadu):
about page, the AI Advantage course, and an AI inquiry that collects what
people want to learn.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4
- Prisma 6 on Turso (libSQL), with a local SQLite file as the offline fallback

## Run locally

```bash
cp .env.example .env.local    # then fill in the values
npm install
npm run dev                   # http://localhost:3000
```

With `TURSO_DATABASE_URL` empty, the app uses `prisma/dev.db`. Create it with:

```bash
DATABASE_URL="file:./dev.db" npx prisma db push
```

## Pages
- `/` — the site
- `/inquiry` — the form that collects what people want to learn
- `/enroll` — course enrollment
- `/admin/inquiries` — password-protected inbox: search and filter responses, see
  which topics are wanted, message people on WhatsApp or email, download the CSV

## Database (Turso)

```bash
turso db show <database> --url
turso db tokens create <database>
turso db shell <database> < prisma/turso/001_schema.sql
```

That file creates every table the app uses. `prisma db push` does not work
against Turso.

## Environment variables (also set these on Vercel)

| Variable | What it is |
| --- | --- |
| `TURSO_DATABASE_URL` | `libsql://…` URL of the database |
| `TURSO_AUTH_TOKEN` | token for that database |
| `ADMIN_PASSWORD` | what you type on `/admin/login` |
| `ADMIN_TOKEN` | long random string that signs the admin cookie (required in production) |

## Tests

```bash
npm test
```

## Legacy Enugu funnel
`/join` and `/admin` belong to the earlier Enugu Creative Movement funnel. Their
styles were removed in the rebrand.
