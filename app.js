/* Channel Explorer — просмотр базы каналов по форматам, темам и стилям. Интерфейс на русском и английском.
 * Данные: window.CHANNELS_DATA из data/channels.js (собирает merge_and_build.py),
 *         window.EN_TEXT из data/en.js — переводы заметок и тегов (собирает translate.py).
 * Адреса: #/c           — все форматы      #/c/<формат>?s=<стиль>&t=<тема>
 *         #/t           — все темы         #/t/<тема>?f=<формат>&s=<стиль>
 *         #/s           — все стили        #/s/<стиль>?f=<формат>&t=<тема>
 *         общие параметры: p=<платформа>, m=yes|no, sort=<поле>
 */
(function () {
  "use strict";

  const DATA = window.CHANNELS_DATA || { meta: {}, channels: [] };
  const ALL = DATA.channels || [];
  const META = DATA.meta || {};

  // Порядок и цвета форматов (уровень 1 таксономии из README)
  const CAT_ORDER = [
    "2D-анимация", "2.5D-анимация", "3D-анимация", "AI-анимация / AI-видео",
    "Мем-коллаж / PNG-тубер", "Моушн / инфографика", "Нарезки / эдиты",
    "Ведущий в кадре", "Спорт / реальные кадры", "Живые кадры", "Геймплей / игры", "Другое",
  ];
  const CAT_COLORS = ["#2f9e8f", "#7b6cd9", "#e0702f", "#d94f8a", "#c49a00", "#3d8bd9", "#b3202f", "#e58a00", "#0f8fa8", "#14784f", "#5b6bff", "#6b7f86"];

  // ---------- язык ----------
  let lang = "en";
  try { lang = localStorage.getItem("lang") || ""; } catch (e) { lang = ""; }
  lang = new URLSearchParams(location.search).get("lang") || lang || (/^(ru|uk|be|kk)/i.test(navigator.language || "") ? "ru" : "en");
  if (lang !== "ru") lang = "en";

  // Форматы лежат в данных по-русски, стили и темы по-английски. Новое название добавляйте сюда.
  const FORMAT_EN = {
    "2D-анимация": "2D animation", "2.5D-анимация": "2.5D animation", "3D-анимация": "3D animation",
    "AI-анимация / AI-видео": "AI animation / AI video", "Мем-коллаж / PNG-тубер": "Meme collage / PNG-tuber",
    "Моушн / инфографика": "Motion / infographics", "Нарезки / эдиты": "Clips / edits", "Живые кадры": "Live footage",
    "Ведущий в кадре": "On-camera host", "Спорт / реальные кадры": "Sports / real footage",
    "Геймплей / игры": "Gameplay / games", "Другое": "Other",
  };
  const RU = {
    "Stickmen": "Стикмены", "Flat vector": "Плоский вектор", "Hand-drawn / comic": "Рисовка / комикс",
    "Anime / manga panels": "Аниме / кадры манги", "2D characters in a 3D world": "2D-герои в 3D-мире", "Cartoon / Pixar": "Мультфильм / Pixar",
    "Simple mannequins": "Простые манекены", "Low poly / PS1": "Low poly / PS1", "Voxel / blocky": "Воксели / кубики",
    "Realistic CGI / cutaways": "Реалистичный 3D / разрезы", "Clean 3D models": "Чистые 3D-модели", "Realistic people": "Реалистичные 3D-люди", "Comic 3D": "3D под комикс", "Anime cel-shaded": "Аниме-3D с контуром",
    "Game engine / SFM": "Игровой движок / SFM", "AI cinematic": "ИИ-кино", "AI 3D cartoon": "ИИ 3D-мультик", "AI anime / drawn": "ИИ-аниме / рисунок",
    "AI clay": "ИИ-пластилин", "AI retro game look": "ИИ под ретро-игру", "Meme collage": "Мем-коллаж", "Photos with drawn faces": "Фото с нарисованными лицами",
    "PNG-tuber / cutouts": "PNG-тубер / вырезки", "Flat infographics": "Плоская инфографика", "Maps": "Карты", "Engraving / neon collage": "Гравюры / неон",
    "AI + 3D motion": "ИИ + 3D-моушн", "Voiceover over footage": "Озвучка поверх съёмки", "Captioned clips": "Клипы с подписями", "Fast edits": "Быстрые эдиты",
    "Show / podcast clips": "Нарезки шоу и подкастов", "Split-screen": "Сплит-скрин", "Filmed / vlog": "Своя съёмка / влог", "Talking head": "Говорящая голова",
    "Host + video inserts": "Ведущий + вставки", "Host on green screen": "Ведущий на хромакее", "Skits": "Скетчи",
    "Parkour background + voiceover": "Паркур на фоне + озвучка", "Gameplay + voiceover": "Геймплей + озвучка",
    "Science": "Наука", "Engineering": "Инженерия", "Architecture": "Архитектура", "Medicine & body": "Медицина и тело", "History": "История",
    "War & military": "Война и армия", "Crime": "Криминал", "Survival": "Выживание", "Disasters": "Катастрофы", "Horror": "Хоррор", "Mystery": "Мистика",
    "What if": "Что если", "True stories": "Реальные истории", "Loopholes": "Лазейки", "Psychology": "Психология", "Motivation": "Мотивация",
    "Money & business": "Деньги и бизнес", "Movies & TV": "Кино и сериалы", "Superheroes": "Супергерои", "Anime": "Аниме", "Gaming": "Игры", "Sports": "Спорт",
    "Cars": "Машины", "Tech & gadgets": "Техника и гаджеты", "Animals": "Животные", "Humor": "Юмор", "Life hacks": "Лайфхаки", "Food": "Еда",
    "Everyday facts": "Факты на каждый день", "Family & life": "Семья и жизнь", "Internet culture": "Интернет-культура", "Music": "Музыка",
    "Mythology": "Мифология", "Fiction stories": "Выдуманные истории", "Behind the scenes": "За кадром", "Comics": "Комиксы",
  };
  const EN_TEXT = window.EN_TEXT || {};
  const tr = (s) => (lang === "en" ? FORMAT_EN[s] || s : RU[s] || s);
  const text = (s) => (lang === "en" ? EN_TEXT[s] || AI_USE[s] || s : s); // заметки, теги, инструменты
  const AI_USE = { "Без ИИ / ручная работа": "No AI / made by hand", "Частично ИИ": "Partly AI", "Полностью ИИ": "Fully AI" };

  const TEXT = {
    ru: {
      format: "Формат", style: "Стиль", topic: "Тема", money: "Монетизация", platform: "Платформа", sort: "Сортировка", all: "Все", reset: "Сбросить",
      c: "Форматы", t: "Темы", s: "Стили", more: "Подборки", allc: "Все форматы", allt: "Все темы", alls: "Все стили", collections: "Подборки",
      subc: "{n} разобраны по картинке. Откройте формат, чтобы увидеть каналы.",
      subt: "О чём ролики. Один канал может быть в двух темах.",
      subs: "Как выглядят ролики. На каждой плашке кадры из свежих видео.",
      link3d: "3D-стили крупно", link3dSub: "67 каналов, 17 групп по похожести", linkOut: "Маленькие каналы", linkOutSub: "До 25 тыс. подписчиков, а просмотры стабильно большие",
      channel: ["канал", "канала", "каналов"], view: ["просмотр", "просмотра", "просмотров"], views: "просмотры", subscribers: "подписчики", videos: "видео", created: "создан", topVideo: "топ-видео", last28: "за 28 дней",
      none: "нет данных", fresh: "новый", yes: "монетизирован", maybe: "возможно монетизирован", no: "не монетизирован", grade: "оценка",
      myes: "Монетизированные", mno: "Без монетизации", empty: "Ничего не нашлось. Очистите поиск или сбросьте фильтры.", results: "Поиск: {q}", asOf: "Данные на {d}",
      credit: "Кадры и названия принадлежат авторам каналов. Цифры: YouTube Data API и оценки.",
      open: "Открыть канал", second: "Второй профиль", metrics: "Цифры", totalViews: "Всего просмотров", subs2: "Подписчики", videos2: "Видео", created2: "Создан",
      v7: "Просмотры за 7 дней", v28: "Просмотры за 28 дней", v28old: "Просмотры за 28 дней (старая оценка)", rev: "Доход за 30 дней (оценка)", vps: "Просмотров на подписчика", vpv: "Просмотров на видео",
      s90: "Просмотры Shorts за 90 дней", v90: "Все просмотры за 90 дней", ypp: "Монетизация (оценка)", ys: { yes: "Да", maybe: "Возможно", no: "Нет" },
      tops: "Лучшие видео", untitled: "без названия", place: "Где в базе", look: "Вид", analysis: "Разбор", tier: "Оценка как образца (S лучшая, дальше A, B, C)",
      score: "Балл возможности", diff: "Сложность производства", repl: "Легко повторить", ai: "ИИ в производстве", vformat: "Формат видео", tools: "Инструменты", income: "На чём зарабатывает",
      notes: "Заметки", tags: "Теги", frames: "Кадры из роликов", shots: "Скриншоты профиля", close: "Закрыть", railHide: "Убрать панель", railShow: "Показать панель", search: "Найти канал по имени или @нику", sameStyle: "Все каналы в стиле «{s}»",
      title: "Channel Explorer: база каналов с короткими видео", other: "другой язык",
      tierHint: "Насколько канал хорош как образец для нового канала: молодой, маленький, быстро взлетел, легко повторить. S лучшая, дальше A, B, C. Это не размер: большие старые каналы получают C.",
      moneyHint: "Оценка, YouTube не показывает настоящий статус. Для входа нужно 1 000 подписчиков и 10 млн просмотров Shorts за 90 дней; принятый канал остаётся, даже если просмотры упали.",
      sorts: { total_views: "По просмотрам", subscribers: "По подписчикам", newest: "Сначала новые", views_28d: "За 28 дней", shorts_90d_views: "Shorts за 90 дней", views_per_sub: "На подписчика", top_video_views: "По топ-видео" },
      vf: { "Shorts-only": "Только Shorts", "Mostly Shorts": "В основном Shorts", Mixed: "Shorts и длинные видео", "Mostly Long-form": "В основном длинные видео", "Long-form-only": "Только длинные видео", Unknown: "" },
    },
    en: {
      format: "Format", style: "Style", topic: "Topic", money: "Monetization", platform: "Platform", sort: "Sort", all: "All", reset: "Reset",
      c: "Formats", t: "Topics", s: "Styles", more: "Collections", allc: "All formats", allt: "All topics", alls: "All styles", collections: "Collections",
      subc: "{n}, sorted by how they look. Open a format to see its channels.",
      subt: "What the videos are about. One channel can be in two topics.",
      subs: "How the videos look. Each tile shows frames from recent videos.",
      link3d: "3D styles up close", link3dSub: "67 channels in 17 look-alike groups", linkOut: "Small channels", linkOutSub: "Under 25K subscribers, with steadily high views",
      channel: ["channel", "channels", "channels"], view: ["view", "views", "views"], views: "views", subscribers: "subscribers", videos: "videos", created: "created", topVideo: "top video", last28: "last 28 days",
      none: "no data", fresh: "new", yes: "monetized", maybe: "maybe monetized", no: "not monetized", grade: "grade",
      myes: "Monetized", mno: "Not monetized", empty: "Nothing found. Clear the search or reset the filters.", results: "Search: {q}", asOf: "Data as of {d}",
      credit: "Frames and names belong to the channel owners. Numbers: YouTube Data API and estimates.",
      open: "Open channel", second: "Second profile", metrics: "Numbers", totalViews: "Total views", subs2: "Subscribers", videos2: "Videos", created2: "Created",
      v7: "Views, last 7 days", v28: "Views, last 28 days", v28old: "Views, 28 days (older estimate)", rev: "Revenue, 30 days (estimate)", vps: "Views per subscriber", vpv: "Views per video",
      s90: "Shorts views, last 90 days", v90: "All views, last 90 days", ypp: "Monetization (estimate)", ys: { yes: "Yes", maybe: "Maybe", no: "No" },
      tops: "Top videos", untitled: "untitled", place: "Place in the base", look: "Look", analysis: "Analysis", tier: "Grade as a model (S best, then A, B, C)",
      score: "Opportunity score", diff: "Production difficulty", repl: "Easy to copy", ai: "AI in production", vformat: "Video format", tools: "Tools", income: "Income sources",
      notes: "Notes", tags: "Tags", frames: "Frames from videos", shots: "Profile screenshots", close: "Close", railHide: "Hide the side panel", railShow: "Show the side panel", search: "Find a channel by name or @handle", sameStyle: "All channels in \"{s}\"",
      title: "Channel Explorer: a base of short-video channels", other: "other language",
      tierHint: "How good this channel is as a model for a new channel: young, small, fast breakout, easy to copy. S is best, then A, B, C. It is not size: huge old channels get C.",
      moneyHint: "Estimate, YouTube does not show the real status. To join: 1,000 subscribers and 10M Shorts views in 90 days; once in, a channel stays in even if views drop.",
      sorts: { total_views: "Most views", subscribers: "Most subscribers", newest: "Newest first", views_28d: "Last 28 days", shorts_90d_views: "Shorts, 90 days", views_per_sub: "Per subscriber", top_video_views: "Top video" },
      vf: { "Shorts-only": "Shorts only", "Mostly Shorts": "Mostly Shorts", Mixed: "Shorts and long videos", "Mostly Long-form": "Mostly long videos", "Long-form-only": "Long videos only", Unknown: "" },
    },
  };
  let T = TEXT[lang];
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);

  // Причина оценки монетизации приходит из merge_and_build.py по-английски
  const N = "([\\d,]+)";
  const REASON_RU = [
    [`^Shorts posted in the last 90 days already have ${N} views \\(bar: 10M\\)`, "Shorts за последние 90 дней уже набрали $1 просмотров (порог 10 млн)"],
    [`^${N} views in ${N} days, about ${N} per 90 days on average, so it passed the bar earlier\\. YouTube does not remove channels that later drop below it`, "$1 просмотров за $2 дней, в среднем около $3 за 90 дней, порог пройден раньше. YouTube не убирает каналы, которые потом просели"],
    [`^${N} views and ${N} subscribers: a channel this big almost surely passed 10M in some 90 days`, "$1 просмотров и $2 подписчиков: такой большой канал почти наверняка набирал 10 млн за какие-то 90 дней"],
    [`^New Shorts alone got ${N} views in 90 days \\(older Shorts add more\\) and ${N} views in total: very likely over the bar now or earlier`, "Одни новые Shorts набрали $1 просмотров за 90 дней (старые добавляют ещё), всего $2: порог, скорее всего, пройден"],
    ["\\. The account may be older than its Shorts, so the average is too low", ". Аккаунт может быть старше своих Shorts, поэтому среднее занижено"],
    [`^${N} views in total, about ${N} per 90 days on average: it may have passed 10M in its best 90 days`, "Всего $1 просмотров, в среднем около $2 за 90 дней: в лучшие 90 дней мог набрать 10 млн"],
    [`^${N} subscribers and ${N} views: a channel this big almost surely joined earlier`, "$1 подписчиков и $2 просмотров: такой большой канал почти наверняка уже принят"],
    [`^Only ${N} views since the channel was created, so it never reached 10M Shorts views in 90 days`, "Всего $1 просмотров с создания канала, значит 10 млн за 90 дней не было"],
    [`^${N} subscribers, YouTube needs 1,000`, "$1 подписчиков, а YouTube требует 1,000"],
    ["\\. No new Shorts in 90 days: after 6 months without uploads YouTube may turn monetization off", ". За 90 дней нет новых Shorts: после 6 месяцев без загрузок YouTube может отключить монетизацию"],
  ].map(([a, b]) => [new RegExp(a), b]);
  function reason(s) {
    if (lang === "en" || !s) return s || "";
    return REASON_RU.reduce((x, [a, b]) => x.replace(a, b), s).replace(/(\d),(?=\d{3})/g, "$1\u00a0");
  }

  const $ = (id) => document.getElementById(id);
  const view = $("view");
  const search = $("search");

  // ---------- формат чисел и дат ----------
  let nf, nf1, plurals, dLong, dShort, regions, langs;
  function setLocale() {
    nf = new Intl.NumberFormat(lang);
    nf1 = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
    plurals = new Intl.PluralRules(lang);
    dLong = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    dShort = new Intl.DateTimeFormat(lang, { month: lang === "ru" ? "2-digit" : "short", year: "numeric", timeZone: "UTC" });
    regions = new Intl.DisplayNames(lang, { type: "region" });
    langs = new Intl.DisplayNames(lang, { type: "language" });
  }
  setLocale();
  const plural = (n, forms) => forms[{ one: 0, few: 1 }[plurals.select(n)] ?? 2];
  const UNITS = { ru: ["\u00a0млрд", "\u00a0млн", "\u00a0тыс."], en: ["B", "M", "K"] };
  const isNil = (n) => n === null || n === undefined || n === "";
  function short(n) {
    if (isNil(n)) return null;
    const i = [1e9, 1e6, 1e3].findIndex((x) => Math.abs(n) >= x);
    return i < 0 ? nf.format(n) : nf1.format(n / [1e9, 1e6, 1e3][i]) + UNITS[lang][i];
  }
  const full = (n) => (isNil(n) ? null : nf.format(n));
  const date = (s, f) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? f.format(new Date(s)).replace(/ г\.$/, "") : null);
  const DAY = { ru: ["день", "дня", "дней"], en: ["day", "days", "days"] };
  const MONTH = { ru: ["месяц", "месяца", "месяцев"], en: ["month", "months", "months"] };
  const YEAR = { ru: ["год", "года", "лет"], en: ["year", "years", "years"] };
  function age(days) {
    if (isNil(days)) return "";
    const months = Math.floor(days / 30.4375);
    const [n, w] = days < 31 ? [days, DAY] : months < 12 ? [months, MONTH] : [Math.floor(months / 12), YEAR];
    return `${n} ${plural(n, w[lang])}`;
  }
  const channelsWord = (n) => `${nf.format(n)} ${plural(n, T.channel)}`;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const COUNTRY = { "United States": "US", Kazakhstan: "KZ", "United Kingdom": "GB", Ukraine: "UA", "South Korea": "KR", Romania: "RO", Iraq: "IQ", Slovakia: "SK", Latvia: "LV", Russia: "RU", Serbia: "RS", Spain: "ES" };
  function country(c) {
    const code = COUNTRY[c] || c;
    return /^[A-Z]{2}$/.test(code || "") ? regions.of(code) : ""; // "Unknown", "Not shared" не показываем
  }
  const language = (l) => (l === "EN" || l === "RU" ? langs.of(l.toLowerCase()) : T.other);

  // ---------- аватарка ----------
  function hue(str) {
    let h = 0;
    for (const ch of String(str)) h = (h * 31 + ch.codePointAt(0)) % 360;
    return h;
  }
  function initials(name) {
    const w = String(name || "?").replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/);
    return ((w[0] || "?")[0] + (w[1] ? w[1][0] : "")).toUpperCase();
  }
  function avatar(c, cls = "") {
    const fallback = `<span class="ava ${cls}" style="--c:hsl(${hue(c.name)} 38% 38%)" aria-hidden="true">${esc(initials(c.name))}</span>`;
    if (!c.avatar) return fallback;
    return `<img class="ava ${cls}" src="${esc(c.avatar)}" alt="" loading="lazy" data-fallback="${esc(fallback)}">`;
  }
  // битая картинка -> буквы
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG") return;
    if (img.dataset.fallback) img.outerHTML = img.dataset.fallback;
    else if (img.closest(".film")) img.remove();
  }, true);

  // ---------- кадры ----------
  const film = (srcs) => (srcs.length ? `<span class="film">${srcs.map((x) => `<img src="${esc(x)}" width="216" height="384" alt="" loading="lazy" decoding="async">`).join("")}</span>` : "");
  // по кадру с канала: сначала выбранные вручную (icon в classification.json), потом самые просматриваемые; каналов мало — берём их вторые кадры
  function groupFrames(list) {
    const top = sortList(list, "total_views").filter((c) => c.frames && c.frames.length).sort((a, b) => !!b.icon - !!a.icon);
    return [0, 1, 2].flatMap((i) => top.map((c) => c.frames[i]).filter(Boolean)).slice(0, 4);
  }

  // ---------- данные ----------
  const catColor = (cat) => {
    const i = CAT_ORDER.indexOf(cat);
    return CAT_COLORS[i >= 0 ? i : CAT_COLORS.length - 1];
  };
  const cats = (() => {
    const m = new Map();
    for (const c of ALL) {
      if (!m.has(c.main_category)) m.set(c.main_category, []);
      m.get(c.main_category).push(c);
    }
    const names = [...m.keys()].sort((a, b) => {
      const ia = CAT_ORDER.indexOf(a), ib = CAT_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    return names.map((name) => ({ name, list: m.get(name), color: catColor(name) }));
  })();
  const isNew = (c) => c.age_days !== null && c.age_days !== undefined && c.age_days < 180;
  const sum = (list, f) => list.reduce((s, c) => s + (c[f] || 0), 0);
  const topicsOf = (c) => (c.content_topics && c.content_topics.length ? c.content_topics : [c.content_theme]);
  function countBy(list, f) {
    const m = new Map();
    for (const c of list) {
      const vals = f === "topics" ? topicsOf(c) : [c[f]];
      for (const v of vals) m.set(v, (m.get(v) || 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  }
  function sortList(list, key) {
    const val = (c) => {
      if (key === "newest") return c.created_date ? Date.parse(c.created_date) : -Infinity;
      const v = c[key];
      return v === null || v === undefined ? -Infinity : v;
    };
    return [...list].sort((a, b) => val(b) - val(a) || (b.total_views || 0) - (a.total_views || 0));
  }
  function matches(c, q) {
    if (!q) return true;
    const words = [c.style_label, ...(c.tags || [])].flatMap((x) => [x, EN_TEXT[x]]);
    const names = [c.main_category, c.visual_substyle, ...topicsOf(c)].flatMap((x) => [x, FORMAT_EN[x], RU[x]]);
    const hay = [c.name, c.handle, ...words, ...names].filter(Boolean).join(" ").toLowerCase(); // ищет на обоих языках
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w.replace(/^@/, "")));
  }

  // темы и стили: большие первыми
  const group = (key, f) => countBy(ALL, key).filter(([name]) => name).map(([name]) =>
    ({ name, list: ALL.filter((c) => f(c, name)), color: `hsl(${hue(name)} 55% 45%)` }));
  const GROUPS = {
    c: cats,
    t: group("topics", (c, name) => topicsOf(c).includes(name)),
    s: group("visual_substyle", (c, name) => c.visual_substyle === name),
  };

  // ---------- адреса ----------
  function parseHash() {
    const [path, qs] = (location.hash.replace(/^#/, "") || "/").split("?");
    const m = /^\/([cts])(?:\/(.+))?$/.exec(path);
    let cat = null;
    try { cat = m && m[2] ? decodeURIComponent(m[2]) : null; } catch (e) { /* битый адрес: показываем главную */ }
    return { kind: m ? m[1] : "c", cat, params: new URLSearchParams(qs || "") };
  }
  function catHref(cat, params, kind = "c") {
    const qs = params && [...params].length ? "?" + params.toString() : "";
    return `#/${kind}/${encodeURIComponent(cat)}${qs}`;
  }
  function setParam(key, value) {
    const { kind, cat, params } = parseHash();
    if (value) params.set(key, value); else params.delete(key);
    if (key === "f") params.delete("s"); // смена формата сбрасывает стиль и тему
    if (key === "f" || key === "s") params.delete("t");
    history.replaceState(null, "", catHref(cat, params, kind));
    render();
    const again = view.querySelector(`[data-drop="${key}"] summary`);
    if (again) again.focus();
  }

  // ---------- рамка: закрытые плашки слева, вся панель убирается кнопкой ----------
  const narrow = window.matchMedia("(max-width:860px)");
  const root = document.documentElement;
  const railOff = () => root.classList.contains("rail-off");
  function railLabel() {
    $("railBtn").setAttribute("aria-expanded", !railOff());
    $("railBtn").title = railOff() ? T.railShow : T.railHide;
    $("railBtn").setAttribute("aria-label", $("railBtn").title);
  }
  function setRail(open) {
    root.classList.toggle("rail-off", !open);
    if (!narrow.matches) try { localStorage.setItem("rail", open ? "on" : "off"); } catch (e) { /* приватный режим */ }
    railLabel();
  }
  const EXTRA = [["3d_styles/index.html", "link3d", "link3dSub"], ["outliers/index.html", "linkOut", "linkOutSub"]];
  const extraHref = (path) => `${path}?lang=${lang}`;
  function buildRail() {
    const link = (href, name, color, n) => `
      <a class="nav" href="${href}"><span class="bar" style="--c:${color}"></span><span>${esc(name)}</span><span class="count">${n}</span></a>`;
    const panel = (k, count, body) => `
      <details class="panel" name="rail" data-k="${k}">
        <summary><span class="p-name">${T[k]}</span><span class="p-now"></span><span class="count">${count}</span></summary>
        <div class="p-body">${body}</div>
      </details>`;
    $("panels").innerHTML = ["c", "t", "s"].map((k) => panel(k, GROUPS[k].length,
      link(`#/${k}`, T["all" + k], "var(--amber)", k === "c" ? ALL.length : "") +
      GROUPS[k].map((g) => link(catHref(g.name, null, k), tr(g.name), g.color, g.list.length)).join(""))).join("") +
      panel("more", EXTRA.length, EXTRA.map(([p, a]) => link(extraHref(p), T[a], "var(--amber)", "")).join(""));
    const ref = date(META.ref_date, dLong);
    $("railFoot").innerHTML = `${ref ? esc(fill(T.asOf, { d: ref })) + "<br>" : ""}${esc(T.credit)}`;
    $("logo").setAttribute("aria-label", T.allc);
    search.placeholder = T.search;
    search.setAttribute("aria-label", T.search);
    railLabel();
    for (const el of document.querySelectorAll(".close")) el.setAttribute("aria-label", T.close);
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
    document.documentElement.lang = lang;
  }
  function markRail(active, kind) {
    const href = active ? catHref(active, null, kind) : `#/${kind}`;
    for (const a of $("panels").querySelectorAll("a")) {
      if (a.getAttribute("href") === href) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    }
    for (const d of $("panels").children) {
      const on = d.dataset.k === kind;
      d.classList.toggle("on", on);
      d.querySelector(".p-now").textContent = on && active ? tr(active) : "";
    }
    document.title = active ? `${tr(active)} | Channel Explorer` : T.title;
  }
  function renderCrumbs(parts) {
    $("crumbs").innerHTML = parts.map((p, i) =>
      (i ? '<span class="sep">/</span>' : "") + (p.href ? `<a href="${p.href}">${esc(p.text)}</a>` : `<span>${esc(p.text)}</span>`)
    ).join("");
  }

  // ---------- главная: форматы, темы или стили ----------
  function renderHome(kind) {
    markRail(null, kind);
    const q = search.value.trim();
    renderCrumbs(q ? [{ text: T["all" + kind], href: `#/${kind}` }] : []);
    if (q) return renderResults(ALL.filter((c) => matches(c, q)), fill(T.results, { q }));
    view.innerHTML = `
      <div class="head"><div>
        <h1>${T["all" + kind]}</h1>
        <p class="sub">${esc(fill(T["sub" + kind], { n: channelsWord(ALL.length) }))}</p>
      </div>
      <div class="seg">${["c", "t", "s"].map((k) => `<a href="#/${k}" ${k === kind ? 'aria-current="page"' : ""}>${T[k]}<span class="n">${GROUPS[k].length}</span></a>`).join("")}</div></div>
      <div class="cats">${GROUPS[kind].map((k) => tile(k, kind)).join("")}</div>
      <h2 class="more-title">${T.collections}</h2>
      <div class="extras">${EXTRA.map(([p, a, b]) => `<a class="extra" href="${extraHref(p)}"><b>${T[a]}</b><span>${T[b]}</span></a>`).join("")}</div>`;
  }
  function tile(k, kind) {
    const views = sum(k.list, "total_views");
    return `
      <a class="cat" href="${catHref(k.name, null, kind)}" style="--c:${k.color}">
        ${film(groupFrames(k.list)) || `<span class="faces">${sortList(k.list, "total_views").slice(0, 4).map((c) => avatar(c)).join("")}</span>`}
        <span class="cat-text"><span class="cat-name">${esc(tr(k.name))}</span>
        <span class="meta"><b>${k.list.length}</b> ${plural(k.list.length, T.channel)}${views ? `, <b>${esc(short(views))}</b> ${T.views === "views" ? "views" : T.view[2]}` : ""}</span></span>
      </a>`;
  }

  // ---------- список каналов с закрытыми плашками фильтров ----------
  function renderCategory(name, params, kind) {
    const k = GROUPS[kind].find((x) => x.name === name);
    if (!k) { location.hash = `#/${kind}`; return; }
    markRail(k.name, kind);

    const get = (key) => (key === { c: "f", t: "t", s: "s" }[kind] ? "" : params.get(key) || "");
    const f = get("f"), s = get("s"), t = get("t"), p = get("p");
    const m = ["yes", "no"].includes(get("m")) ? get("m") : "";
    const sort = T.sorts[get("sort")] ? get("sort") : "total_views";
    const q = search.value.trim();
    renderCrumbs([{ text: T["all" + kind], href: `#/${kind}` }, { text: tr(k.name) }]);

    const inFormat = k.list.filter((c) => !f || c.main_category === f);
    const inStyle = inFormat.filter((c) => !s || c.visual_substyle === s);
    const inTopic = inStyle.filter((c) => !t || topicsOf(c).includes(t));
    const inPlat = inTopic.filter((c) => (!p || c.platform === p) && matches(c, q));
    // "maybe" counts as both monetized and not monetized; channels without an estimate only show under All
    const isMoney = (c, want) => c.ypp_status === want || c.ypp_status === "maybe";
    const list = inPlat.filter((c) => !m || isMoney(c, m));

    const option = (key, on, [value, label, n, pics]) => {
      const txt = `${esc(label)}${isNil(n) ? "" : `<span class="n">${n}</span>`}`;
      return `<button class="opt${pics && !pics.length ? " plain" : ""}" type="button" data-k="${key}" data-v="${esc(value)}" aria-pressed="${on}">${pics ? `${film(pics)}<span class="opt-text">${txt}</span>` : txt}</button>`;
    };
    const drop = (key, label, value, now, options) => (options.length < 2 && !value ? "" : `
      <details class="drop${value ? " on" : ""}" name="drop" data-drop="${key}">
        <summary>${label}<b>${esc(now)}</b></summary>
        <div class="drop-body${options.some((o) => o[3]) ? " pics" : ""}">${options.map((o) => option(key, o[0] === value, o)).join("")}</div>
      </details>`);
    const facet = (key, label, value, base, by, name = tr) => {
      // у форматов и стилей в плашке видно по два кадра, у тем и платформ только название
      const pics = by === "main_category" || by === "visual_substyle";
      const opts = countBy(base, by).filter(([v]) => v).map(([v, n]) =>
        [v, name(v), n, pics ? groupFrames(base.filter((c) => c[by] === v)).slice(0, 2) : null]);
      return drop(key, label, value, value ? name(value) : T.all, opts.length > 1 || value ? [["", T.all, base.length, pics ? groupFrames(base).slice(0, 2) : null], ...opts] : []);
    };
    const count = (want) => inPlat.filter((c) => isMoney(c, want)).length;

    view.innerHTML = `
      <div class="head"><div>
        <h1>${esc(tr(k.name))}</h1>
        <p class="sub">${channelsWord(list.length)}, ${esc(short(sum(list, "total_views")) || "0")} ${T.view[2]}</p>
      </div></div>
      <div class="drops">
        ${kind === "c" ? "" : facet("f", T.format, f, k.list, "main_category")}
        ${kind === "s" ? "" : facet("s", T.style, s, inFormat, "visual_substyle")}
        ${kind === "t" ? "" : facet("t", T.topic, t, inStyle, "topics")}
        ${drop("m", T.money, m, m ? T["m" + m] : T.all, count("yes") || count("no") ? [["", T.all, inPlat.length], ["yes", T.myes, count("yes")], ["no", T.mno, count("no")]] : [])}
        ${facet("p", T.platform, p, inTopic, "platform", (x) => x)}
        ${drop("sort", T.sort, sort === "total_views" ? "" : sort, T.sorts[sort], Object.entries(T.sorts).map(([v, txt]) => [v === "total_views" ? "" : v, txt]))}
        ${f || s || t || m || p ? `<a class="btn quiet" href="${catHref(k.name, null, kind)}">${T.reset}</a>` : ""}
      </div>
      ${list.length ? `<div class="cards">${sortList(list, sort).map(card).join("")}</div>` : `<p class="empty">${T.empty}</p>`}`;
    view.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => setParam(b.dataset.k, b.dataset.v)));
  }

  function renderResults(list, title) {
    view.innerHTML = `
      <div class="head"><div><h1>${esc(title)}</h1><p class="sub">${channelsWord(list.length)}</p></div></div>
      ${list.length ? `<div class="cards">${sortList(list, "total_views").map(card).join("")}</div>` : `<p class="empty">${T.empty}</p>`}`;
  }

  // ---------- карточка канала ----------
  const statHtml = (value, label, title) =>
    `<div class="stat" ${title ? `title="${esc(title)}"` : ""}>${value ? `<b>${esc(value)}</b>` : `<b class="none">${T.none}</b>`}<span>${esc(label)}</span></div>`;
  function platformTag(pl) {
    const cls = { YouTube: "yt", Instagram: "ig", TikTok: "tt" }[pl] || "";
    return `<span class="tag ${cls}">${esc(pl)}</span>`;
  }
  function moneyTag(c) {
    const cls = { yes: "money", maybe: "maybemoney", no: "nomoney" }[c.ypp_status];
    return cls ? `<span class="tag ${cls}" title="${esc(T.moneyHint + " " + reason(c.ypp_reason))}">${T[c.ypp_status]}</span>` : "";
  }
  const newTag = (c) => (isNew(c) ? `<span class="tag new">${T.fresh}</span>` : "");
  function card(c) {
    return `
      <button class="card" type="button" data-id="${esc(c.id)}">
        ${film(c.frames || [])}
        <div class="who">
          ${avatar(c)}
          <div>
            <div class="name">${esc(c.name)}</div>
            <div class="handle">${esc(c.handle)}</div>
          </div>
        </div>
        <div class="tagline">${platformTag(c.platform)}${moneyTag(c)}<span class="tag">${esc(c.language === "Other" ? T.other : c.language)}</span>${newTag(c)}${c.tier ? `<span class="tag" title="${esc(T.tierHint)}">${T.grade} ${esc(c.tier)}</span>` : ""}</div>
        <div class="stats">
          ${statHtml(short(c.total_views), T.views, full(c.total_views))}
          ${statHtml(short(c.subscribers), T.subscribers, full(c.subscribers))}
          ${statHtml(c.videos_count ? nf.format(c.videos_count) : null, T.videos)}
          ${statHtml(date(c.created_date, dShort), T.created, c.created_date ? `${date(c.created_date, dLong)} (${age(c.age_days)})` : "")}
          ${statHtml(short(c.top_video_views), T.topVideo, c.top_video_title)}
          ${statHtml(short(c.views_28d), T.last28, full(c.views_28d))}
        </div>
        <div class="style-line">${esc([c.visual_substyle, ...topicsOf(c)].map(tr).join(", "))}</div>
      </button>`;
  }

  // ---------- подробно о канале ----------
  const byId = new Map(ALL.map((c) => [c.id, c]));
  const kv = (label, value) => `<div><span>${esc(label)}</span>${value ? `<b>${esc(value)}</b>` : `<b class="none">${T.none}</b>`}</div>`;
  const sec = (title, body) => `<section class="d-sec"><h3>${title}</h3>${body}</section>`;
  let openId = null;
  function openChannel(id) {
    const c = byId.get(id);
    if (!c) return;
    openId = id;
    const created = date(c.created_date, dLong);
    const tops = (c.top_videos && c.top_videos.length) ? c.top_videos
      : (c.top_video_views ? [{ title: c.top_video_title, views: c.top_video_views, url: c.top_video_url }] : []);
    const shots = c.screenshots && c.screenshots.length ? c.screenshots : (c.screenshot ? [c.screenshot] : []);
    const photos = (list, cls) => `<div class="shots ${cls}">${list.map((src) => `<button type="button" data-photo="${esc(src)}"><img src="${esc(src)}" alt="${esc(c.name)}" loading="lazy"></button>`).join("")}</div>`;

    $("drawerBody").innerHTML = `
      <div class="d-head">
        ${avatar(c, "lg")}
        <div>
          <h2 id="dTitle">${esc(c.name)}</h2>
          <div class="handle">${esc(c.handle)}</div>
          <div class="tagline">${platformTag(c.platform)}<span class="tag">${esc(language(c.language))}</span>${moneyTag(c)}${country(c.country) ? `<span class="tag">${esc(country(c.country))}</span>` : ""}${newTag(c)}</div>
        </div>
      </div>
      <div class="d-links">
        <a class="btn main" href="${esc(c.url)}" target="_blank" rel="noopener">${T.open}</a>
        ${c.secondary_url ? `<a class="btn" href="${esc(c.secondary_url)}" target="_blank" rel="noopener">${T.second}</a>` : ""}
      </div>
      ${c.frames && c.frames.length ? sec(T.frames, photos(c.frames, "wide")) : ""}
      ${sec(`${T.metrics}${c.stats_updated ? ` <span class="upd">YouTube, ${esc(date(c.stats_updated.slice(0, 10), dLong) || c.stats_updated)}</span>` : ""}`, `<div class="kv">
        ${kv(T.totalViews, full(c.total_views))}
        ${kv(T.subs2, full(c.subscribers))}
        ${kv(T.videos2, c.videos_count ? nf.format(c.videos_count) : null)}
        ${kv(T.created2, created ? `${created} (${age(c.age_days)})` : null)}
        ${isNil(c.views_7d) ? "" : kv(T.v7, full(c.views_7d))}
        ${kv(c.views_28d_source ? T.v28 : T.v28old, full(c.views_28d))}
        ${kv(T.rev, c.est_30d_rev_usd ? "$" + nf.format(c.est_30d_rev_usd) : null)}
        ${kv(T.vps, c.views_per_sub ? nf1.format(c.views_per_sub) : null)}
        ${kv(T.vpv, full(c.views_per_video))}
        ${kv(T.s90, isNil(c.shorts_90d_views) ? null : `${full(c.shorts_90d_views)} (${c.shorts_90d_count} Shorts)`)}
        ${isNil(c.views_90d) ? "" : kv(T.v90, full(c.views_90d))}
        ${kv(T.ypp, c.ypp_status ? `${T.ys[c.ypp_status]}. ${reason(c.ypp_reason)}` : null)}
      </div>`)}
      ${tops.length ? sec(T.tops, `<ul class="tops">
        ${tops.map((v) => `<li><b>${esc(short(v.views) || "")}</b>${v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title || v.url)}</a>` : `<span>${esc(v.title || T.untitled)}</span>`}</li>`).join("")}
      </ul>`) : ""}
      ${sec(T.place, `<div class="kv">
        ${kv(T.format, tr(c.main_category))}
        ${kv(T.style, tr(c.visual_substyle))}
        ${kv(T.topic, topicsOf(c).map(tr).join(", "))}
        ${kv(T.look, text(c.style_label))}
      </div>`)}
      ${sec(T.analysis, `<div class="kv">
        ${kv(T.tier, c.tier)}
        ${kv(T.score, isNil(c.opportunity_score) ? null : `${nf1.format(c.opportunity_score)} / 100`)}
        ${kv(T.diff, c.difficulty ? `${c.difficulty} / 5` : null)}
        ${kv(T.repl, c.replicability ? `${c.replicability} / 10` : null)}
        ${kv(T.ai, text(c.ai_usage))}
        ${kv(T.vformat, T.vf[c.format] ?? c.format)}
        ${kv(T.tools, text(c.tools))}
        ${kv(T.income, text(c.monetization))}
      </div>`)}
      ${c.notes ? sec(T.notes, `<p class="notes">${esc(text(c.notes))}</p>`) : ""}
      ${c.tags && c.tags.length ? sec(T.tags, `<div class="tagline">${c.tags.map((x) => `<span class="tag">${esc(text(x))}</span>`).join("")}</div>`) : ""}
      ${shots.length ? sec(T.shots, photos(shots, "")) : ""}
      <p class="d-same"><a href="${catHref(c.visual_substyle, null, "s")}" data-close>${esc(fill(T.sameStyle, { s: tr(c.visual_substyle) }))}</a></p>`;
  }
  function showDrawer(id) {
    openChannel(id);
    if (!openId) return;
    $("drawer").hidden = false;
    document.body.style.overflow = "hidden";
    $("drawer").querySelector(".drawer-panel").scrollTop = 0;
    $("drawer").querySelector(".close").focus();
  }
  function closeDrawer() {
    const id = openId;
    openId = null;
    $("drawer").hidden = true;
    document.body.style.overflow = "";
    const from = id && view.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
    if (from) from.focus({ preventScroll: true });
  }

  // ---------- события ----------
  view.addEventListener("click", (e) => {
    const cardEl = e.target.closest(".card");
    if (cardEl) showDrawer(cardEl.dataset.id);
  });
  $("drawer").addEventListener("click", (e) => {
    const ph = e.target.closest("[data-photo]");
    if (ph) { $("photoImg").src = ph.dataset.photo; $("photo").hidden = false; return; }
    if (e.target.closest("[data-close]")) closeDrawer();
  });
  $("photo").addEventListener("click", () => { $("photo").hidden = true; });
  // клик мимо закрывает плашку фильтра
  document.addEventListener("click", (e) => {
    for (const d of document.querySelectorAll(".drop[open]")) if (!d.contains(e.target)) d.open = false;
  });
  $("railBtn").addEventListener("click", () => setRail(railOff()));
  $("railBack").addEventListener("click", () => setRail(false));
  $("rail").addEventListener("click", (e) => { if (narrow.matches && e.target.closest("a")) setRail(false); });
  narrow.addEventListener("change", () => {
    let off = narrow.matches;
    try { off = off || localStorage.getItem("rail") === "off"; } catch (e) { /* приватный режим */ }
    root.classList.toggle("rail-off", off);
    railLabel();
  });
  for (const b of document.querySelectorAll("[data-lang]")) b.addEventListener("click", () => {
    lang = b.dataset.lang;
    T = TEXT[lang];
    try { localStorage.setItem("lang", lang); } catch (e) { /* приватный режим: язык не запомнится */ }
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* file:// */ } // ?lang= больше не главный
    setLocale();
    buildRail();
    render();
    if (openId) openChannel(openId);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("photo").hidden) $("photo").hidden = true;
      else if (!$("drawer").hidden) closeDrawer();
      else if (view.querySelector(".drop[open]")) {
        const d = view.querySelector(".drop[open]");
        d.open = false;
        d.querySelector("summary").focus();
      } else if (narrow.matches && !railOff()) { setRail(false); $("railBtn").focus(); }
    } else if (e.key === "/" && document.activeElement !== search) {
      e.preventDefault();
      search.focus();
    }
  });
  let t;
  search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 120); });

  let lastRoute = null;
  const routeKey = () => { const { kind, cat } = parseHash(); return `${kind}/${cat || ""}`; };
  function render() {
    const { kind, cat, params } = parseHash();
    if (cat) renderCategory(cat, params, kind); else renderHome(kind);
  }
  window.addEventListener("hashchange", () => {
    const route = routeKey();
    if (route !== lastRoute) { search.value = ""; window.scrollTo(0, 0); }
    lastRoute = route;
    closeDrawer();
    render();
  });
  lastRoute = routeKey();
  buildRail();
  render();
})();
