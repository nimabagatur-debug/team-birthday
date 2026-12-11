# Team Birthday Album

A private birthday celebration site for the team: upcoming birthdays with live countdowns and confetti, Pinterest-style photo albums, birthday wishes with emoji reactions, a monthly birthday calendar and an admin dashboard.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres with row-level security, private Storage)

---

## 1. Try it locally (no setup needed)

```bash
npm install
npm run dev
```

Open http://localhost:3000. If no Supabase keys are set, the site runs in **demo mode**: it shows the team's birthdays, you don't need to sign in, and changes are not saved.

## 2. Connect Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and click **Run**.
   This creates the tables, security rules and the private `media` photo bucket (images only, 10 MB limit).
3. Run `supabase/seed.sql` to add the 28 Transmission Team colleagues and their birthdays. Albums, photos and wishes start empty.
4. Copy `.env.example` to `.env.local` and fill in the two values from **Project Settings → API**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
   Optional: `NEXT_PUBLIC_TIME_ZONE` (defaults to `Asia/Ulaanbaatar`). This sets when "today" changes over to the next day.
5. In **Authentication → URL Configuration**, set **Site URL** to your site address. Add `https://YOUR-SITE/auth/callback` (and `http://localhost:3000/auth/callback`) under **Redirect URLs**.

### Logins (usernames, created in advance)
- There is no sign-up. Everyone signs in with a **username** and **password**, for example `davaasuren`.
- Create all 28 accounts at once by running `create-users.sql` in the SQL Editor. This file is kept outside the project and contains passwords, so never upload it to GitHub.
- `nyambaatar` is the admin. You can change roles in **Admin → Users & permissions**.
- People can change their password in **Account settings**. To reset a forgotten password, use the snippet at the bottom of `create-users.sql`.
- Extra lock: in Supabase, go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**.

### 2027 only
The album covers **January 1 – December 31, 2027** (Ulaanbaatar time).
- **Before 2027:** the site shows a countdown to January 1. Wishes, photo uploads, likes and reactions are closed. Admins can still add people, invites and albums so everything is ready.
- **During 2027:** everyone can add wishes and photos. The calendar and upcoming birthdays show 2027 dates only.
- **After 2027:** the album becomes view-only. Only admins can still remove things.
- These limits are enforced in the app and again in the database (`album_open()` in `schema.sql`). Albums must have a 2027 celebration date, and wishes must be for 2027.
- **Preview a 2027 date in demo mode:** run with no Supabase keys and set `NEXT_PUBLIC_DEMO_TODAY=2027-03-15` (any date) in `.env.local`. This setting is ignored once Supabase is connected.

### Greetings only on the birthday
- Greetings can be sent only on the person's 2027 birthday.
- If the birthday falls on a weekend or public holiday, greetings can also be sent on the working day before and the working day after.
- Public holidays are edited in **Admin → Holidays**, which comes pre-filled with Mongolia's 2027 holidays.
- Photo uploads and emoji reactions stay open all year.

## 3. Deploy to Vercel

Push the project to GitHub, import it in Vercel, add the two `NEXT_PUBLIC_SUPABASE_*` environment variables, and deploy.

---

## What's inside

| Page | What it does |
|---|---|
| `/` | Hero collage, upcoming birthdays (today's card has confetti), recent albums, team memories |
| `/calendar` | Monthly calendar with profile photos on birthdays, department filter, list of the month's birthdays |
| `/albums` | All albums with search, department and year filters |
| `/albums/[slug]` | Cover, photo gallery, full-screen viewer (keyboard and swipe), likes, downloads, drag-and-drop upload, sharing, wishes |
| `/people/[id]` | A person's birthday page: countdown, wishes wall, their albums |
| `/memories` | Every photo from every album |
| `/about` | Team grouped by department, with stats |
| `/admin` | Employees, departments, albums, photos, wishes, users, roles and invites |
| `/account` | Change your display name and profile picture |

**Security**
- Every page requires sign-in (`middleware.ts`).
- Every table uses row-level security. Members can read everything and write only their own wishes, likes and photos. Admins can manage everything.
- Photos are stored in a private bucket and shown through signed URLs that expire after 6 hours.
- Uploads are checked for image type and size twice: in the browser, and again by the bucket settings.
- Members can only upload into their own folder. They can delete only their own photos and wishes.
- Members can't give themselves the admin role (blocked by a database trigger).

**Hero photos:** until the team uploads at least 8 photos, the homepage collage shows free Unsplash celebration photos. After that it shows your own team's latest photos automatically.

**Adding albums:** after a birthday, go to **Admin → Albums → Create album**. Then everyone can upload photos to it.
