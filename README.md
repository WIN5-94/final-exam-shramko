# Library Tracker — Final Exam Part 2

**Student:** Zlata Shramko · **Project:** 3. Library Tracker (books, members, loans)
**Theme:** Pastel School · **Data topic:** Science fiction

A small web app for a school sci-fi library: add books and members, search books,
borrow and return books, and see overdue loans in red.
The interface is available in **English, Русский and Кыргызча** (EN / RU / KY buttons in the header).

**Design:** editorial "Pastel School" layout — big serif headings (Playfair Display), lavender & pink
pastels with deep plum and iridescent gradients, CSS-only book covers (no images), a live stats strip
(books, members, active loans, overdue), filter pills (All / Available / All borrowed) and a gradient
"Borrow a book" band.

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

## How to test

1. Open `tests.html` in a browser → it should say **5 / 5 tests passed**.
2. Open `index.html`. Without Supabase keys it runs in **demo mode** with sample data, so you can try:
   - Alice has 2 loans → borrowing a 3rd book is blocked.
   - Neuromancer has 0 free copies → borrowing it is blocked.
   - Ben's loan of Foundation is overdue → shown in red.
   - Search "weir" → shows only Andy Weir's books.
   - Click **RU** or **KY** → all labels, lists and messages switch language.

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

## How to deploy (GitHub Pages)

1. Push this repository to GitHub.
2. **Settings → Pages → Source:** "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site is live at `https://<username>.github.io/<repo>/`.
   (Netlify or Vercel also work: drag-and-drop the folder, no build step needed.)
