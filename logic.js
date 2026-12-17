// =============================================================
// logic.js — pure business rules for the Library Tracker.
// No DOM, no Supabase: only data in → answer out.
// Used by app.js (the UI) and tests.html (the self-tests).
// =============================================================

const LibraryLogic = (function () {
  const MAX_ACTIVE_LOANS = 2; // special rule: max 2 active loans per member
  const LOAN_DAYS = 14;       // due date = loan date + 14 days

  // ---------- Dates (always "YYYY-MM-DD" strings) ----------

  // Today's date in the user's local time, e.g. "2026-12-17".
  function todayISO(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // "2026-01-25" + 14 days → "2026-02-08". Uses UTC so time zones can't shift the day.
  function calculateDueDate(loanDate) {
    const [y, m, d] = loanDate.split("-").map(Number);
    const due = new Date(Date.UTC(y, m - 1, d + LOAN_DAYS));
    return due.toISOString().slice(0, 10);
  }

  // A loan is overdue when it is still active and its due date is in the past.
  // ISO date strings compare correctly as plain text.
  function isOverdue(loan, today = todayISO()) {
    return isActive(loan) && loan.due_date < today;
  }

  // ---------- Loans and copies ----------

  function isActive(loan) {
    return !loan.returned_at;
  }

  function countActiveLoans(loans, memberId) {
    return loans.filter((l) => l.member_id === memberId && isActive(l)).length;
  }

  function countFreeCopies(book, loans) {
    const borrowed = loans.filter((l) => l.book_id === book.id && isActive(l)).length;
    return book.total_copies - borrowed;
  }

  // The main rule check. Returns { ok: true } or { ok: false, code: "..." }.
  // The code (e.g. "loanLimit") is translated into a message by the UI (i18n.js).
  function canBorrow(member, book, loans) {
    if (!member) return { ok: false, code: "noMember" };
    if (!book) return { ok: false, code: "noBook" };

    if (countFreeCopies(book, loans) <= 0) {
      return { ok: false, code: "noFreeCopies" };
    }
    if (countActiveLoans(loans, member.id) >= MAX_ACTIVE_LOANS) {
      return { ok: false, code: "loanLimit" };
    }
    return { ok: true };
  }

  // ---------- Validation (returns a list of error codes; empty = valid) ----------

  function validateBook(book) {
    const errors = [];
    const title = (book.title || "").trim();
    const author = (book.author || "").trim();
    const thisYear = new Date().getFullYear();

    if (title.length < 1) errors.push("titleRequired");
    if (title.length > 200) errors.push("titleTooLong");
    if (author.length < 2) errors.push("authorShort");

    if (book.year !== "" && book.year !== null && book.year !== undefined) {
      const year = Number(book.year);
      if (!Number.isInteger(year) || year < 1800 || year > thisYear) {
        errors.push("yearInvalid");
      }
    }

    const copies = Number(book.total_copies);
    if (!Number.isInteger(copies) || copies < 1 || copies > 50) {
      errors.push("copiesInvalid");
    }

    // ISBN is optional; if given it must be 10 or 13 characters (dashes and spaces ignored).
    const isbn = cleanIsbn(book.isbn);
    if (isbn && !/^(\d{9}[\dX]|\d{13})$/.test(isbn)) errors.push("isbnInvalid");

    if ((book.description || "").length > 1000) errors.push("descriptionTooLong");
    return errors;
  }

  function validateMember(member, existingMembers = []) {
    const errors = [];
    const name = (member.name || "").trim();
    const email = (member.email || "").trim().toLowerCase();

    if (name.length < 2) errors.push("nameShort");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("emailInvalid");
    if (existingMembers.some((m) => m.email.toLowerCase() === email)) {
      errors.push("emailExists");
    }
    return errors;
  }

  // Registration form: name, email, password (at least 6 characters).
  function validateRegistration(form) {
    const errors = [];
    const name = (form.name || "").trim();
    const email = (form.email || "").trim().toLowerCase();
    if (name.length < 2) errors.push("nameShort");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("emailInvalid");
    if ((form.password || "").length < 6) errors.push("passwordShort");
    return errors;
  }

  // ---------- Profile ----------

  // Everything the profile page needs about one member:
  //   reading  – active loans (with their book), soonest due first
  //   history  – returned loans (with their book), latest first
  //   overdueCount, favouriteAuthor (the author read most often)
  function memberProfile(member, books, loans, today = todayISO()) {
    const withBook = (loan) => ({ ...loan, book: books.find((b) => b.id === loan.book_id) });
    const mine = loans.filter((l) => l.member_id === member.id).map(withBook);

    const reading = mine.filter(isActive).sort((a, b) => a.due_date.localeCompare(b.due_date));
    const history = mine.filter((l) => !isActive(l)).sort((a, b) => b.returned_at.localeCompare(a.returned_at));

    const authorCount = {};
    history.forEach((l) => {
      if (l.book) authorCount[l.book.author] = (authorCount[l.book.author] || 0) + 1;
    });
    const favouriteAuthor = Object.keys(authorCount).sort((a, b) => authorCount[b] - authorCount[a])[0] || null;

    return {
      reading,
      history,
      overdueCount: reading.filter((l) => isOverdue(l, today)).length,
      favouriteAuthor,
    };
  }

  // Facts for the book details window:
  //   free – free copies now, timesBorrowed – all loans ever,
  //   nextReturn – earliest due date of an active loan (useful when no copy is free)
  function bookInfo(book, loans) {
    const ofBook = loans.filter((l) => l.book_id === book.id);
    const activeDue = ofBook.filter(isActive).map((l) => l.due_date).sort();
    return {
      free: countFreeCopies(book, loans),
      timesBorrowed: ofBook.length,
      nextReturn: activeDue[0] || null,
    };
  }

  // ---------- Covers ----------

  // "978-0-441-17271-9" → "9780441172719"
  function cleanIsbn(isbn) {
    return String(isbn || "").replace(/[\s-]/g, "").toUpperCase();
  }

  // Cover picture from the free Open Library covers service, or null if there is no ISBN.
  function coverUrl(book, size = "M") {
    const isbn = cleanIsbn(book.isbn);
    return isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg?default=false` : null;
  }

  // ---------- Search ----------

  // Case-insensitive search by title OR author.
  function searchBooks(books, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
  }

  return {
    MAX_ACTIVE_LOANS,
    LOAN_DAYS,
    todayISO,
    calculateDueDate,
    isOverdue,
    isActive,
    countActiveLoans,
    countFreeCopies,
    canBorrow,
    validateBook,
    validateMember,
    validateRegistration,
    memberProfile,
    bookInfo,
    cleanIsbn,
    coverUrl,
    searchBooks,
  };
})();

// Allow `require("./logic.js")` in Node too (optional, not needed in the browser).
if (typeof module !== "undefined" && module.exports) {
  module.exports = LibraryLogic;
}
