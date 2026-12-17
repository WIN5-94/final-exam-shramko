-- =============================================================
-- Library Tracker — Supabase schema
-- Author: Zlata Shramko
-- Run this whole file once in Supabase → SQL Editor → New query.
-- =============================================================

-- ---------- 1. Tables ----------

-- Books: how many copies the library owns in total.
-- Free copies are NOT stored: free = total_copies - active loans.
create table if not exists public.books (
  id           bigint generated always as identity primary key,
  title        text    not null check (length(trim(title)) > 0),
  author       text    not null check (length(trim(author)) > 0),
  year         int     check (year between 1800 and 2100),
  total_copies int     not null default 1 check (total_copies >= 1),
  isbn         text,   -- optional; used to show the cover from Open Library
  description  text check (length(description) <= 1000), -- optional short summary
  created_at   timestamptz not null default now()
);

-- If the table was created by an older version of this script:
alter table public.books add column if not exists isbn text;
alter table public.books add column if not exists description text;

-- Members: people who can borrow books.
create table if not exists public.members (
  id         bigint generated always as identity primary key,
  name       text not null check (length(trim(name)) > 0),
  email      text not null unique,
  created_at timestamptz not null default now()
);

-- Loans: one row per borrowed book.
-- returned_at IS NULL  → the loan is still active.
-- due_date = loan_date + 14 days (calculated in logic.js).
create table if not exists public.loans (
  id          bigint generated always as identity primary key,
  book_id     bigint not null references public.books(id)   on delete cascade,
  member_id   bigint not null references public.members(id) on delete cascade,
  loan_date   date   not null default current_date,
  due_date    date   not null,
  returned_at date,
  created_at  timestamptz not null default now(),
  check (due_date > loan_date)
);

create index if not exists loans_member_idx on public.loans(member_id);
create index if not exists loans_book_idx   on public.loans(book_id);

-- ---------- 2. Row Level Security ----------

alter table public.books   enable row level security;
alter table public.members enable row level security;
alter table public.loans   enable row level security;

-- The web app uses only the public "anon" key.
-- Visitors (anon) and logged-in readers (authenticated) may read, add and
-- update rows — but NOT delete.
-- Registration uses Supabase Auth (Authentication → Providers → Email).
-- An account is linked to a member by the same email address.

drop policy if exists "anon select books" on public.books;
drop policy if exists "anon insert books" on public.books;
drop policy if exists "anon update books" on public.books;
create policy "anon select books" on public.books for select to anon, authenticated using (true);
create policy "anon insert books" on public.books for insert to anon, authenticated with check (true);
create policy "anon update books" on public.books for update to anon, authenticated using (true) with check (true);

drop policy if exists "anon select members" on public.members;
drop policy if exists "anon insert members" on public.members;
drop policy if exists "anon update members" on public.members;
create policy "anon select members" on public.members for select to anon, authenticated using (true);
create policy "anon insert members" on public.members for insert to anon, authenticated with check (true);
create policy "anon update members" on public.members for update to anon, authenticated using (true) with check (true);

drop policy if exists "anon select loans" on public.loans;
drop policy if exists "anon insert loans" on public.loans;
drop policy if exists "anon update loans" on public.loans;
create policy "anon select loans" on public.loans for select to anon, authenticated using (true);
create policy "anon insert loans" on public.loans for insert to anon, authenticated with check (true);
create policy "anon update loans" on public.loans for update to anon, authenticated using (true) with check (true);

grant select, insert, update on public.books, public.members, public.loans to anon, authenticated;

-- ---------- 3. Seed data (science fiction) ----------
-- Only inserted when the tables are empty, so the script is safe to re-run.

insert into public.books (title, author, year, total_copies, isbn)
select * from (values
  ('Dune',                          'Frank Herbert',       1965, 3, '9780441172719'),
  ('Foundation',                    'Isaac Asimov',        1951, 2, '9780553293357'),
  ('Neuromancer',                   'William Gibson',      1984, 1, '9780441569595'),
  ('The Left Hand of Darkness',     'Ursula K. Le Guin',   1969, 2, '9780441478125'),
  ('Fahrenheit 451',                'Ray Bradbury',        1953, 2, '9781451673319'),
  ('The Martian',                   'Andy Weir',           2011, 3, '9780553418026'),
  ('Hyperion',                      'Dan Simmons',         1989, 1, '9780553283686'),
  ('The Three-Body Problem',        'Liu Cixin',           2008, 2, '9780765382030'),
  ('Solaris',                       'Stanisław Lem',       1961, 1, '9780156027601'),
  ('Project Hail Mary',             'Andy Weir',           2021, 2, '9780593135204')
) as v(title, author, year, total_copies, isbn)
where not exists (select 1 from public.books);

-- Fill ISBNs for seed books that were inserted by an older version of this script.
update public.books b set isbn = v.isbn
from (values
  ('Dune', '9780441172719'), ('Foundation', '9780553293357'), ('Neuromancer', '9780441569595'),
  ('The Left Hand of Darkness', '9780441478125'), ('Fahrenheit 451', '9781451673319'),
  ('The Martian', '9780553418026'), ('Hyperion', '9780553283686'),
  ('The Three-Body Problem', '9780765382030'), ('Solaris', '9780156027601'),
  ('Project Hail Mary', '9780593135204')
) as v(title, isbn)
where b.title = v.title and b.isbn is null;

-- Short descriptions of the seed books (shown when a book is clicked).
update public.books b set description = v.description
from (values
  ('Dune', 'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the most valuable substance in the universe, the spice, and finds his own destiny among the desert people, the Fremen.'),
  ('Foundation', 'Mathematician Hari Seldon predicts the fall of the Galactic Empire and thirty thousand years of dark ages. To shorten them, he creates the Foundation, a community of scientists at the edge of the galaxy.'),
  ('Neuromancer', 'Case, a hacker who has lost the ability to enter the network, gets one last chance: a mysterious employer will cure him if he breaks into the best-protected artificial intelligence in cyberspace.'),
  ('The Left Hand of Darkness', 'Genly Ai, an envoy from Earth, arrives on the icy planet Gethen, whose people have no fixed sex. To bring them into an alliance of worlds, he must first learn to trust and to understand.'),
  ('Fahrenheit 451', 'In a future where books are forbidden, fireman Guy Montag burns them. Meeting a curious young neighbour makes him wonder what is hidden in the books he destroys.'),
  ('The Martian', 'Astronaut Mark Watney is left alone on Mars after his crew believes he has died. With science, humour and very few potatoes, he has to survive until help can reach him.'),
  ('Hyperion', 'Seven pilgrims travel to the distant world of Hyperion to meet a mysterious creature, the Shrike. On the way, each of them tells the story of why they came.'),
  ('The Three-Body Problem', 'During China''s Cultural Revolution a secret project sends a signal into space, and someone answers. Decades later, scientist Wang Miao discovers what this contact means for humanity.'),
  ('Solaris', 'Psychologist Kris Kelvin arrives at a research station above the ocean planet Solaris. The living ocean begins to create visitors from the scientists'' memories.'),
  ('Project Hail Mary', 'Ryland Grace wakes up on a spaceship far from Earth with no memory of who he is. Slowly he realises he is humanity''s last hope to save the Sun, and he may not be alone.')
) as v(title, description)
where b.title = v.title and b.description is null;

insert into public.members (name, email)
select * from (values
  ('Alice Novak',     'alice.novak@school.example'),
  ('Ben Carter',      'ben.carter@school.example'),
  ('Chloe Martin',    'chloe.martin@school.example'),
  ('Daniel Kim',      'daniel.kim@school.example'),
  ('Emma Petrenko',   'emma.petrenko@school.example')
) as v(name, email)
where not exists (select 1 from public.members);

-- A few loans: Alice has 2 active (at the limit), Ben has 1 overdue,
-- Neuromancer (1 copy) is fully borrowed. Returned loans are the reading
-- history shown in a member's profile.
insert into public.loans (book_id, member_id, loan_date, due_date, returned_at)
select b.id, m.id, v.loan_date, v.loan_date + 14, v.returned_at
from (values
  ('Dune',        'alice.novak@school.example',  current_date - 3,  null::date),
  ('Neuromancer', 'alice.novak@school.example',  current_date - 5,  null::date),
  ('Foundation',  'ben.carter@school.example',   current_date - 20, null::date),
  ('Solaris',     'chloe.martin@school.example', current_date - 30, current_date - 18),
  ('Solaris',        'alice.novak@school.example', current_date - 40, current_date - 30),
  ('Fahrenheit 451', 'alice.novak@school.example', current_date - 60, current_date - 50),
  ('The Martian',    'alice.novak@school.example', current_date - 90, current_date - 78),
  ('Dune',           'ben.carter@school.example',  current_date - 45, current_date - 33)
) as v(book_title, member_email, loan_date, returned_at)
join public.books   b on b.title = v.book_title
join public.members m on m.email = v.member_email
where not exists (select 1 from public.loans);
