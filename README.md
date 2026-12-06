# REFOPPS – Reform Opportunities
*Your gateway into opportunities around and beyond.* A Reform IT initiative.

Next.js 14 (App Router) + Neon Postgres. No external services besides Neon.

## What it does
- **Public:** browse and search opportunities, filter by **Scholarships, Boot camps, Internships, Jobs** (plus keyword, location, mode).
- **Applicants:** create an account, apply with a short note, phone and CV link, and track status under *My applications*.
- **Partners:** create a partner account, post and manage their own opportunities, and see/update their applicants.
- **Admin:** add opportunities, approve/reject partner posts, feature listings, verify partners, see every applicant.

### Approval rule (easy to change)
- Admin posts go live immediately.
- **Verified** partners go live immediately; **unverified** partners' posts wait in the admin queue (status *Pending*).
- To make every partner post live instantly, change `status = partner.verified ? 'published' : 'pending'` in `app/api/opportunities/route.js` (and the matching lines in `app/api/opportunities/[id]/route.js`).

## 1. Create the Neon database
1. Sign in at https://neon.tech and create a project (e.g. `refopps`).
2. Copy the **connection string** (Dashboard > Connection details). It looks like `postgresql://user:pass@ep-xxxx.neon.tech/neondb?sslmode=require`.

## 2. Run locally
Requires Node 20 or newer.
```bash
npm install
cp .env.example .env.local     # then edit .env.local
```
Fill in `.env.local`:
- `DATABASE_URL` – your Neon connection string
- `AUTH_SECRET` – a long random string (`openssl rand -hex 32`)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` – your first admin login

Then:
```bash
npm run db:setup      # creates the tables and your admin account
# optional: npm run db:sample   (adds 4 clearly-labelled sample listings)
npm run dev           # http://localhost:3000
```
Log in with the admin email and password, then open **Admin** to add opportunities.

## 3. Deploy (free)
1. Push this folder to a GitHub repository.
2. Import it at https://vercel.com/new.
3. Add `DATABASE_URL`, `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` as environment variables in Project Settings.
4. Deploy. (Run `npm run db:setup` once from your computer against the same Neon database.)

## Project map
| Path | Purpose |
|---|---|
| `db/schema.sql` | Tables: users, partners, opportunities, applications |
| `scripts/setup-db.mjs` | Creates tables + first admin (+ optional samples) |
| `lib/` | Database connection, auth (signed cookie), queries, validation |
| `app/` | Pages: home, opportunities, detail + apply, login/register, dashboard, manage, admin |
| `app/api/` | Auth, opportunities, applications, partner verification |
| `components/` | Navbar, cards, forms, action buttons |

## Roles
| Role | Created by | Can |
|---|---|---|
| `seeker` | Sign up (default) | Apply, track applications |
| `partner` | Sign up > "I'm a partner organisation" | Post/manage own opportunities, manage own applicants |
| `admin` | `npm run db:setup` | Everything, plus verifying partners |

## Notes
- Applicants share a **CV link** (Google Drive, LinkedIn…) instead of uploading files. File uploads can be added later (e.g. Cloudinary or Vercel Blob).
- Passwords are hashed (bcrypt); sessions are signed, httpOnly cookies valid for 7 days.
- Not included yet (good next steps): password reset by email, email notifications, applicant profiles, more categories than the four types.
