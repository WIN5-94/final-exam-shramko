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
    demoMode: "Demo mode — data is saved only in this browser. Add Supabase keys in app.js to use the real database.",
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
    fieldIsbn: "ISBN (optional, for the cover)",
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

    // Accounts and profile
    login: "Log in",
    register: "Sign up",
    logout: "Log out",
    close: "Close",
    authTitleLogin: "Welcome back",
    authTitleRegister: "Join the library",
    authTabs: "Log in or sign up",
    fieldPassword: "Password",
    passwordHint: "At least 6 characters",
    loginBtn: "Log in",
    registerBtn: "Create account",
    passwordShort: "Password must have at least 6 characters.",
    accountExists: "An account with this email already exists. Please log in.",
    wrongLogin: "Wrong email or password.",
    confirmEmail: "Check your inbox to confirm the email, then log in.",
    welcomeBack: "Hello, {name}!",
    registered: "Account created. Welcome, {name}!",
    loggedOut: "You have logged out.",
    navProfile: "Profile",
    profileEyebrow: "My profile",
    profileRole: "Library member",
    statRead: "Books read",
    statReading: "Reading now",
    favAuthor: "Favourite author: {name}",
    readingTitle: "Reading now",
    historyTitle: "Books I have read",
    readingEmpty: "You are not reading anything right now. Pick a book!",
    historyEmpty: "No finished books yet.",
    returnedOn: "Returned {date}",
    pickBook: "Pick a book",

    // Book details window
    aboutBook: "About the book",
    noDescription: "No description yet.",
    timesBorrowed: "Times borrowed: {n}",
    nextReturn: "Next copy back: {date}",
    borrowThis: "Borrow this book",
    fieldDescription: "Description (optional)",
    descriptionTooLong: "Description must be 1000 characters or less.",
    logo: "Library Tracker",
    metaDescription: "Library Tracker for a school sci-fi library: books, members and loans.",
    navAria: "Sections",
    statsAria: "Library in numbers",
    loadErrorHint: "Check the internet connection and the database settings.",
    noDatabase: "The database is not connected. In Cloudflare Pages: Settings → Bindings → add a D1 database named DB, then redeploy.",
    dbNotReady: "The database is empty. Run d1_schema.sql in the D1 console, then reload the page.",
    langEn: "EN",
    langRu: "RU",
    langKy: "KY",

    // Messages after actions
    errGeneric: "Something went wrong. Please try again.",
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
    isbnInvalid: "ISBN must have 10 or 13 digits.",
    nameShort: "Name must have at least 2 characters.",
    emailInvalid: "Please enter a valid email.",
    emailExists: "A member with this email already exists.",
  },

  ru: {
    pageTitle: "Учёт библиотеки — школьная библиотека фантастики",
    appName: "📚 Учёт библиотеки",
    tagline: "Школьная библиотека научной фантастики — книги, читатели и выдачи",
    language: "Язык",
    demoMode: "Демо-режим: данные сохраняются только в этом браузере. Подключите базу данных, чтобы хранить их на сервере.",
    loading: "Загружаем библиотеку…",
    loadError: "Не удалось загрузить библиотеку.",
    retry: "Попробовать снова",
    supabaseMissing: "Не удалось загрузить модуль базы данных. Проверьте подключение к интернету.",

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
    searchPlaceholder: "например, Дюна или Азимов",
    noBooksYet: "Книг пока нет. Добавьте первую!",
    noBooksMatch: "По запросу «{q}» ничего не найдено.",
    noFree: "Нет свободных",
    freeOf: "свободно {free} из {total}",

    addBookTitle: "Добавить книгу",
    fieldTitle: "Название",
    fieldAuthor: "Автор",
    fieldYear: "Год",
    fieldCopies: "Экземпляры",
    fieldIsbn: "Номер книги ИСБН (необязательно, для обложки)",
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

    login: "Войти",
    register: "Регистрация",
    logout: "Выйти",
    close: "Закрыть",
    authTitleLogin: "С возвращением",
    authTitleRegister: "Станьте читателем",
    authTabs: "Вход или регистрация",
    fieldPassword: "Пароль",
    passwordHint: "Не меньше 6 символов",
    loginBtn: "Войти",
    registerBtn: "Создать аккаунт",
    passwordShort: "Пароль — минимум 6 символов.",
    accountExists: "Аккаунт с таким адресом эл. почты уже есть. Войдите.",
    wrongLogin: "Неверный адрес эл. почты или пароль.",
    confirmEmail: "Проверьте почту и подтвердите адрес, затем войдите.",
    welcomeBack: "Здравствуйте, {name}!",
    registered: "Аккаунт создан. Добро пожаловать, {name}!",
    loggedOut: "Вы вышли из аккаунта.",
    navProfile: "Профиль",
    profileEyebrow: "Мой профиль",
    profileRole: "Читатель библиотеки",
    statRead: "Прочитано",
    statReading: "Читаю сейчас",
    favAuthor: "Любимый автор: {name}",
    readingTitle: "Читаю сейчас",
    historyTitle: "Прочитанные книги",
    readingEmpty: "Сейчас вы ничего не читаете. Выберите книгу!",
    historyEmpty: "Прочитанных книг пока нет.",
    returnedOn: "Возвращена {date}",
    pickBook: "Выбрать книгу",

    aboutBook: "О книге",
    noDescription: "Описания пока нет.",
    timesBorrowed: "Сколько раз брали: {n}",
    nextReturn: "Ближайший возврат: {date}",
    borrowThis: "Взять эту книгу",
    fieldDescription: "Описание (необязательно)",
    descriptionTooLong: "Описание — не более 1000 символов.",
    logo: "Учёт библиотеки",
    metaDescription: "Учёт школьной библиотеки фантастики: книги, читатели и выдачи.",
    navAria: "Разделы",
    statsAria: "Библиотека в цифрах",
    loadErrorHint: "Проверьте подключение к интернету и настройки базы данных.",
    noDatabase: "База данных не подключена к сайту. Подключите её в настройках проекта и опубликуйте сайт заново.",
    dbNotReady: "База данных пустая: таблицы ещё не созданы. Выполните файл схемы в консоли базы и обновите страницу.",
    langEn: "АНГ",
    langRu: "РУС",
    langKy: "КЫР",

    errGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
    emailTaken: "Этот адрес эл. почты уже зарегистрирован.",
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
    isbnInvalid: "Номер ИСБН должен состоять из 10 или 13 цифр.",
    nameShort: "Имя — минимум 2 символа.",
    emailInvalid: "Введите корректный адрес эл. почты.",
    emailExists: "Читатель с таким адресом эл. почты уже есть.",
  },

  ky: {
    pageTitle: "Китепкана эсеби — мектептин фантастика китепканасы",
    appName: "📚 Китепкана эсеби",
    tagline: "Мектептин илимий фантастика китепканасы — китептер, окурмандар жана берилген китептер",
    language: "Тил",
    demoMode: "Демо режим: маалыматтар ушул браузерде гана сакталат. Серверде сактоо үчүн маалымат базасын туташтырыңыз.",
    loading: "Китепкана жүктөлүүдө…",
    loadError: "Китепкананы жүктөө мүмкүн болгон жок.",
    retry: "Кайра аракет кылуу",
    supabaseMissing: "Маалымат базасынын модулу жүктөлгөн жок. Интернет байланышын текшериңиз.",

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
    searchPlaceholder: "мисалы, Дюна же Азимов",
    noBooksYet: "Азырынча китеп жок. Биринчисин кошуңуз!",
    noBooksMatch: "«{q}» боюнча китеп табылган жок.",
    noFree: "Бош нуска жок",
    freeOf: "{total} нускадан {free} бош",

    addBookTitle: "Китеп кошуу",
    fieldTitle: "Аталышы",
    fieldAuthor: "Автору",
    fieldYear: "Жылы",
    fieldCopies: "Нускалар",
    fieldIsbn: "Китептин ИСБН номери (милдеттүү эмес, мукаба үчүн)",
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

    login: "Кирүү",
    register: "Катталуу",
    logout: "Чыгуу",
    close: "Жабуу",
    authTitleLogin: "Кайра кош келиңиз",
    authTitleRegister: "Окурман болуңуз",
    authTabs: "Кирүү же катталуу",
    fieldPassword: "Сырсөз",
    passwordHint: "Кеминде 6 белги",
    loginBtn: "Кирүү",
    registerBtn: "Аккаунт түзүү",
    passwordShort: "Сырсөз кеминде 6 белгиден турушу керек.",
    accountExists: "Мындай электрондук почта менен аккаунт бар. Кириңиз.",
    wrongLogin: "Электрондук почта же сырсөз туура эмес.",
    confirmEmail: "Почтаңызды текшерип, дарегиңизди ырастаңыз, анан кириңиз.",
    welcomeBack: "Саламатсызбы, {name}!",
    registered: "Аккаунт түзүлдү. Кош келиңиз, {name}!",
    loggedOut: "Аккаунттан чыктыңыз.",
    navProfile: "Профиль",
    profileEyebrow: "Менин профилим",
    profileRole: "Китепкананын окурманы",
    statRead: "Окулган",
    statReading: "Азыр окуп жатам",
    favAuthor: "Сүйүктүү автор: {name}",
    readingTitle: "Азыр окуп жатам",
    historyTitle: "Окуган китептерим",
    readingEmpty: "Азыр эч нерсе окубай жатасыз. Китеп тандаңыз!",
    historyEmpty: "Азырынча окулган китеп жок.",
    returnedOn: "{date} кайтарылган",
    pickBook: "Китеп тандоо",

    aboutBook: "Китеп жөнүндө",
    noDescription: "Азырынча сүрөттөмө жок.",
    timesBorrowed: "Канча жолу алынган: {n}",
    nextReturn: "Жакынкы кайтаруу: {date}",
    borrowThis: "Бул китепти алуу",
    fieldDescription: "Сүрөттөмө (милдеттүү эмес)",
    descriptionTooLong: "Сүрөттөмө 1000 белгиден ашпашы керек.",
    logo: "Китепкана эсеби",
    metaDescription: "Мектептин фантастика китепканасынын эсеби: китептер, окурмандар жана берилген китептер.",
    navAria: "Бөлүмдөр",
    statsAria: "Китепкана сандарда",
    loadErrorHint: "Интернет байланышын жана маалымат базасынын жөндөөлөрүн текшериңиз.",
    noDatabase: "Маалымат базасы сайтка туташтырылган эмес. Аны долбоордун жөндөөлөрүнөн туташтырып, сайтты кайра жарыялаңыз.",
    dbNotReady: "Маалымат базасы бош: таблицалар али түзүлө элек. Схема файлын базанын консолунда аткарып, баракты жаңыртыңыз.",
    langEn: "АНГ",
    langRu: "ОРУС",
    langKy: "КЫР",

    errGeneric: "Ката кетти. Кайра аракет кылыңыз.",
    emailTaken: "Бул электрондук почта мурунтан катталган.",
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
    isbnInvalid: "ИСБН номери 10 же 13 цифрадан турушу керек.",
    nameShort: "Аты-жөнү кеминде 2 белгиден турушу керек.",
    emailInvalid: "Туура электрондук почта дарегин жазыңыз.",
    emailExists: "Мындай электрондук почта менен окурман мурунтан бар.",
  },
};

// Names of the demo books, authors and members in Cyrillic (used for RU and KY).
// Books added by users are shown exactly as they were typed.
const CYRILLIC_NAMES = {
  "Dune": "Дюна",
  "Foundation": "Основание",
  "Neuromancer": "Нейромант",
  "The Left Hand of Darkness": "Левая рука Тьмы",
  "Fahrenheit 451": "451 градус по Фаренгейту",
  "The Martian": "Марсианин",
  "Hyperion": "Гиперион",
  "The Three-Body Problem": "Задача трёх тел",
  "Solaris": "Солярис",
  "Project Hail Mary": "Проект «Аве Мария»",
  "Frank Herbert": "Фрэнк Герберт",
  "Isaac Asimov": "Айзек Азимов",
  "William Gibson": "Уильям Гибсон",
  "Ursula K. Le Guin": "Урсула К. Ле Гуин",
  "Ray Bradbury": "Рэй Брэдбери",
  "Andy Weir": "Энди Вейер",
  "Dan Simmons": "Дэн Симмонс",
  "Liu Cixin": "Лю Цысинь",
  "Stanisław Lem": "Станислав Лем",
  "Alice Novak": "Алиса Новак",
  "Ben Carter": "Бен Картер",
  "Chloe Martin": "Хлоя Мартин",
  "Daniel Kim": "Даниэль Ким",
  "Emma Petrenko": "Эмма Петренко",
  "Zlata Shramko": "Злата Шрамко",
};

// Descriptions of the demo books in Russian and Kyrgyz (English is stored in the database).
const BOOK_DESCRIPTIONS = {
  ru: {
    "Dune": "На пустынной планете Арракис юный Пол Атрейдес оказывается втянут в борьбу за самое ценное вещество во вселенной — пряность — и находит свою судьбу среди свободного народа пустыни, фрименов.",
    "Foundation": "Математик Гэри Селдон предсказывает падение Галактической империи и тридцать тысяч лет тёмных веков. Чтобы сократить их, он создаёт Основание — общину учёных на краю галактики.",
    "Neuromancer": "Кейс, хакер, потерявший способность выходить в сеть, получает последний шанс: таинственный наниматель вылечит его, если он взломает самый защищённый искусственный интеллект киберпространства.",
    "The Left Hand of Darkness": "Посланник Земли Дженли Аи прибывает на ледяную планету Гетен, жители которой не имеют постоянного пола. Чтобы привести их в союз миров, ему сначала нужно научиться доверять и понимать.",
    "Fahrenheit 451": "В будущем, где книги запрещены, пожарный Гай Монтэг их сжигает. Встреча с любознательной соседкой заставляет его задуматься, что же скрыто в книгах, которые он уничтожает.",
    "The Martian": "Астронавт Марк Уотни остаётся один на Марсе: экипаж уверен, что он погиб. С помощью науки, юмора и очень небольшого запаса картошки он должен продержаться до спасения.",
    "Hyperion": "Семь паломников отправляются на далёкую планету Гиперион, чтобы встретиться с загадочным существом — Шрайком. В пути каждый рассказывает свою историю о том, зачем он здесь.",
    "The Three-Body Problem": "Во время культурной революции в Китае секретный проект отправляет сигнал в космос — и кто-то отвечает. Спустя десятилетия учёный Ван Мяо узнаёт, что этот контакт значит для человечества.",
    "Solaris": "Психолог Крис Кельвин прибывает на станцию над планетой-океаном Солярис. Живой океан начинает создавать «гостей» из воспоминаний учёных.",
    "Project Hail Mary": "Райланд Грейс просыпается на космическом корабле далеко от Земли и не помнит, кто он. Постепенно он понимает, что он — последняя надежда человечества спасти Солнце, и, возможно, он не один.",
  },
  ky: {
    "Dune": "Арракис деген чөл планетасында жаш Пол Атрейдес ааламдагы эң баалуу зат — татымал үчүн күрөшкө аралашып, чөлдүн эркин эли — фримендердин арасынан өз тагдырын табат.",
    "Foundation": "Математик Гэри Селдон Галактикалык империянын кулашын жана отуз миң жылдык караңгы доорду алдын ала айтат. Аны кыскартуу үчүн ал галактиканын четинде «Основание» деп аталган окумуштуулар коомун түзөт.",
    "Neuromancer": "Тармакка кирүү жөндөмүнөн ажыраган хакер Кейс акыркы мүмкүнчүлүк алат: сырдуу жумуш берүүчү аны айыктырат, эгер ал кибермейкиндиктеги эң корголгон жасалма интеллектти бузуп кирсе.",
    "The Left Hand of Darkness": "Жерден келген элчи Дженли Аи жашоочуларынын туруктуу жынысы жок муздуу Гетен планетасына келет. Аларды дүйнөлөр союзуна кошуу үчүн ал адегенде ишенүүнү жана түшүнүүнү үйрөнүшү керек.",
    "Fahrenheit 451": "Китептерге тыюу салынган келечекте өрт өчүрүүчү Гай Монтэг аларды өрттөйт. Кызыкчыл кошуна кыз менен таанышуу аны өзү жок кылып жаткан китептерде эмне жашырылганы жөнүндө ойлонтот.",
    "The Martian": "Экипажы аны өлдү деп ойлогондон кийин астронавт Марк Уотни Марста жалгыз калат. Илимдин, тамашанын жана бир аз картошканын жардамы менен ал куткаруучулар келгенче аман калышы керек.",
    "Hyperion": "Жети зыяратчы сырдуу жандык — Шрайк менен жолугуу үчүн алыскы Гиперион планетасына жол тартат. Жолдо ар бири бул жерге эмне үчүн келгенин айтып берет.",
    "The Three-Body Problem": "Кытайдагы маданий революция учурунда жашыруун долбоор космоско сигнал жөнөтөт — жана кимдир бирөө жооп берет. Ондогон жылдардан кийин окумуштуу Ван Мяо бул байланыш адамзат үчүн эмнени билдирерин билет.",
    "Solaris": "Психолог Крис Кельвин океан-планета Соляристин үстүндөгү изилдөө станциясына келет. Тирүү океан окумуштуулардын эскерүүлөрүнөн «конокторду» жарата баштайт.",
    "Project Hail Mary": "Райланд Грейс Жерден алыс космос кемесинде ойгонот жана өзүнүн ким экенин эстебейт. Акырындык менен ал Күндү сактап калуу үчүн адамзаттын акыркы үмүтү экенин түшүнөт — жана ал жалгыз эмес болушу мүмкүн.",
  },
};

const LANGUAGES = ["en", "ru", "ky"];

// Saved choice, otherwise English.
let currentLang = LANGUAGES.includes(localStorage.getItem("lang")) ? localStorage.getItem("lang") : "en";

// Look up a text and fill in {placeholders}. Falls back to English, then to the key.
function t(key, params = {}) {
  const text = TRANSLATIONS[currentLang][key] ?? TRANSLATIONS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
}

// A book title, author or member name in the current language ("Dune" → "Дюна").
function tName(text) {
  if (currentLang === "en") return text;
  return CYRILLIC_NAMES[text] || text;
}

// A book's description in the current language (RU/KY for the demo books, otherwise as stored).
function tDescription(book) {
  const translated = BOOK_DESCRIPTIONS[currentLang] && BOOK_DESCRIPTIONS[currentLang][book.title];
  return translated || book.description || "";
}

// "2026-12-31" → "31.12.2026" for RU and KY; English keeps the ISO date.
function formatDate(iso) {
  if (currentLang === "en") return iso;
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

// Translate every element marked with data-i18n, data-i18n-placeholder,
// data-i18n-aria (aria-label) and data-name (book/person names).
function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t("pageTitle");
  document.querySelector('meta[name="description"]').content = t("metaDescription");
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });
  document.querySelectorAll("[data-name]").forEach((node) => {
    node.textContent = tName(node.dataset.name);
  });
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
