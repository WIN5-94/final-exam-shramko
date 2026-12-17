// =============================================================
// functions/api/[[route]].js — the server of the Library Tracker
// on Cloudflare Pages Functions. Every request to /api/... comes here.
//
//   env.DB  = the Cloudflare D1 database (binding name "DB")
//
//   GET   /api/health          is the database ready?
//   GET   /api/data            all books, members and loans
//   POST  /api/books           add a book
//   POST  /api/members         add a member
//   POST  /api/loans           borrow a book (rules checked here too)
//   PATCH /api/loans/:id       return a book
//   POST  /api/auth/register   create an account (+ member) and log in
//   POST  /api/auth/login      log in
//   POST  /api/auth/logout     log out
//   GET   /api/auth/me         who is logged in?
//
// Errors are sent as { error: "key" }; the key is a translation key in i18n.js.
// =============================================================

const MAX_ACTIVE_LOANS = 2;  // special rule: max 2 active loans per member
const SESSION_DAYS = 30;
const PBKDF2_ITERATIONS = 100000; // the maximum Cloudflare Workers allow

export async function onRequest({ request, env, params }) {
  if (!env.DB) return json({ error: "noDatabase" }, 503);

  const route = (params.route || []).join("/"); // "loans/5" for /api/loans/5
  const method = request.method;

  try {
    if (method === "GET" && route === "health") return await health(env);
    if (method === "GET" && route === "data") return await getData(env);
    if (method === "POST" && route === "books") return await addBook(env, await readBody(request));
    if (method === "POST" && route === "members") return await addMember(env, await readBody(request));
    if (method === "POST" && route === "loans") return await addLoan(env, await readBody(request));
    if (method === "PATCH" && /^loans\/\d+$/.test(route)) {
      return await returnLoan(env, Number(route.split("/")[1]), await readBody(request));
    }
    if (method === "POST" && route === "auth/register") return await register(env, await readBody(request));
    if (method === "POST" && route === "auth/login") return await login(env, await readBody(request));
    if (method === "POST" && route === "auth/logout") return await logout(env, request);
    if (method === "GET" && route === "auth/me") return await me(env, request);
    return json({ error: "errGeneric" }, 404);
  } catch (err) {
    console.error(err); // visible in Cloudflare → your project → Functions logs
    return json({ error: "errGeneric" }, 500);
  }
}

// ---------- Small helpers ----------

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(String(text || ""));
const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
const todayUTC = () => new Date().toISOString().slice(0, 10);
const cleanIsbn = (isbn) => String(isbn || "").replace(/[\s-]/g, "").toUpperCase();

function randomHex(bytes) {
  const array = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- Library data ----------

async function health(env) {
  try {
    await env.DB.prepare("SELECT 1 FROM books LIMIT 1").all();
    return json({ ok: true });
  } catch {
    return json({ error: "dbNotReady" }, 503); // d1_schema.sql has not been run yet
  }
}

async function getData(env) {
  const [books, members, loans] = await env.DB.batch([
    env.DB.prepare("SELECT id, title, author, year, total_copies, isbn, description FROM books ORDER BY title"),
    env.DB.prepare("SELECT id, name, email FROM members ORDER BY name"),
    env.DB.prepare("SELECT id, book_id, member_id, loan_date, due_date, returned_at FROM loans ORDER BY due_date"),
  ]);
  return json({ books: books.results, members: members.results, loans: loans.results });
}

async function addBook(env, body) {
  const title = String(body.title || "").trim();
  const author = String(body.author || "").trim();
  const year = body.year === null || body.year === "" || body.year === undefined ? null : Number(body.year);
  const copies = Number(body.total_copies);
  const isbn = cleanIsbn(body.isbn) || null;
  const description = String(body.description || "").trim() || null;

  // the same rules as validateBook() in logic.js
  if (!title) return json({ error: "titleRequired" }, 400);
  if (title.length > 200) return json({ error: "titleTooLong" }, 400);
  if (author.length < 2) return json({ error: "authorShort" }, 400);
  if (year !== null && (!Number.isInteger(year) || year < 1800 || year > new Date().getFullYear())) {
    return json({ error: "yearInvalid" }, 400);
  }
  if (!Number.isInteger(copies) || copies < 1 || copies > 50) return json({ error: "copiesInvalid" }, 400);
  if (isbn && !/^(\d{9}[\dX]|\d{13})$/.test(isbn)) return json({ error: "isbnInvalid" }, 400);
  if (description && description.length > 1000) return json({ error: "descriptionTooLong" }, 400);

  await env.DB.prepare(
    "INSERT INTO books (title, author, year, total_copies, isbn, description) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(title, author, year, copies, isbn, description).run();
  return json({ ok: true }, 201);
}

async function addMember(env, body) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  if (name.length < 2) return json({ error: "nameShort" }, 400);
  if (!isEmail(email)) return json({ error: "emailInvalid" }, 400);

  const existing = await env.DB.prepare("SELECT id FROM members WHERE email = ?").bind(email).first();
  if (existing) return json({ error: "emailExists" }, 409);

  await env.DB.prepare("INSERT INTO members (name, email) VALUES (?, ?)").bind(name, email).run();
  return json({ ok: true }, 201);
}

// Borrow a book. The page checks the rules first (logic.js → canBorrow),
// and the server checks them again, so nobody can break them.
async function addLoan(env, body) {
  const book = await env.DB.prepare("SELECT id, title, total_copies FROM books WHERE id = ?").bind(Number(body.book_id)).first();
  const member = await env.DB.prepare("SELECT id, name FROM members WHERE id = ?").bind(Number(body.member_id)).first();
  if (!member) return json({ error: "noMember" }, 400);
  if (!book) return json({ error: "noBook" }, 400);

  const borrowed = await env.DB.prepare("SELECT COUNT(*) AS n FROM loans WHERE book_id = ? AND returned_at IS NULL")
    .bind(book.id).first();
  if (book.total_copies - borrowed.n <= 0) {
    return json({ error: "noFreeCopies", params: { title: book.title } }, 409);
  }

  const active = await env.DB.prepare("SELECT COUNT(*) AS n FROM loans WHERE member_id = ? AND returned_at IS NULL")
    .bind(member.id).first();
  if (active.n >= MAX_ACTIVE_LOANS) {
    return json({ error: "loanLimit", params: { name: member.name, max: MAX_ACTIVE_LOANS } }, 409);
  }

  // due date = loan date + 14 days (calculated by SQLite)
  const loanDate = isDate(body.loan_date) ? body.loan_date : todayUTC();
  await env.DB.prepare(
    "INSERT INTO loans (book_id, member_id, loan_date, due_date) VALUES (?, ?, ?, date(?, '+14 days'))"
  ).bind(book.id, member.id, loanDate, loanDate).run();
  return json({ ok: true }, 201);
}

async function returnLoan(env, id, body) {
  const returnedAt = isDate(body.returned_at) ? body.returned_at : todayUTC();
  const result = await env.DB.prepare("UPDATE loans SET returned_at = ? WHERE id = ? AND returned_at IS NULL")
    .bind(returnedAt, id).run();
  if (result.meta.changes === 0) return json({ error: "errGeneric" }, 404);
  return json({ ok: true });
}

// ---------- Accounts ----------

// PBKDF2-SHA-256 hash of the password with a random salt (hex string).
async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Creates a session and returns the cookie that keeps the browser logged in.
async function startSession(env, email) {
  const token = randomHex(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(new Date().toISOString()).run(); // tidy up
  await env.DB.prepare("INSERT INTO sessions (token, email, expires_at) VALUES (?, ?, ?)").bind(token, email, expires).run();
  return `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}`;
}

function sessionToken(request) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)session=([a-f0-9]+)/);
  return match ? match[1] : null;
}

async function register(env, body) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  // the same rules as validateRegistration() in logic.js
  if (name.length < 2) return json({ error: "nameShort" }, 400);
  if (!isEmail(email)) return json({ error: "emailInvalid" }, 400);
  if (password.length < 6) return json({ error: "passwordShort" }, 400);

  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) return json({ error: "accountExists" }, 409);

  const salt = randomHex(16);
  const hash = await hashPassword(password, salt);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO users (email, password_hash, salt) VALUES (?, ?, ?)").bind(email, hash, salt),
    // the member row for this email, unless the librarian already added it
    env.DB.prepare("INSERT INTO members (name, email) SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM members WHERE email = ?)")
      .bind(name, email, email),
  ]);
  return json({ email }, 201, { "Set-Cookie": await startSession(env, email) });
}

async function login(env, body) {
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const user = await env.DB.prepare("SELECT email, password_hash, salt FROM users WHERE email = ?").bind(email).first();
  if (!user || (await hashPassword(password, user.salt)) !== user.password_hash) {
    return json({ error: "wrongLogin" }, 401);
  }
  return json({ email: user.email }, 200, { "Set-Cookie": await startSession(env, user.email) });
}

async function logout(env, request) {
  const token = sessionToken(request);
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
  return json({ ok: true }, 200, { "Set-Cookie": "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
}

async function me(env, request) {
  const token = sessionToken(request);
  if (!token) return json({ email: null });
  const session = await env.DB.prepare("SELECT email, expires_at FROM sessions WHERE token = ?").bind(token).first();
  if (!session || new Date(session.expires_at) < new Date()) return json({ email: null });
  return json({ email: session.email });
}
