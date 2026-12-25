# Velu

Skills that move you forward. A site for Velu (David Ejere and Amaka Asadu):
the home and about pages, a page for the AI Advantage class, and an inquiry
form that collects what people need help with.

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
- `/unsubscribe` — stops the morning emails (linked from each one)
- `/enroll` — course enrollment
- `/admin/inquiries` — password-protected inbox: search and filter responses, see
  which topics are wanted, message people on WhatsApp or email, download the CSV

## Database (Turso)

```bash
turso db show <database> --url
turso db tokens create <database>
turso db shell <database> < prisma/turso/001_schema.sql
turso db shell <database> < prisma/turso/002_inquiry_autosave.sql
```

Run each file once, in order. `002` only adds columns and tables, and existing
responses count as submitted. `prisma db push` does not work against Turso.
Apply `002` and set the variables below before deploying the code that needs them.

## Environment variables (also set these on Vercel)

| Variable | What it is |
| --- | --- |
| `TURSO_DATABASE_URL` | `libsql://…` URL of the database |
| `TURSO_AUTH_TOKEN` | token for that database |
| `ADMIN_PASSWORD` | what you type on `/admin/login` |
| `ADMIN_TOKEN` | long random string that signs the admin cookie and makes edit links (required in production) |
| `SMTP_HOST`, `SMTP_PORT` | `smtp.gmail.com`, `465` |
| `SMTP_USER`, `SMTP_PASS` | the Gmail address and its app password |
| `EMAIL_FROM` | optional, e.g. `Velu <you@gmail.com>` |
| `TEAM_EMAILS` | who gets a copy of each submission and edit |
| `CRON_SECRET` | long random string that protects the morning job |
| `MAIL_DAILY_LIMIT` | optional, default 400 |
| `SITE_URL` | optional; the address used in email links |

## The inquiry form
- **Autosave.** Answers save as they are entered, and a copy stays in the
  browser until the server has them. Each save changes only the answers that
  were edited, and an older save is ignored, so a tab left open cannot undo
  newer answers. Pressing the button stores the whole form.
- **Edit links.** The confirmation email links to `/inquiry#edit=<secret>`. The
  secret stays after the `#`, so it is never sent to the server in a URL; only
  its hash is stored. A resend carries the same link, and a new email address
  cuts off the old one. Records are never looked up by email address.
- **Emails.** A confirmation to the person and a copy to the team, sent after
  the reply so a mail problem never loses a submission. Failures are retried by
  the daily job.

## Morning emails
The words are in `src/lib/morning-messages.ts`, one entry per date. A date with
no entry sends nothing. Set `LAUNCH_DATE` there to schedule the "5 days to go"
and launch-day messages; morning emails stop after it.

`vercel.json` runs the job at 06:00 and 07:00 UTC (7am and 8am in Lagos; on
Vercel's free plan it can start any time within that hour). The day's message
goes first, then anything that failed earlier. The second run finishes what the
first could not. No inbox gets the same day's message twice: one that may have
gone out when a connection dropped is not sent again.

To run it by hand:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/morning
```

Gmail allows about 500 emails a day. Past a few hundred people on the morning
list, move to an email service with your own domain.

## Tests

```bash
npm test
```

The database tests build a temporary file from the SQL in `prisma/turso/`; they
never touch Turso.

## Legacy Enugu funnel
`/join` and `/admin` belong to the earlier Enugu Creative Movement funnel. Their
styles were removed in the rebrand.
