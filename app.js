// =============================================================
// app.js — UI wiring for the Library Tracker.
// Rules live in logic.js (LibraryLogic), texts in i18n.js (t()). This file only:
//   1) talks to the database (Supabase, Cloudflare D1, or demo data),
//   2) renders the page and its states (loading / empty / error / success),
//   3) handles forms and buttons.
// =============================================================

// ---------- 1. Config ----------
// Where the data lives is chosen automatically when the page starts:
//   1) Supabase keys pasted below            → Supabase
//   2) the site runs on Cloudflare Pages      → Cloudflare D1 (functions/api, binding "DB")
//   3) otherwise (e.g. index.html opened from disk) → demo data in this browser
// Supabase → Project Settings → API. Use ONLY the public "anon" key,
// never the service_role key or a database password.
const CONFIG = {
  SUPABASE_URL: "PASTE_YOUR_SUPABASE_URL_HERE",
  SUPABASE_ANON_KEY: "PASTE_YOUR_SUPABASE_ANON_KEY_HERE",
};

const L = LibraryLogic;

// The Supabase keys are filled in (not the placeholders).
const SUPABASE_CONFIGURED =
  !CONFIG.SUPABASE_URL.startsWith("PASTE_") && !CONFIG.SUPABASE_ANON_KEY.startsWith("PASTE_");

// ---------- 2. Data layer: the same functions for Supabase, Cloudflare and demo ----------
// Data:     loadAll, addBook, addMember, addLoan, returnLoan
// Accounts: currentEmail, signUp, signIn, signOut
// An account is linked to a member by the same email address.

// An error whose text is a translation key (shown to the user in their language).
// params fill the {placeholders}, e.g. { name: "Alice Novak", max: 2 }.
function userError(messageKey, params = {}) {
  const err = new Error(messageKey);
  err.messageKey = messageKey;
  err.params = params;
  return err;
}

// Cloudflare: the page talks to our own server in functions/api/[[route]].js,
// which stores everything in the D1 database. The login lives in an HttpOnly cookie.
function createCloudflareApi() {
  async function call(method, path, body) {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw userError(data.error || "errGeneric", data.params);
    return data;
  }

  return {
    loadAll: () => call("GET", "data"),
    addBook: (book) => call("POST", "books", book),
    addMember: (member) => call("POST", "members", member),
    addLoan: (loan) => call("POST", "loans", loan),
    returnLoan: (id, date) => call("PATCH", `loans/${id}`, { returned_at: date }),

    async currentEmail() {
      return (await call("GET", "auth/me")).email;
    },
    async signUp(form) {
      await call("POST", "auth/register", form);
      return { needsConfirmation: false };
    },
    async signIn(form) {
      await call("POST", "auth/login", form);
    },
    async signOut() {
      await call("POST", "auth/logout");
    },
  };
}

// Is the Cloudflare server there? "ok" | "noDatabase" | "dbNotReady" | null (no server: demo)
async function checkCloudflare() {
  if (!location.protocol.startsWith("http")) return null; // opened from disk
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const data = await response.json();
    if (response.ok && data.ok) return "ok";
    return data.error === "noDatabase" || data.error === "dbNotReady" ? data.error : null;
  } catch {
    return null; // no /api here (another static host, or local preview)
  }
}

function createSupabaseApi() {
  const db = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

  // Throws a readable error if Supabase returned one.
  function check({ data, error }) {
    if (error) {
      const err = new Error(error.message);
      if (error.code === "23505") err.messageKey = "emailTaken"; // duplicate email
      throw err;
    }
    return data;
  }

  return {
    async loadAll() {
      const [books, members, loans] = await Promise.all([
        db.from("books").select("*").order("title"),
        db.from("members").select("*").order("name"),
        db.from("loans").select("*").order("due_date"),
      ]);
      return { books: check(books), members: check(members), loans: check(loans) };
    },
    async addBook(book) {
      check(await db.from("books").insert(book));
    },
    async addMember(member) {
      check(await db.from("members").insert(member));
    },
    async addLoan(loan) {
      check(await db.from("loans").insert(loan));
    },
    async returnLoan(id, date) {
      check(await db.from("loans").update({ returned_at: date }).eq("id", id));
    },

    // ----- Accounts (Supabase Auth) -----
    async currentEmail() {
      const { data } = await db.auth.getSession();
      return data.session ? data.session.user.email : null;
    },
    async signUp({ name, email, password }) {
      const { data, error } = await db.auth.signUp({ email, password, options: { data: { name } } });
      if (error) throw /already/i.test(error.message) ? userError("accountExists") : error;
      if (data.user && data.user.identities && data.user.identities.length === 0) throw userError("accountExists");
      // create the member row for this email, unless the librarian already added it
      const existing = check(await db.from("members").select("id").eq("email", email));
      if (existing.length === 0) check(await db.from("members").insert({ name, email }));
      return { needsConfirmation: !data.session }; // true when "Confirm email" is on in Supabase
    },
    async signIn({ email, password }) {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw userError(/confirm/i.test(error.message) ? "confirmEmail" : "wrongLogin");
    },
    async signOut() {
      await db.auth.signOut();
    },
  };
}

// Demo database: lives in this browser (localStorage), so it survives a page reload.
const DEMO_DB_KEY = "library-demo-db";

function createDemoSeed() {
  const daysAgo = (n) => L.todayISO(new Date(Date.now() - n * 86400000));
  return {
    books: [
      { id: 1, title: "Dune", author: "Frank Herbert", year: 1965, total_copies: 3, isbn: "9780441172719",
        description: "On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the most valuable substance in the universe, the spice, and finds his own destiny among the desert people, the Fremen." },
      { id: 2, title: "Foundation", author: "Isaac Asimov", year: 1951, total_copies: 2, isbn: "9780553293357",
        description: "Mathematician Hari Seldon predicts the fall of the Galactic Empire and thirty thousand years of dark ages. To shorten them, he creates the Foundation, a community of scientists at the edge of the galaxy." },
      { id: 3, title: "Neuromancer", author: "William Gibson", year: 1984, total_copies: 1, isbn: "9780441569595",
        description: "Case, a hacker who has lost the ability to enter the network, gets one last chance: a mysterious employer will cure him if he breaks into the best-protected artificial intelligence in cyberspace." },
      { id: 4, title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", year: 1969, total_copies: 2, isbn: "9780441478125",
        description: "Genly Ai, an envoy from Earth, arrives on the icy planet Gethen, whose people have no fixed sex. To bring them into an alliance of worlds, he must first learn to trust and to understand." },
      { id: 5, title: "Fahrenheit 451", author: "Ray Bradbury", year: 1953, total_copies: 2, isbn: "9781451673319",
        description: "In a future where books are forbidden, fireman Guy Montag burns them. Meeting a curious young neighbour makes him wonder what is hidden in the books he destroys." },
      { id: 6, title: "The Martian", author: "Andy Weir", year: 2011, total_copies: 3, isbn: "9780553418026",
        description: "Astronaut Mark Watney is left alone on Mars after his crew believes he has died. With science, humour and very few potatoes, he has to survive until help can reach him." },
      { id: 7, title: "Hyperion", author: "Dan Simmons", year: 1989, total_copies: 1, isbn: "9780553283686",
        description: "Seven pilgrims travel to the distant world of Hyperion to meet a mysterious creature, the Shrike. On the way, each of them tells the story of why they came." },
      { id: 8, title: "The Three-Body Problem", author: "Liu Cixin", year: 2008, total_copies: 2, isbn: "9780765382030",
        description: "During China's Cultural Revolution a secret project sends a signal into space, and someone answers. Decades later, scientist Wang Miao discovers what this contact means for humanity." },
      { id: 9, title: "Solaris", author: "Stanisław Lem", year: 1961, total_copies: 1, isbn: "9780156027601",
        description: "Psychologist Kris Kelvin arrives at a research station above the ocean planet Solaris. The living ocean begins to create visitors from the scientists' memories." },
      { id: 10, title: "Project Hail Mary", author: "Andy Weir", year: 2021, total_copies: 2, isbn: "9780593135204",
        description: "Ryland Grace wakes up on a spaceship far from Earth with no memory of who he is. Slowly he realises he is humanity's last hope to save the Sun, and he may not be alone." },
    ],
    members: [
      { id: 1, name: "Alice Novak", email: "alice.novak@school.example" },
      { id: 2, name: "Ben Carter", email: "ben.carter@school.example" },
      { id: 3, name: "Chloe Martin", email: "chloe.martin@school.example" },
      { id: 4, name: "Daniel Kim", email: "daniel.kim@school.example" },
      { id: 5, name: "Emma Petrenko", email: "emma.petrenko@school.example" },
    ],
    loans: [
      { id: 1, book_id: 1, member_id: 1, loan_date: daysAgo(3), returned_at: null },
      { id: 2, book_id: 3, member_id: 1, loan_date: daysAgo(5), returned_at: null },
      { id: 3, book_id: 2, member_id: 2, loan_date: daysAgo(20), returned_at: null }, // overdue
      { id: 4, book_id: 9, member_id: 3, loan_date: daysAgo(30), returned_at: daysAgo(18) },
      // reading history (returned books) for the profile page
      { id: 5, book_id: 9, member_id: 1, loan_date: daysAgo(40), returned_at: daysAgo(30) },
      { id: 6, book_id: 5, member_id: 1, loan_date: daysAgo(60), returned_at: daysAgo(50) },
      { id: 7, book_id: 6, member_id: 1, loan_date: daysAgo(90), returned_at: daysAgo(78) },
      { id: 8, book_id: 1, member_id: 2, loan_date: daysAgo(45), returned_at: daysAgo(33) },
    ].map((loan) => ({ ...loan, due_date: L.calculateDueDate(loan.loan_date) })),
    accounts: [], // { email, passwordHash } — created by "Sign up"
  };
}

function createDemoApi() {
  const today = L.todayISO();
  const data = JSON.parse(localStorage.getItem(DEMO_DB_KEY) || "null") || createDemoSeed();
  if (!data.accounts) data.accounts = [];
  // a demo database saved by an older version: add descriptions of the demo books
  const seedBooks = createDemoSeed().books;
  data.books.forEach((book) => {
    const seed = seedBooks.find((b) => b.title === book.title);
    if (seed && !book.description) book.description = seed.description;
  });
  const save = () => localStorage.setItem(DEMO_DB_KEY, JSON.stringify(data));
  const nextId = (list) => Math.max(0, ...list.map((x) => x.id)) + 1;
  save();

  const wait = () => new Promise((resolve) => setTimeout(resolve, 400)); // feel like a network
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const byText = (key) => (a, b) => a[key].localeCompare(b[key]);

  return {
    async loadAll() {
      await wait();
      return {
        books: copy(data.books).sort(byText("title")),
        members: copy(data.members).sort(byText("name")),
        loans: copy(data.loans).sort(byText("due_date")),
      };
    },
    async addBook(book) {
      await wait();
      data.books.push({ id: nextId(data.books), ...book });
      save();
    },
    async addMember(member) {
      await wait();
      data.members.push({ id: nextId(data.members), ...member });
      save();
    },
    async addLoan(loan) {
      await wait();
      data.loans.push({ id: nextId(data.loans), returned_at: null, ...loan });
      save();
    },
    async returnLoan(id, date) {
      await wait();
      data.loans.find((l) => l.id === id).returned_at = date || today;
      save();
    },

    // ----- Accounts (demo: stored in this browser, the password only as a SHA-256 hash) -----
    async currentEmail() {
      return localStorage.getItem(DEMO_SESSION_KEY);
    },
    async signUp({ name, email, password }) {
      await wait();
      if (data.accounts.some((a) => a.email === email)) throw userError("accountExists");
      data.accounts.push({ email, passwordHash: await sha256(password) });
      if (!data.members.some((m) => m.email === email)) {
        data.members.push({ id: nextId(data.members), name, email });
      }
      save();
      localStorage.setItem(DEMO_SESSION_KEY, email);
      return { needsConfirmation: false };
    },
    async signIn({ email, password }) {
      await wait();
      const account = data.accounts.find((a) => a.email === email);
      if (!account || account.passwordHash !== (await sha256(password))) throw userError("wrongLogin");
      localStorage.setItem(DEMO_SESSION_KEY, email);
    },
    async signOut() {
      localStorage.removeItem(DEMO_SESSION_KEY);
    },
  };
}

const DEMO_SESSION_KEY = "library-demo-session";

// "secret1" → "5b4b…" (hex). The demo never stores a plain password.
async function sha256(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- 3. State & element references ----------

const state = { books: [], members: [], loans: [], search: "", filter: "all", userEmail: null };
let api = null;

const $ = (id) => document.getElementById(id);
const el = {
  modeBadge: $("mode-badge"),
  message: $("message"),
  loading: $("loading-state"),
  error: $("error-state"),
  errorText: $("error-text"),
  retryBtn: $("retry-btn"),
  content: $("app-content"),
  search: $("search"),
  bookList: $("book-list"),
  booksEmpty: $("books-empty"),
  memberList: $("member-list"),
  membersEmpty: $("members-empty"),
  loanList: $("loan-list"),
  loansEmpty: $("loans-empty"),
  borrowForm: $("borrow-form"),
  borrowMember: $("borrow-member"),
  borrowBook: $("borrow-book"),
  borrowPreview: $("borrow-preview"),
  bookForm: $("book-form"),
  memberForm: $("member-form"),
  statBooks: $("stat-books"),
  statMembers: $("stat-members"),
  statActive: $("stat-active"),
  statOverdue: $("stat-overdue"),
  // accounts & profile
  loginBtn: $("login-btn"),
  profileChip: $("profile-chip"),
  chipAvatar: $("chip-avatar"),
  chipName: $("chip-name"),
  authDialog: $("auth-dialog"),
  authClose: $("auth-close"),
  authTitle: $("auth-title"),
  loginForm: $("login-form"),
  registerForm: $("register-form"),
  profile: $("profile"),
  profileAvatar: $("profile-avatar"),
  profileName: $("profile-name"),
  profileEmail: $("profile-email"),
  profileFav: $("profile-fav"),
  profileRead: $("profile-read"),
  profileReading: $("profile-reading"),
  profileOverdue: $("profile-overdue"),
  logoutBtn: $("logout-btn"),
  readingList: $("profile-reading-list"),
  readingEmpty: $("profile-reading-empty"),
  historyList: $("profile-history-list"),
  historyEmpty: $("profile-history-empty"),
  // book details window
  bookDialog: $("book-dialog"),
  bookDialogClose: $("book-dialog-close"),
  bookDialogCover: $("book-dialog-cover"),
  bookDialogAuthor: $("book-dialog-author"),
  bookDialogTitle: $("book-dialog-title"),
  bookDialogMeta: $("book-dialog-meta"),
  bookDialogDescription: $("book-dialog-description"),
  bookDialogFacts: $("book-dialog-facts"),
  bookDialogBorrow: $("book-dialog-borrow"),
};

// ---------- 4. Small helpers ----------

// Makes user text safe to put inside innerHTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let messageTimer = null;
function showMessage(text, type = "success") {
  el.message.textContent = text;
  el.message.className = `message ${type}`;
  el.message.hidden = false;
  void el.message.offsetWidth; // restart the pop-in animation
  el.message.classList.add("show");
  clearTimeout(messageTimer);
  if (type === "success") {
    messageTimer = setTimeout(() => (el.message.hidden = true), 4000);
  }
}

// errors = codes from logic.js, e.g. ["titleRequired"] → translated messages.
function showFormErrors(form, errors) {
  const params = { max: new Date().getFullYear() };
  const box = form.querySelector(".form-errors");
  box.innerHTML = errors.map((code) => `<li>${escapeHtml(t(code, params))}</li>`).join("");
}

// Turns a canBorrow() result code into a translated sentence.
function borrowReason(code, member, book) {
  return t(code, { name: member && tName(member.name), title: book && tName(book.title), max: L.MAX_ACTIVE_LOANS });
}

function findById(list, id) {
  return list.find((item) => item.id === id);
}

// Animation: little stars fly out of a button after a successful action.
function sparkleBurst(button) {
  const box = button.getBoundingClientRect();
  const symbols = ["✦", "✧", "♡", "★"];
  for (let i = 0; i < 14; i++) {
    const star = document.createElement("span");
    star.className = "burst";
    star.textContent = symbols[i % symbols.length];
    star.setAttribute("aria-hidden", "true");
    const angle = (Math.PI * 2 * i) / 14;
    const distance = 60 + Math.random() * 60;
    star.style.left = `${box.left + box.width / 2}px`;
    star.style.top = `${box.top + box.height / 2}px`;
    star.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    star.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 1000);
  }
}

// Runs a save action with the button disabled, then reloads data.
async function runAction(button, action, successText) {
  button.disabled = true;
  try {
    await action();
    sparkleBurst(button); // before re-render, while the button is still on screen
    await refreshData();
    showMessage(successText, "success");
    return true;
  } catch (err) {
    console.error(err); // technical details for the developer
    // names coming from the server are shown in the current language
    const params = { ...err.params };
    if (params.name) params.name = tName(params.name);
    if (params.title) params.title = tName(params.title);
    showMessage(t(err.messageKey || "errGeneric", params), "error");
    return false;
  } finally {
    button.disabled = false;
  }
}

// ---------- 5. Rendering ----------

// Each book gets one of 6 pastel cover gradients (cover-1 … cover-6 in style.css).
// The gradient is the background; the real cover picture (if the book has an ISBN) lies on top.
function coverClass(book) {
  return `cover cover-${(book.id % 6) + 1}`;
}

function coverImages(book) {
  const url = L.coverUrl(book);
  if (!url) return "";
  // a blurred copy fills the box, the sharp cover sits in the middle
  return `<img class="cover-blur" src="${url}" alt="" loading="lazy"><img class="cover-img" src="${url}" alt="" loading="lazy">`;
}

// Animation: a number counts from its old value to the new one.
function countTo(node, target) {
  const start = Number(node.textContent) || 0;
  if (start === target) return;
  const duration = 900;
  const t0 = performance.now();
  node.classList.remove("bump");
  void node.offsetWidth; // restart the CSS "bump" animation
  node.classList.add("bump");
  function step(now) {
    const progress = Math.min((now - t0) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out
    node.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Live numbers in the stats strip.
function renderStats() {
  const active = state.loans.filter(L.isActive);
  const overdue = active.filter((loan) => L.isOverdue(loan));
  countTo(el.statBooks, state.books.length);
  countTo(el.statMembers, state.members.length);
  countTo(el.statActive, active.length);
  countTo(el.statOverdue, overdue.length);
  el.statOverdue.closest(".stat").classList.toggle("has-overdue", overdue.length > 0);
}

function renderBooks() {
  // 1) search by title/author (logic.js), 2) filter pills: all / available / out
  // Search works with the original AND the translated names ("Dune" or "Дюна").
  const localized = (b) => ({ ...b, title: tName(b.title), author: tName(b.author) });
  const found = state.books.filter((b) => L.searchBooks([b, localized(b)], state.search).length > 0);

  const books = found.filter((book) => {
    const free = L.countFreeCopies(book, state.loans);
    if (state.filter === "available") return free > 0;
    if (state.filter === "out") return free === 0;
    return true;
  });

  el.booksEmpty.hidden = books.length > 0;
  if (state.books.length === 0) el.booksEmpty.textContent = t("noBooksYet");
  else if (state.search.trim()) el.booksEmpty.textContent = t("noBooksMatch", { q: state.search });
  else el.booksEmpty.textContent = t("noBooksFilter");

  el.bookList.innerHTML = books
    .map((book, i) => {
      const free = L.countFreeCopies(book, state.loans);
      const badge = free === 0
        ? `<span class="badge badge-none">${t("noFree")}</span>`
        : `<span class="badge">${t("freeOf", { free, total: book.total_copies })}</span>`;
      return `
        <li class="book-card" style="--i: ${i}">
          <div class="book-cover ${coverClass(book)} ${L.coverUrl(book) ? "has-img" : ""}" data-open-book="${book.id}" aria-hidden="true">
            ${coverImages(book)}
            ${badge}
            <span class="book-cover-title">${escapeHtml(tName(book.title))}</span>
          </div>
          <div class="book-body">
            <p class="eyebrow">${escapeHtml(tName(book.author))}</p>
            <h3><button type="button" class="title-btn" data-open-book="${book.id}">${escapeHtml(tName(book.title))}</button></h3>
            <p class="book-meta">${book.year ? book.year + " · " : ""}${free === 0 ? t("noFree") : t("freeOf", { free, total: book.total_copies })}</p>
            <button type="button" class="link-btn" data-borrow-book="${book.id}" ${free === 0 ? "disabled" : ""}>
              ${t("borrowBtn")} <span aria-hidden="true">→</span>
            </button>
          </div>
        </li>`;
    })
    .join("");
}

function renderMembers() {
  el.membersEmpty.hidden = state.members.length > 0;
  el.memberList.innerHTML = state.members
    .map((member, i) => {
      const active = L.countActiveLoans(state.loans, member.id);
      const countClass = active >= L.MAX_ACTIVE_LOANS ? "count count-full" : "count";
      return `
        <li style="--i: ${i}">
          <span>
            <span class="member-name">${escapeHtml(tName(member.name))}</span>
            <span class="member-email">${escapeHtml(member.email)}</span>
          </span>
          <span class="${countClass}">${t("loansCount", { n: active, max: L.MAX_ACTIVE_LOANS })}</span>
        </li>`;
    })
    .join("");
}

function renderLoans() {
  const today = L.todayISO();
  const active = state.loans.filter(L.isActive);
  el.loansEmpty.hidden = active.length > 0;

  el.loanList.innerHTML = active
    .map((loan, i) => {
      const book = findById(state.books, loan.book_id);
      const member = findById(state.members, loan.member_id);
      const overdue = L.isOverdue(loan, today);
      const date = `<span class="nowrap">${formatDate(loan.due_date)}</span>`;
      const dueText = t(overdue ? "overdue" : "due", { date });
      return `
        <li class="loan ${overdue ? "overdue" : ""}" style="--i: ${i}">
          <span class="loan-thumb ${book ? coverClass(book) : "cover cover-1"}" ${book ? `data-open-book="${book.id}"` : ""} aria-hidden="true">${book && L.coverUrl(book) ? `<img class="cover-img" src="${L.coverUrl(book)}" alt="" loading="lazy">` : ""}</span>
          <span class="loan-main">
            ${book
              ? `<button type="button" class="loan-title title-btn" data-open-book="${book.id}">${escapeHtml(tName(book.title))}</button>`
              : `<span class="loan-title">${t("unknownBook")}</span>`}
            <span class="loan-sub">${escapeHtml(member ? tName(member.name) : t("unknownMember"))} · ${dueText}</span>
          </span>
          <button type="button" class="btn btn-outline btn-small" data-return-id="${loan.id}">${t("returnBtn")}</button>
        </li>`;
    })
    .join("");
}

function renderBorrowForm() {
  const keepMember = el.borrowMember.value;
  const keepBook = el.borrowBook.value;

  el.borrowMember.innerHTML =
    `<option value="">${t("chooseMember")}</option>` +
    state.members
      .map((m) => {
        const active = L.countActiveLoans(state.loans, m.id);
        return `<option value="${m.id}">${escapeHtml(tName(m.name))} (${active}/${L.MAX_ACTIVE_LOANS})</option>`;
      })
      .join("");

  el.borrowBook.innerHTML =
    `<option value="">${t("chooseBook")}</option>` +
    state.books
      .map((b) => {
        const free = L.countFreeCopies(b, state.loans);
        return `<option value="${b.id}">${escapeHtml(t("bookOption", { title: tName(b.title), free }))}</option>`;
      })
      .join("");

  const me = currentMember();
  el.borrowMember.value = keepMember || (me ? me.id : ""); // logged in → borrow for yourself
  el.borrowBook.value = keepBook;
  updateBorrowPreview();
}

// Shows, before submitting, whether this loan is allowed and its due date.
function updateBorrowPreview() {
  const member = findById(state.members, Number(el.borrowMember.value));
  const book = findById(state.books, Number(el.borrowBook.value));
  if (!member || !book) {
    el.borrowPreview.textContent = t("dueWillBe", { date: formatDate(L.calculateDueDate(L.todayISO())) });
    return;
  }
  const check = L.canBorrow(member, book, state.loans);
  el.borrowPreview.textContent = check.ok
    ? t("allowed", { date: formatDate(L.calculateDueDate(L.todayISO())) })
    : `✗ ${borrowReason(check.code, member, book)}`;
}

// ---------- Profile of the logged-in reader ----------

// The member whose email is the logged-in account's email (or null).
function currentMember() {
  if (!state.userEmail) return null;
  return state.members.find((m) => m.email.toLowerCase() === state.userEmail.toLowerCase()) || null;
}

// "Alice Novak" → "AN"
function initials(name) {
  return tName(name).split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
}

// One book on a profile shelf: cover, title and a date line.
function shelfItem(loan, i, isReading) {
  const book = loan.book || { id: 0, title: t("unknownBook") };
  const url = L.coverUrl(book);
  const overdue = isReading && L.isOverdue(loan);
  let dateText;
  if (!isReading) dateText = t("returnedOn", { date: formatDate(loan.returned_at) });
  else dateText = t(overdue ? "overdue" : "due", { date: formatDate(loan.due_date) });
  return `
    <li class="shelf-item ${overdue ? "overdue" : ""}" style="--i: ${i}">
      <div class="shelf-cover ${coverClass(book)} ${url ? "has-img" : ""}" data-open-book="${book.id}" aria-hidden="true">
        ${url ? `<img class="cover-img" src="${url}" alt="" loading="lazy">` : ""}
        <span class="shelf-fallback">${escapeHtml(tName(book.title))}</span>
      </div>
      <p class="shelf-name"><button type="button" class="title-btn" data-open-book="${book.id}">${escapeHtml(tName(book.title))}</button></p>
      <p class="shelf-date">${dateText}</p>
    </li>`;
}

function renderProfile() {
  const me = currentMember();
  el.loginBtn.hidden = Boolean(me);
  el.profileChip.hidden = !me;
  el.profile.hidden = !me;
  if (!me) return;

  const profile = L.memberProfile(me, state.books, state.loans);
  el.chipAvatar.textContent = initials(me.name);
  el.chipName.textContent = tName(me.name).split(" ")[0];
  el.profileAvatar.textContent = initials(me.name);
  el.profileName.textContent = tName(me.name);
  el.profileEmail.textContent = me.email;
  el.profileFav.textContent = profile.favouriteAuthor ? t("favAuthor", { name: tName(profile.favouriteAuthor) }) : "";
  countTo(el.profileRead, profile.history.length);
  countTo(el.profileReading, profile.reading.length);
  countTo(el.profileOverdue, profile.overdueCount);
  el.profileOverdue.parentElement.classList.toggle("has-overdue", profile.overdueCount > 0);

  el.readingList.innerHTML = profile.reading.map((loan, i) => shelfItem(loan, i, true)).join("");
  el.readingEmpty.hidden = profile.reading.length > 0;
  el.historyList.innerHTML = profile.history.map((loan, i) => shelfItem(loan, i, false)).join("");
  el.historyEmpty.hidden = profile.history.length > 0;
}

function renderAll() {
  renderProfile();
  renderStats();
  renderBooks();
  renderMembers();
  renderLoans();
  renderBorrowForm();
}

// ---------- 6. Loading data (loading → content or error) ----------

async function refreshData() {
  const data = await api.loadAll();
  Object.assign(state, data);
  renderAll();
}

async function loadApp() {
  el.loading.hidden = false;
  el.error.hidden = true;
  el.content.hidden = true;
  try {
    state.userEmail = await api.currentEmail(); // who is logged in (or null)
    await refreshData();
    el.content.hidden = false;
  } catch (err) {
    console.error(err); // technical details for the developer
    el.error.hidden = false; // the hint text is translated (data-i18n="loadErrorHint")
  } finally {
    el.loading.hidden = true;
  }
}

// ---------- 7. Event handlers ----------

el.search.addEventListener("input", () => {
  state.search = el.search.value;
  renderBooks();
});

// Language buttons: translate static text, then re-render lists in the new language.
document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.lang);
    renderAll();
    if (el.bookDialog.open) fillBookDialog(findById(state.books, openBookId));
    // replay the short fade animation
    document.body.classList.remove("lang-switch-anim");
    void document.body.offsetWidth;
    document.body.classList.add("lang-switch-anim");
  });
});

// Filter pills: All / Available / All borrowed.
document.querySelectorAll("[data-filter]").forEach((pill) => {
  pill.addEventListener("click", () => {
    state.filter = pill.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));
    renderBooks();
  });
});

// Pick a book in the borrow form and jump there.
function chooseBookToBorrow(bookId) {
  el.borrowBook.value = String(bookId);
  updateBorrowPreview();
  document.getElementById("borrow").scrollIntoView({ behavior: "smooth" });
  el.borrowMember.focus({ preventScroll: true });
}

// "Borrow →" on a book card.
el.bookList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-borrow-book]");
  if (button) chooseBookToBorrow(button.dataset.borrowBook);
});

// ---------- Book details window ----------

let openBookId = null; // which book the window shows (to re-fill it after a language change)

function fillBookDialog(book) {
  const info = L.bookInfo(book, state.loans);
  const url = L.coverUrl(book, "L");
  el.bookDialogCover.className = `detail-cover ${coverClass(book)} ${url ? "has-img" : ""}`;
  el.bookDialogCover.innerHTML = url
    ? `<img class="cover-img" src="${url}" alt="">`
    : `<span class="shelf-fallback">${escapeHtml(tName(book.title))}</span>`;
  el.bookDialogAuthor.textContent = tName(book.author);
  el.bookDialogTitle.textContent = tName(book.title);
  const freeText = info.free === 0 ? t("noFree") : t("freeOf", { free: info.free, total: book.total_copies });
  el.bookDialogMeta.textContent = (book.year ? book.year + " · " : "") + freeText;
  el.bookDialogMeta.classList.toggle("is-none", info.free === 0);
  el.bookDialogDescription.textContent = tDescription(book) || t("noDescription");

  const facts = [t("timesBorrowed", { n: info.timesBorrowed })];
  if (info.free === 0 && info.nextReturn) facts.push(t("nextReturn", { date: formatDate(info.nextReturn) }));
  el.bookDialogFacts.innerHTML = facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("");
  el.bookDialogBorrow.disabled = info.free === 0;
}

function openBook(bookId) {
  const book = findById(state.books, bookId);
  if (!book) return;
  openBookId = book.id;
  fillBookDialog(book);
  el.bookDialog.showModal();
}

// Any element with data-open-book (cover, title) opens the window.
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-open-book]");
  if (target) openBook(Number(target.dataset.openBook));
});
el.bookDialogClose.addEventListener("click", () => el.bookDialog.close());
el.bookDialog.addEventListener("click", (event) => {
  if (event.target === el.bookDialog) el.bookDialog.close(); // click on the backdrop
});
el.bookDialogBorrow.addEventListener("click", () => {
  el.bookDialog.close();
  chooseBookToBorrow(openBookId);
});

// ---------- Log in / Sign up window ----------

function showAuthTab(tab) {
  const isLogin = tab === "login";
  el.loginForm.hidden = !isLogin;
  el.registerForm.hidden = isLogin;
  document.querySelectorAll("[data-auth-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.authTab === tab)));
  el.authTitle.dataset.i18n = isLogin ? "authTitleLogin" : "authTitleRegister";
  el.authTitle.textContent = t(el.authTitle.dataset.i18n);
  showFormErrors(el.loginForm, []);
  showFormErrors(el.registerForm, []);
}

function openAuth(tab = "login") {
  showAuthTab(tab);
  el.authDialog.showModal();
  (tab === "login" ? el.loginForm : el.registerForm).querySelector("input").focus();
}

// Runs a log in / sign up action; errors are shown inside the window.
async function runAuth(form, action) {
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    return await action();
  } catch (err) {
    console.error(err);
    showFormErrors(form, [err.messageKey || "errGeneric"]);
    return null;
  } finally {
    button.disabled = false;
  }
}

// After a successful log in / sign up: close the window, reload, greet, show the profile.
async function afterLogin(form, messageKey) {
  sparkleBurst(form.querySelector("button[type=submit]"));
  state.userEmail = await api.currentEmail();
  form.reset();
  el.authDialog.close();
  await refreshData();
  const me = currentMember();
  showMessage(t(messageKey, { name: me ? tName(me.name) : state.userEmail }), "success");
  el.profile.scrollIntoView({ behavior: "smooth" });
}

el.loginBtn.addEventListener("click", () => openAuth("login"));
el.authClose.addEventListener("click", () => el.authDialog.close());
// click on the dark backdrop closes the window
el.authDialog.addEventListener("click", (event) => {
  if (event.target === el.authDialog) el.authDialog.close();
});
document.querySelectorAll("[data-auth-tab]").forEach((b) => b.addEventListener("click", () => showAuthTab(b.dataset.authTab)));

el.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = el.loginForm.elements;
  const ok = await runAuth(el.loginForm, () =>
    api.signIn({ email: f.email.value.trim().toLowerCase(), password: f.password.value }).then(() => true)
  );
  if (ok) await afterLogin(el.loginForm, "welcomeBack");
});

el.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = el.registerForm.elements;
  const form = { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), password: f.password.value };
  const errors = L.validateRegistration(form); // rules from logic.js
  showFormErrors(el.registerForm, errors);
  if (errors.length) return;

  const result = await runAuth(el.registerForm, () => api.signUp(form));
  if (!result) return;
  if (result.needsConfirmation) {
    showAuthTab("login");
    showFormErrors(el.loginForm, ["confirmEmail"]);
    return;
  }
  await afterLogin(el.registerForm, "registered");
});

el.logoutBtn.addEventListener("click", async () => {
  await api.signOut();
  state.userEmail = null;
  renderAll();
  showMessage(t("loggedOut"), "success");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// A cover picture that cannot be loaded is removed, so the pastel gradient + title shows instead.
document.addEventListener("error", (event) => {
  const img = event.target;
  if (img.tagName !== "IMG" || !img.closest(".cover")) return;
  const cover = img.closest(".cover");
  cover.classList.remove("has-img");
  cover.querySelectorAll("img").forEach((node) => node.remove());
}, true); // "error" does not bubble, so listen in the capture phase

// Navigation shadow after the page is scrolled a little.
const nav = document.querySelector(".site-nav");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

el.retryBtn.addEventListener("click", () => (api ? loadApp() : location.reload()));
el.borrowMember.addEventListener("change", updateBorrowPreview);
el.borrowBook.addEventListener("change", updateBorrowPreview);

el.bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = el.bookForm.elements;
  const form = el.bookForm;
  const book = {
    title: f.title.value.trim(),
    author: f.author.value.trim(),
    year: f.year.value === "" ? null : Number(f.year.value),
    total_copies: Number(f.total_copies.value),
    isbn: L.cleanIsbn(f.isbn.value) || null,
    description: f.description.value.trim() || null,
  };
  const errors = L.validateBook(book);
  showFormErrors(form, errors);
  if (errors.length) return;

  const ok = await runAction(form.querySelector("button"), () => api.addBook(book), t("bookAdded", { title: tName(book.title) }));
  if (ok) form.reset();
});

el.memberForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = el.memberForm.elements;
  const form = el.memberForm;
  const member = {
    name: f.name.value.trim(),
    email: f.email.value.trim().toLowerCase(),
  };
  const errors = L.validateMember(member, state.members);
  showFormErrors(form, errors);
  if (errors.length) return;

  const ok = await runAction(form.querySelector("button"), () => api.addMember(member), t("welcome", { name: tName(member.name) }));
  if (ok) form.reset();
});

el.borrowForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const member = findById(state.members, Number(el.borrowMember.value));
  const book = findById(state.books, Number(el.borrowBook.value));

  // The business rules decide — the UI just asks.
  const check = L.canBorrow(member, book, state.loans);
  if (!check.ok) {
    showMessage(borrowReason(check.code, member, book), "error");
    return;
  }

  const loanDate = L.todayISO();
  const loan = {
    book_id: book.id,
    member_id: member.id,
    loan_date: loanDate,
    due_date: L.calculateDueDate(loanDate),
  };
  const ok = await runAction(
    el.borrowForm.querySelector("button"),
    () => api.addLoan(loan),
    t("borrowed", { name: tName(member.name), title: tName(book.title), date: formatDate(loan.due_date) })
  );
  if (ok) el.borrowForm.reset();
  updateBorrowPreview();
});

// One listener for all "Return" buttons (event delegation).
el.loanList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-return-id]");
  if (!button) return;
  const loan = findById(state.loans, Number(button.dataset.returnId));
  const book = loan && findById(state.books, loan.book_id);
  runAction(button, () => api.returnLoan(loan.id, L.todayISO()), t("returned", { title: book ? tName(book.title) : t("unknownBook") }));
});

// ---------- Animation: reveal blocks when they scroll into view ----------
function setupScrollReveal() {
  if (!("IntersectionObserver" in window)) return; // old browser: just show everything
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // animate only once
      }
    });
  }, { threshold: 0.15 });

  const selector = ".section-head, .stats .stat, .pills, .band-content, .band-art, .desk-grid .card, .footer-grid > div";
  document.querySelectorAll(selector).forEach((node) => {
    // neighbours appear one after another (--i is used for the delay in style.css)
    node.style.setProperty("--i", Array.from(node.parentElement.children).indexOf(node));
    node.classList.add("reveal");
    observer.observe(node);
  });
}

// ---------- 8. Start ----------

// Shows the error state with a translated hint (e.g. "the database is not connected").
function showStartError(messageKey) {
  el.loading.hidden = true;
  el.errorText.dataset.i18n = messageKey; // translated by applyTranslations()
  applyTranslations();
  el.error.hidden = false;
}

async function start() {
  applyTranslations();
  setupScrollReveal();

  if (SUPABASE_CONFIGURED) {
    if (!window.supabase) return showStartError("supabaseMissing");
    api = createSupabaseApi();
  } else {
    const cloudflare = await checkCloudflare();
    if (cloudflare === "ok") {
      api = createCloudflareApi();
    } else if (cloudflare) {
      return showStartError(cloudflare); // "noDatabase" or "dbNotReady"
    } else {
      api = createDemoApi();
      el.modeBadge.hidden = false; // its text comes from data-i18n="demoMode"
    }
  }
  loadApp();
}

start();
