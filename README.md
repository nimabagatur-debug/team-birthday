# Team Birthday Album 2027

A website where colleagues leave birthday greetings (text and photos) for each other.
Greetings can be posted only on the birthday itself (Ulaanbaatar time), one per person,
and can't be edited afterwards.

## Files

| File | What it is |
|---|---|
| `index.html` | The page and its design |
| `app.js` | How the page works |
| `config.js` | Your Supabase address and key (you fill this in) |
| `setup.sql` | Creates the database, the 28 colleagues, the rules and photo storage (for a new project) |
| `upgrade-holidays.sql` | Adds the weekend and public holiday rule to an existing database |
| `upgrade-fun.sql` | Adds stickers, reactions and thank-you notes to an existing database |
| `images/` | The 8 birthday card pictures used on the boards (`card1.jpg` … `card8.jpg`) |

## Setup (about 15 minutes)

### 1. Create the database (Supabase, free)
1. Go to https://supabase.com, sign up, and click **New project**. Pick any name and password; region: Singapore or Tokyo (closest to Mongolia).
2. When the project is ready, open **SQL Editor → New query**.
3. Paste everything from `setup.sql` and click **Run**. You should see "Success".

### 2. Connect the website to the database
1. In Supabase, open **Project Settings → API** (or the **Connect** button).
2. Copy the **Project URL** and the **anon public** key.
3. Paste them into `config.js`:
   ```js
   supabaseUrl: 'https://abcdefgh.supabase.co',
   supabaseAnonKey: 'eyJhbGciOi...',
   ```
   The anon key is meant to be public, so it's safe in a website. Never put the
   **service_role** key in these files.

### 3. Publish on Vercel
1. Put the 4 files in one folder (or a GitHub repository).
2. On https://vercel.com click **Add New → Project**, import the repository
   (or drag the folder in with the Vercel CLI: `npx vercel`).
3. Framework preset: **Other**. No build command. Click **Deploy**.
4. Share the link with your team. No sign-up is needed to read or post.

## Everyday tasks

- **Check how a day looks:** add `?preview=2027-01-09` to the address. Posting is off in preview.
- **Delete a wrong greeting:** Supabase → **Table Editor → greetings**, select the row, delete it.
  (Nobody can delete or edit from the website.)
- **Add or change a colleague:** Supabase → **Table Editor → people**. The `id` must be lowercase
  letters and dashes, e.g. `bat-oyun`. The website picks up changes on reload.
- **Next year's album:** change `album: '2027'` to `'2028'` in `config.js` and redeploy.
  The 2027 greetings stay in the database.

## How the rules are protected

The database itself enforces the rules, not just the page:
- Posting is accepted only when today (Ulaanbaatar time) is the birthday, in the album year.
- One greeting per sender per birthday; you can't send one to yourself.
- No edit or delete from the website.
- Photos: JPG, PNG or WebP, up to 2 MB.

Anyone with the link can choose any name from the list, so it works on trust within the team.

## Changing the card pictures
Replace any `images/cardN.jpg` with your own picture (same name, JPG, under 500 KB). To change the page colours that go with a card, edit the `CARDS` list at the top of `app.js`.

## Fun features
- **Balloons** float up when someone opens a board on the birthday.
- **Coming up**: the next 3 birthdays with a countdown.
- **Star sign** under each name.
- **Who are you?** (top right): each person picks their name once on their device. It's used for reactions, thank-you notes and as the default sender name.
- **Reactions** ❤️ 🎉 😂 👏 on every greeting, any day of the album year. One of each per person; they can't be removed.
- **Stickers**: pick one of 8 stickers when posting a greeting.
- **Thank-you note**: the birthday person can post one note at the top of their board, from the birthday until 7 days after.
- **Year in review and team awards** appear on the All boards page from 1 December. Press Play for a slideshow you can show at the year-end party.

## Weekends and public holidays
If a birthday falls on a Saturday, Sunday or public holiday, greetings open on the last working day before it and stay open until the first working day after it. Example: a Sunday birthday is open Friday to Monday.
The public holidays are in Supabase **Table Editor → holidays**. Check the Tsagaan Sar and Chinggis Khaan dates when the government confirms them, and add the next year's holidays before starting a new album.
