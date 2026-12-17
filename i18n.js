// =============================================================
// i18n.js — translations: English, Русский, Кыргызча.
//   t("key", { name: "Alice" })  → text in the current language
//   setLanguage("ru")            → switch language and re-translate the page
// Static text in index.html uses data-i18n="key" attributes.
// =============================================================

const TRANSLATIONS = {
  en: {
    pageTitle: "Library Tracker — Sci-Fi School Library",
    appName: "📚 Library Tracker",
    tagline: "Science fiction school library — books, members & loans",
    language: "Language",
    demoMode: "Demo mode — add your Supabase keys in app.js to save data",
    loading: "Loading the library…",
    loadError: "Could not load the library.",
    retry: "Try again",
    supabaseMissing: "The Supabase library could not be loaded. Check your internet connection.",

    borrowTitle: "Borrow a book",
    borrowHint: "Max 2 active loans per member · due in 14 days",
    member: "Member",
    book: "Book",
    chooseMember: "— choose a member —",
    chooseBook: "— choose a book —",
    bookOption: "{title} ({free} free)",
    borrowBtn: "Borrow",
    dueWillBe: "Due date will be {date}.",
    allowed: "✓ Allowed. Due back on {date}.",

    loansTitle: "Active loans",
    legendRed: "Red",
    legendOverdue: "= overdue",
    loansEmpty: "No active loans. Every book is on the shelf! ✨",
    due: "Due {date}",
    overdue: "⚠ OVERDUE — was due {date}",
    returnBtn: "Return",
    unknownBook: "Unknown book",
    unknownMember: "Unknown member",

    booksTitle: "Books & Stories",
    searchLabel: "Search by title or author",
    searchPlaceholder: "e.g. Dune or Asimov",
    noBooksYet: "No books yet. Add the first one!",
    noBooksMatch: "No books match “{q}”.",
    noFree: "No free copies",
    freeOf: "{free} of {total} free",

    addBookTitle: "Add a book",
    fieldTitle: "Title",
    fieldAuthor: "Author",
    fieldYear: "Year",
    fieldCopies: "Copies",
    addBookBtn: "Add book",

    membersTitle: "Members",
    membersEmpty: "No members yet. Add the first one below.",
    loansCount: "{n}/{max} loans",
    addMemberTitle: "Add a member",
    fieldName: "Name",
    fieldEmail: "Email",
    addMemberBtn: "Add member",

    madeBy: "Made by",
    exam: "Final Exam Part 2",
    runTests: "Run self-tests",

    // Page design: navigation, hero, stats, sections, footer
    navBooks: "Books",
    navLoans: "Loans",
    navMembers: "Members",
    heroEyebrow: "School library · Science fiction",
    heroTitle: "Stories from other worlds.",
    heroText: "Borrow sci-fi classics and new favourites. Every book, every reader and every return date — in one calm place.",
    heroCta: "Browse books",
    statBooks: "Books",
    statMembers: "Members",
    statActive: "Active loans",
    statOverdue: "Overdue",
    catalogEyebrow: "Catalog",
    filterAll: "All",
    filterAvailable: "Available",
    filterOut: "All borrowed",
    noBooksFilter: "No books in this filter.",
    loansEyebrow: "Right now",
    borrowEyebrow: "Take a book home",
    manageEyebrow: "Library desk",
    manageTitle: "Add & manage",
    footerTagline: "Science fiction school library",
    footerExplore: "Explore",
    footerProject: "Project",

    // Messages after actions
    errGeneric: "Something went wrong: {msg}",
    emailTaken: "This email is already registered.",
    bookAdded: "Book “{title}” added.",
    welcome: "Welcome, {name}!",
    borrowed: "{name} borrowed “{title}”. Due {date}.",
    returned: "“{title}” returned. Thank you!",

    // Rule codes from logic.js → canBorrow()
    noMember: "Please choose a member.",
    noBook: "Please choose a book.",
    noFreeCopies: "No free copies of “{title}” right now.",
    loanLimit: "{name} already has {max} active loans (the maximum).",

    // Validation codes from logic.js
    titleRequired: "Title is required.",
    titleTooLong: "Title must be 200 characters or less.",
    authorShort: "Author must have at least 2 characters.",
    yearInvalid: "Year must be a whole number between 1800 and {max}.",
    copiesInvalid: "Copies must be a whole number from 1 to 50.",
    nameShort: "Name must have at least 2 characters.",
    emailInvalid: "Please enter a valid email.",
    emailExists: "A member with this email already exists.",
  },

  ru: {
    pageTitle: "Учёт библиотеки — школьная библиотека фантастики",
    appName: "📚 Учёт библиотеки",
    tagline: "Школьная библиотека научной фантастики — книги, читатели и выдачи",
    language: "Язык",
    demoMode: "Демо-режим — добавьте ключи Supabase в app.js, чтобы сохранять данные",
    loading: "Загружаем библиотеку…",
    loadError: "Не удалось загрузить библиотеку.",
    retry: "Попробовать снова",
    supabaseMissing: "Не удалось загрузить библиотеку Supabase. Проверьте подключение к интернету.",

    borrowTitle: "Выдать книгу",
    borrowHint: "Не более 2 активных выдач на читателя · срок 14 дней",
    member: "Читатель",
    book: "Книга",
    chooseMember: "— выберите читателя —",
    chooseBook: "— выберите книгу —",
    bookOption: "{title} (свободно: {free})",
    borrowBtn: "Выдать",
    dueWillBe: "Срок возврата: {date}.",
    allowed: "✓ Можно. Вернуть до {date}.",

    loansTitle: "Активные выдачи",
    legendRed: "Красный",
    legendOverdue: "= просрочено",
    loansEmpty: "Активных выдач нет. Все книги на полке! ✨",
    due: "Вернуть до {date}",
    overdue: "⚠ ПРОСРОЧЕНО — срок был {date}",
    returnBtn: "Вернуть",
    unknownBook: "Неизвестная книга",
    unknownMember: "Неизвестный читатель",

    booksTitle: "Книги и истории",
    searchLabel: "Поиск по названию или автору",
    searchPlaceholder: "например, Dune или Asimov",
    noBooksYet: "Книг пока нет. Добавьте первую!",
    noBooksMatch: "По запросу «{q}» ничего не найдено.",
    noFree: "Нет свободных",
    freeOf: "свободно {free} из {total}",

    addBookTitle: "Добавить книгу",
    fieldTitle: "Название",
    fieldAuthor: "Автор",
    fieldYear: "Год",
    fieldCopies: "Экземпляры",
    addBookBtn: "Добавить книгу",

    membersTitle: "Читатели",
    membersEmpty: "Читателей пока нет. Добавьте первого ниже.",
    loansCount: "выдач: {n}/{max}",
    addMemberTitle: "Добавить читателя",
    fieldName: "Имя",
    fieldEmail: "Эл. почта",
    addMemberBtn: "Добавить читателя",

    madeBy: "Автор:",
    exam: "Итоговый экзамен, часть 2",
    runTests: "Запустить тесты",

    navBooks: "Книги",
    navLoans: "Выдачи",
    navMembers: "Читатели",
    heroEyebrow: "Школьная библиотека · Научная фантастика",
    heroTitle: "Истории из других миров.",
    heroText: "Берите классику фантастики и новые любимые книги. Все книги, читатели и сроки возврата — в одном спокойном месте.",
    heroCta: "Смотреть книги",
    statBooks: "Книг",
    statMembers: "Читателей",
    statActive: "Активных выдач",
    statOverdue: "Просрочено",
    catalogEyebrow: "Каталог",
    filterAll: "Все",
    filterAvailable: "В наличии",
    filterOut: "Всё выдано",
    noBooksFilter: "В этом фильтре книг нет.",
    loansEyebrow: "Сейчас",
    borrowEyebrow: "Возьмите книгу домой",
    manageEyebrow: "Стойка библиотекаря",
    manageTitle: "Добавить и управлять",
    footerTagline: "Школьная библиотека фантастики",
    footerExplore: "Разделы",
    footerProject: "Проект",

    errGeneric: "Что-то пошло не так: {msg}",
    emailTaken: "Этот email уже зарегистрирован.",
    bookAdded: "Книга «{title}» добавлена.",
    welcome: "Добро пожаловать, {name}!",
    borrowed: "{name}: выдана книга «{title}». Вернуть до {date}.",
    returned: "Книга «{title}» возвращена. Спасибо!",

    noMember: "Выберите читателя.",
    noBook: "Выберите книгу.",
    noFreeCopies: "Сейчас нет свободных экземпляров «{title}».",
    loanLimit: "{name}: уже {max} активные выдачи (это максимум).",

    titleRequired: "Укажите название.",
    titleTooLong: "Название — не более 200 символов.",
    authorShort: "Имя автора — минимум 2 символа.",
    yearInvalid: "Год — целое число от 1800 до {max}.",
    copiesInvalid: "Количество экземпляров — целое число от 1 до 50.",
    nameShort: "Имя — минимум 2 символа.",
    emailInvalid: "Введите корректный email.",
    emailExists: "Читатель с таким email уже есть.",
  },

  ky: {
    pageTitle: "Китепкана эсеби — мектептин фантастика китепканасы",
    appName: "📚 Китепкана эсеби",
    tagline: "Мектептин илимий фантастика китепканасы — китептер, окурмандар жана берилген китептер",
    language: "Тил",
    demoMode: "Демо режим — маалыматтарды сактоо үчүн app.js файлына Supabase ачкычтарын кошуңуз",
    loading: "Китепкана жүктөлүүдө…",
    loadError: "Китепкананы жүктөө мүмкүн болгон жок.",
    retry: "Кайра аракет кылуу",
    supabaseMissing: "Supabase китепканасы жүктөлгөн жок. Интернет байланышын текшериңиз.",

    borrowTitle: "Китеп берүү",
    borrowHint: "Бир окурманга эң көп 2 китеп · мөөнөтү 14 күн",
    member: "Окурман",
    book: "Китеп",
    chooseMember: "— окурманды тандаңыз —",
    chooseBook: "— китепти тандаңыз —",
    bookOption: "{title} (бош: {free})",
    borrowBtn: "Берүү",
    dueWillBe: "Кайтаруу мөөнөтү: {date}.",
    allowed: "✓ Болот. {date} чейин кайтаруу керек.",

    loansTitle: "Берилген китептер",
    legendRed: "Кызыл",
    legendOverdue: "= мөөнөтү өтүп кеткен",
    loansEmpty: "Берилген китептер жок. Бардык китептер текчеде! ✨",
    due: "Мөөнөтү: {date}",
    overdue: "⚠ МӨӨНӨТҮ ӨТТҮ — {date} кайтарылышы керек эле",
    returnBtn: "Кайтаруу",
    unknownBook: "Белгисиз китеп",
    unknownMember: "Белгисиз окурман",

    booksTitle: "Китептер жана окуялар",
    searchLabel: "Аталышы же автору боюнча издөө",
    searchPlaceholder: "мисалы, Dune же Asimov",
    noBooksYet: "Азырынча китеп жок. Биринчисин кошуңуз!",
    noBooksMatch: "«{q}» боюнча китеп табылган жок.",
    noFree: "Бош нуска жок",
    freeOf: "{total} нускадан {free} бош",

    addBookTitle: "Китеп кошуу",
    fieldTitle: "Аталышы",
    fieldAuthor: "Автору",
    fieldYear: "Жылы",
    fieldCopies: "Нускалар",
    addBookBtn: "Китеп кошуу",

    membersTitle: "Окурмандар",
    membersEmpty: "Азырынча окурман жок. Төмөндө биринчисин кошуңуз.",
    loansCount: "китеп: {n}/{max}",
    addMemberTitle: "Окурман кошуу",
    fieldName: "Аты-жөнү",
    fieldEmail: "Электрондук почта",
    addMemberBtn: "Окурман кошуу",

    madeBy: "Даярдаган:",
    exam: "Жыйынтыктоочу экзамен, 2-бөлүк",
    runTests: "Тесттерди иштетүү",

    navBooks: "Китептер",
    navLoans: "Берилгендер",
    navMembers: "Окурмандар",
    heroEyebrow: "Мектеп китепканасы · Илимий фантастика",
    heroTitle: "Башка дүйнөлөрдүн окуялары.",
    heroText: "Фантастиканын классикасын жана жаңы сүйүктүү китептерди алыңыз. Бардык китептер, окурмандар жана кайтаруу мөөнөттөрү — бир жерде.",
    heroCta: "Китептерди көрүү",
    statBooks: "Китеп",
    statMembers: "Окурман",
    statActive: "Берилген китеп",
    statOverdue: "Мөөнөтү өткөн",
    catalogEyebrow: "Каталог",
    filterAll: "Баары",
    filterAvailable: "Бар",
    filterOut: "Баары берилген",
    noBooksFilter: "Бул чыпкада китеп жок.",
    loansEyebrow: "Азыр",
    borrowEyebrow: "Китепти үйгө алыңыз",
    manageEyebrow: "Китепканачынын столу",
    manageTitle: "Кошуу жана башкаруу",
    footerTagline: "Мектептин фантастика китепканасы",
    footerExplore: "Бөлүмдөр",
    footerProject: "Долбоор",

    errGeneric: "Ката кетти: {msg}",
    emailTaken: "Бул email мурунтан катталган.",
    bookAdded: "«{title}» китеби кошулду.",
    welcome: "Кош келиңиз, {name}!",
    borrowed: "{name} «{title}» китебин алды. Мөөнөтү: {date}.",
    returned: "«{title}» кайтарылды. Рахмат!",

    noMember: "Окурманды тандаңыз.",
    noBook: "Китепти тандаңыз.",
    noFreeCopies: "Азыр «{title}» китебинин бош нускасы жок.",
    loanLimit: "{name} учурда {max} китеп алган — бул эң көп сан.",

    titleRequired: "Аталышын жазыңыз.",
    titleTooLong: "Аталышы 200 белгиден ашпашы керек.",
    authorShort: "Автордун аты кеминде 2 белгиден турушу керек.",
    yearInvalid: "Жылы 1800дөн {max}ге чейинки бүтүн сан болушу керек.",
    copiesInvalid: "Нускалардын саны 1ден 50гө чейинки бүтүн сан болушу керек.",
    nameShort: "Аты-жөнү кеминде 2 белгиден турушу керек.",
    emailInvalid: "Туура email жазыңыз.",
    emailExists: "Мындай email менен окурман мурунтан бар.",
  },
};

const LANGUAGES = ["en", "ru", "ky"];

// Saved choice → browser language → English.
let currentLang = (function () {
  const saved = localStorage.getItem("lang");
  if (LANGUAGES.includes(saved)) return saved;
  const browser = (navigator.language || "en").slice(0, 2);
  return LANGUAGES.includes(browser) ? browser : "en";
})();

// Look up a text and fill in {placeholders}. Falls back to English, then to the key.
function t(key, params = {}) {
  const text = TRANSLATIONS[currentLang][key] ?? TRANSLATIONS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
}

// Translate every element marked with data-i18n / data-i18n-placeholder.
function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === currentLang));
  });
}

function setLanguage(lang) {
  if (!LANGUAGES.includes(lang)) return;
  currentLang = lang;
  localStorage.setItem("lang", lang);
  applyTranslations();
}
