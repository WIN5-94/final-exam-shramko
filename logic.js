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

  // The main rule check. Returns { ok: true } or { ok: false, reason: "..." }.
  function canBorrow(member, book, loans) {
    if (!member) return { ok: false, reason: "Please choose a member." };
    if (!book) return { ok: false, reason: "Please choose a book." };

    if (countFreeCopies(book, loans) <= 0) {
      return { ok: false, reason: `No free copies of "${book.title}" right now.` };
    }
    if (countActiveLoans(loans, member.id) >= MAX_ACTIVE_LOANS) {
      return {
        ok: false,
        reason: `${member.name} already has ${MAX_ACTIVE_LOANS} active loans (the maximum).`,
      };
    }
    return { ok: true };
  }

  // ---------- Validation (returns a list of error messages; empty = valid) ----------

  function validateBook(book) {
    const errors = [];
    const title = (book.title || "").trim();
    const author = (book.author || "").trim();
    const thisYear = new Date().getFullYear();

    if (title.length < 1) errors.push("Title is required.");
    if (title.length > 200) errors.push("Title must be 200 characters or less.");
    if (author.length < 2) errors.push("Author must have at least 2 characters.");

    if (book.year !== "" && book.year !== null && book.year !== undefined) {
      const year = Number(book.year);
      if (!Number.isInteger(year) || year < 1800 || year > thisYear) {
        errors.push(`Year must be a whole number between 1800 and ${thisYear}.`);
      }
    }

    const copies = Number(book.total_copies);
    if (!Number.isInteger(copies) || copies < 1 || copies > 50) {
      errors.push("Copies must be a whole number from 1 to 50.");
    }
    return errors;
  }

  function validateMember(member, existingMembers = []) {
    const errors = [];
    const name = (member.name || "").trim();
    const email = (member.email || "").trim().toLowerCase();

    if (name.length < 2) errors.push("Name must have at least 2 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Please enter a valid email.");
    if (existingMembers.some((m) => m.email.toLowerCase() === email)) {
      errors.push("A member with this email already exists.");
    }
    return errors;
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
    searchBooks,
  };
})();

// Allow `require("./logic.js")` in Node too (optional, not needed in the browser).
if (typeof module !== "undefined" && module.exports) {
  module.exports = LibraryLogic;
}
