/* Общее для страниц 3d_styles и outliers: язык, левая панель, фильтр по картинке, крупный кадр. */
(function () {
  "use strict";
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* приватный режим */ } };
  const narrow = window.matchMedia("(max-width:860px)");
  const railBtn = $("railBtn");
  const label = () => {
    if (!railBtn) return;
    const off = root.classList.contains("rail-off");
    railBtn.title = root.lang === "ru" ? (off ? "Показать панель" : "Убрать панель") : (off ? "Show the side panel" : "Hide the side panel");
    railBtn.setAttribute("aria-label", railBtn.title);
    railBtn.setAttribute("aria-expanded", !off);
  };
  function setLang(lang) {
    root.lang = lang;
    document.title = document.body.dataset[lang];
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
    for (const a of document.querySelectorAll("a.home")) a.href = `../index.html?lang=${lang}${a.dataset.hash || ""}`;
    label();
  }
  for (const b of document.querySelectorAll("[data-lang]")) b.addEventListener("click", () => { put("lang", b.dataset.lang);
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* file:// */ }
    setLang(b.dataset.lang);
  });
  setLang(root.lang);

  if (railBtn) {
    const setRail = (open) => { root.classList.toggle("rail-off", !open); if (!narrow.matches) put("rail", open ? "on" : "off"); label(); };
    railBtn.addEventListener("click", () => setRail(root.classList.contains("rail-off")));
    $("railBack").addEventListener("click", () => setRail(false));
    $("rail").addEventListener("click", (e) => { if (narrow.matches && e.target.closest("a")) setRail(false); });
    narrow.addEventListener("change", () => { root.classList.toggle("rail-off", narrow.matches || get("rail") === "off"); label(); });
  }

  const chips = [...document.querySelectorAll(".chips .opt")];
  for (const c of chips) c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") !== "true";
    for (const o of chips) o.setAttribute("aria-pressed", o === c && on);
    for (const a of document.querySelectorAll(".row")) a.hidden = on && a.dataset.q !== c.dataset.f;
    for (const s of document.querySelectorAll(".group")) s.hidden = !s.querySelector(".row:not([hidden])");
  });

  const photo = $("photo");
  if (photo) {
    let from = null;
    const close = () => { photo.hidden = true; if (from) from.focus(); };
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a.shot");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      from = a;
      $("photoImg").src = a.href;
      photo.hidden = false;
      photo.querySelector(".close").focus();
    });
    photo.addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !photo.hidden) close(); });
  }
})();
