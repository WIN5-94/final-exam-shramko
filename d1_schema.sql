-- =============================================================
-- Library Tracker — Cloudflare D1 schema (SQLite)
-- Author: Zlata Shramko
-- Run once: Cloudflare → Storage & Databases → D1 → your database →
-- Console → paste this whole file → Execute.
-- Safe to run again: tables are created only if missing, demo data
-- is added only to empty tables.
-- =============================================================

-- ---------- 1. Library tables ----------

-- Free copies are NOT stored: free = total_copies - active loans.
CREATE TABLE IF NOT EXISTS books (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT    NOT NULL CHECK (length(trim(title)) > 0),
  author       TEXT    NOT NULL CHECK (length(trim(author)) > 0),
  year         INTEGER CHECK (year BETWEEN 1800 AND 2100),
  total_copies INTEGER NOT NULL DEFAULT 1 CHECK (total_copies >= 1),
  isbn         TEXT,                                      -- optional, for the cover picture
  description  TEXT    CHECK (length(description) <= 1000), -- optional summary
  created_at   TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS members (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL CHECK (length(trim(name)) > 0),
  email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- returned_at IS NULL → the loan is still active. Dates are 'YYYY-MM-DD'.
CREATE TABLE IF NOT EXISTS loans (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id     INTEGER NOT NULL REFERENCES books(id)   ON DELETE CASCADE,
  member_id   INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  loan_date   TEXT    NOT NULL,
  due_date    TEXT    NOT NULL,
  returned_at TEXT,
  created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (due_date > loan_date)
);
CREATE INDEX IF NOT EXISTS loans_member_idx ON loans(member_id);
CREATE INDEX IF NOT EXISTS loans_book_idx   ON loans(book_id);

-- ---------- 2. Accounts ----------

-- An account is linked to a member by the same email.
-- The password is never stored: only a PBKDF2 hash and its random salt.
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Logged-in browsers: a random token in an HttpOnly cookie.
CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

-- ---------- 3. Demo data: science fiction ----------

INSERT INTO books (title, author, year, total_copies, isbn, description)
SELECT column1, column2, column3, column4, column5, column6 FROM (VALUES
  ('Dune', 'Frank Herbert', 1965, 3, '9780441172719',
   'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the most valuable substance in the universe, the spice, and finds his own destiny among the desert people, the Fremen.'),
  ('Foundation', 'Isaac Asimov', 1951, 2, '9780553293357',
   'Mathematician Hari Seldon predicts the fall of the Galactic Empire and thirty thousand years of dark ages. To shorten them, he creates the Foundation, a community of scientists at the edge of the galaxy.'),
  ('Neuromancer', 'William Gibson', 1984, 1, '9780441569595',
   'Case, a hacker who has lost the ability to enter the network, gets one last chance: a mysterious employer will cure him if he breaks into the best-protected artificial intelligence in cyberspace.'),
  ('The Left Hand of Darkness', 'Ursula K. Le Guin', 1969, 2, '9780441478125',
   'Genly Ai, an envoy from Earth, arrives on the icy planet Gethen, whose people have no fixed sex. To bring them into an alliance of worlds, he must first learn to trust and to understand.'),
  ('Fahrenheit 451', 'Ray Bradbury', 1953, 2, '9781451673319',
   'In a future where books are forbidden, fireman Guy Montag burns them. Meeting a curious young neighbour makes him wonder what is hidden in the books he destroys.'),
  ('The Martian', 'Andy Weir', 2011, 3, '9780553418026',
   'Astronaut Mark Watney is left alone on Mars after his crew believes he has died. With science, humour and very few potatoes, he has to survive until help can reach him.'),
  ('Hyperion', 'Dan Simmons', 1989, 1, '9780553283686',
   'Seven pilgrims travel to the distant world of Hyperion to meet a mysterious creature, the Shrike. On the way, each of them tells the story of why they came.'),
  ('The Three-Body Problem', 'Liu Cixin', 2008, 2, '9780765382030',
   'During China''s Cultural Revolution a secret project sends a signal into space, and someone answers. Decades later, scientist Wang Miao discovers what this contact means for humanity.'),
  ('Solaris', 'Stanisław Lem', 1961, 1, '9780156027601',
   'Psychologist Kris Kelvin arrives at a research station above the ocean planet Solaris. The living ocean begins to create visitors from the scientists'' memories.'),
  ('Project Hail Mary', 'Andy Weir', 2021, 2, '9780593135204',
   'Ryland Grace wakes up on a spaceship far from Earth with no memory of who he is. Slowly he realises he is humanity''s last hope to save the Sun, and he may not be alone.')
)
WHERE NOT EXISTS (SELECT 1 FROM books);

INSERT INTO members (name, email)
SELECT column1, column2 FROM (VALUES
  ('Alice Novak',   'alice.novak@school.example'),
  ('Ben Carter',    'ben.carter@school.example'),
  ('Chloe Martin',  'chloe.martin@school.example'),
  ('Daniel Kim',    'daniel.kim@school.example'),
  ('Emma Petrenko', 'emma.petrenko@school.example')
)
WHERE NOT EXISTS (SELECT 1 FROM members);

-- Alice has 2 active loans (the limit), Ben has 1 overdue, Neuromancer is fully
-- borrowed. Returned loans are the reading history shown in the profile.
INSERT INTO loans (book_id, member_id, loan_date, due_date, returned_at)
SELECT b.id, m.id, v.column3, date(v.column3, '+14 days'), v.column4
FROM (VALUES
  ('Dune',           'alice.novak@school.example',  date('now', '-3 days'),  NULL),
  ('Neuromancer',    'alice.novak@school.example',  date('now', '-5 days'),  NULL),
  ('Foundation',     'ben.carter@school.example',   date('now', '-20 days'), NULL),
  ('Solaris',        'chloe.martin@school.example', date('now', '-30 days'), date('now', '-18 days')),
  ('Solaris',        'alice.novak@school.example',  date('now', '-40 days'), date('now', '-30 days')),
  ('Fahrenheit 451', 'alice.novak@school.example',  date('now', '-60 days'), date('now', '-50 days')),
  ('The Martian',    'alice.novak@school.example',  date('now', '-90 days'), date('now', '-78 days')),
  ('Dune',           'ben.carter@school.example',   date('now', '-45 days'), date('now', '-33 days'))
) AS v
JOIN books   b ON b.title = v.column1
JOIN members m ON m.email = v.column2
WHERE NOT EXISTS (SELECT 1 FROM loans);
