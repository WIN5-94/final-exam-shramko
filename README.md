# Library Tracker — Final Exam Part 2

**Student:** Zlata Shramko · **Project:** 3. Library Tracker (books, members, loans)
**Theme:** Pastel School · **Data topic:** Science fiction

A small web app for a school sci-fi library: add books and members, search books,
borrow and return books, and see overdue loans in red.
The interface is available in **English, Русский and Кыргызча** (EN / RU / KY buttons in the header).

**Design:** editorial "Pastel School" layout — big serif headings (Playfair Display), lavender & pink
pastels with deep plum and iridescent gradients, CSS-only book covers (no images), a live stats strip
(books, members, active loans, overdue), filter pills (All / Available / All borrowed) and a gradient
"Borrow a book" band. Lots of animations (hero, scroll reveal, cards, counters, sparkles); they switch off
when the system asks for reduced motion.

**Covers:** real book covers from the free [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers),
found by the book's ISBN (`books.isbn`). A book without an ISBN, or whose cover cannot load, shows a pastel gradient.

**Book details:** click a cover or a title (catalog, loans, profile shelves) to open a window with the big
cover, a short description (`books.description`; RU/KY texts for the demo books are in `i18n.js`),
availability, how many times the book was borrowed, the next return date when no copy is free
(`bookInfo()` in `logic.js`) and a "Borrow this book" button.

**Accounts & profile:** readers can sign up and log in. An account is linked to a member by the same email.
The profile shows the reader's avatar, books read, books reading now (with due dates, overdue in red),
the reading history and the favourite author (`memberProfile()` in `logic.js`).

## Rules

| Rule | Where in code |
|------|---------------|
| A member can have **max 2 active loans** | `canBorrow()` in `logic.js` |
| No loan without a **free copy** (free = copies − active loans) | `countFreeCopies()`, `canBorrow()` |
| Due date = loan date **+ 14 days** | `calculateDueDate()` |
| **Overdue** = not returned and due date is in the past → shown in red | `isOverdue()`, `.overdue` in `style.css` |

## Files

| File | What it does |
|------|--------------|
| `index.html` | Page structure, forms with labels, loading / empty / error / success states, footer |
| `style.css` | Pastel School theme (lavender + pink), responsive at 375px and desktop |
| `logic.js` | Pure business rules only (no DOM, no Supabase); returns codes like `loanLimit` |
| `i18n.js` | Translations (EN / RU / KY), `t()` helper, remembers the chosen language |
| `app.js` | UI: rendering, forms, search, borrow/return, Supabase connection |
| `tests.html` | Opens in the browser and runs 5 unit tests on `logic.js` |
| `supabase_schema.sql` | Tables, Row Level Security, `anon` policies and sci-fi seed data |
| `d1_schema.sql` | The same tables for Cloudflare D1 (SQLite) + `users` and `sessions` for accounts |
| `functions/api/[[route]].js` | Cloudflare Pages Functions server: `/api/...` for data, borrowing rules and accounts |

## How to test

1. Open `tests.html` in a browser → it should say **5 / 5 tests passed**.
2. Open `index.html`. Without Supabase keys it runs in **demo mode** with sample data, so you can try:
   - Alice has 2 loans → borrowing a 3rd book is blocked.
   - Neuromancer has 0 free copies → borrowing it is blocked.
   - Ben's loan of Foundation is overdue → shown in red.
   - Search "weir" → shows only Andy Weir's books.
   - Click **RU** or **KY** → all labels, lists and messages switch language.
   - Click the **Neuromancer** cover → the details window says no copy is free and when the next one is back.
   - Click **Log in → Sign up** with the email `alice.novak@school.example` (any password, 6+ characters)
     → the profile shows Alice's 2 current books and 3 books she has already read.
   - In demo mode the data and accounts are kept in this browser (`localStorage`); passwords are stored
     only as SHA-256 hashes. Clear the site data to start again.

## Where the data lives

`app.js` chooses automatically when the page starts:

1. **Supabase** — if `SUPABASE_URL` / `SUPABASE_ANON_KEY` are filled in.
2. **Cloudflare D1** — if the site runs on Cloudflare Pages and `/api/health` answers.
3. **Demo** — otherwise (e.g. `index.html` opened from disk): data in this browser only.

## How to deploy on Cloudflare (site + D1 database)

1. **Create the database:** Cloudflare dashboard → **Storage & Databases → D1 SQL Database → Create** →
   name `library` → Create.
2. **Create the tables:** open the database → **Console** → paste all of `d1_schema.sql` → **Execute**.
   Check in **Tables**: `books` has 10 rows.
3. **Create the site:** **Workers & Pages → Create → Pages → Import an existing Git repository** →
   choose this repository → Framework preset **None**, build command and output directory **empty** →
   **Save and Deploy**.
4. **Connect the database to the site:** the Pages project → **Settings → Bindings → Add → D1 database** →
   Variable name **`DB`** (exactly), database **`library`** → Save.
5. **Redeploy** so the binding is used: **Deployments** → the latest one → **⋯ → Retry deployment**.
6. Open `https://<project>.pages.dev` — no "Demo mode" badge; sign up, reload, the account is still there.

Passwords are stored only as PBKDF2-SHA-256 hashes with a random salt; the login is an HttpOnly,
Secure session cookie. The server checks the rules again (max 2 active loans, a free copy needed,
due date +14 days), so they cannot be skipped by changing the page.

## How to connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste all of `supabase_schema.sql`, click **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.
4. Paste them at the top of `app.js`:
   ```js
   const CONFIG = {
     SUPABASE_URL: "https://xxxx.supabase.co",
     SUPABASE_ANON_KEY: "eyJ...",
   };
   ```
   Only the **anon** key belongs in the browser — never the `service_role` key or a password.
5. For sign up / log in: **Authentication → Providers → Email** must be enabled. For quick testing you can
   turn off **Confirm email**; otherwise readers confirm their address by email before logging in.

## How to deploy (GitHub Pages)

1. Push this repository to GitHub.
2. **Settings → Pages → Source:** "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site is live at `https://<username>.github.io/<repo>/`.
   (Netlify or Vercel also work: drag-and-drop the folder, no build step needed.)
