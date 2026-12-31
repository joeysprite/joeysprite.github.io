// Shows the idiom pair for the reader's own date.
(async () => {
  const boxes = document.querySelectorAll("[data-puente]");
  const base = document.currentScript?.src || document.querySelector('script[src$="idioms.js"]').src;
  const get = async (u) => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(r.status); return r.json(); };
  let data;
  try { data = await get(new URL("entries.json", base)); }
  catch {
    // Local previews have no entries file, so borrow the live site's.
    try { data = await get("https://joeysprite.github.io/idioms/entries.json"); }
    catch { boxes.forEach((b) => { if (b.dataset.puente === "full") b.innerHTML = "<p>Today's pair didn't load. Try refreshing the page.</p>"; }); return; }
  }
  const { days, favorites } = data;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = new Date(), pad = (n) => String(n).padStart(2, "0");
  const local = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const upTo = Object.keys(days).sort().filter((d) => d <= local);
  if (!upTo.length) return;
  const nice = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const CLEAN = "No trap this way: it crosses cleanly.";
  const side = (s, lang, name) => `<div class="p-side p-${lang}"><p class="p-lang">${name}</p><div class="p-in">
    <p class="p-text" lang="${lang}">${esc(s.text)}</p><p class="p-lit">“${esc(s.literal)}”</p><p>${esc(s.meaning)}</p>
    <p class="p-ex" lang="${lang}">${esc(s.example)}</p><p class="p-tr">${esc(s.exampleTranslation)}</p></div></div>`;
  const last = upTo.length - 1;
  let i = last, fav = null; // fav: the favorite being shown, if any
  const full = (box) => {
    const e = fav ?? days[upTo[i]], onToday = !fav && i === last;
    box.innerHTML = `<div class="p-nav"><button type="button" data-go="back" ${i && !fav ? "" : "disabled"}>← Earlier</button>
      <p class="p-date" aria-live="polite">${fav ? "A favorite" : nice(upTo[i])}</p>
      <button type="button" data-go="next" ${fav || onToday ? "disabled" : ""}>Later →</button></div>
      ${onToday ? "" : '<p class="p-return"><button type="button" data-go="today">Back to today</button></p>'}
      <div class="p-pair">${side(e.es, "es", "Español")}${side(e.it, "it", "Italiano")}</div>
      <h2>El puente · Il ponte</h2><p class="p-bridge">${esc(e.bridge)}</p>
      <h2>La trampa · La trappola</h2>
      <div class="p-trap p-es"><p><strong>Spanish speakers in Italian</strong></p><p>${esc(e.es_to_it || CLEAN)}</p></div>
      <div class="p-trap p-it"><p><strong>Italian speakers in Spanish</strong></p><p>${esc(e.it_to_es || CLEAN)}</p></div>
      <p class="p-tr">Level: ${esc(e.cefr)}</p>
      ${favorites?.length ? `<h2>Favorites</h2><div class="p-favs">${favorites.map((f, n) => `<button type="button" data-fav="${n}">
        <span class="p-text p-es" lang="es">${esc(f.es.text)}</span><span class="p-text p-it" lang="it">${esc(f.it.text)}</span></button>`).join("")}</div>` : ""}`;
    box.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
      const go = b.dataset.go;
      if (go === "today") i = last; else i += go === "next" ? 1 : -1;
      fav = null; full(box);
      (box.querySelector(`[data-go="${go}"]:not(:disabled)`) ?? box.querySelector("[data-go]:not(:disabled)"))?.focus({ preventScroll: true });
    });
    box.querySelectorAll("[data-fav]").forEach((b) => b.onclick = () => {
      fav = favorites[+b.dataset.fav]; full(box);
      box.scrollIntoView({ block: "start" });
      box.querySelector('[data-go="today"]').focus({ preventScroll: true });
    });
  };
  boxes.forEach((b) => {
    if (b.dataset.puente === "full") return full(b);
    const e = days[upTo[upTo.length - 1]];
    b.innerHTML = `<p class="p-today">Today's pair</p><p class="p-text p-es" lang="es">${esc(e.es.text)}</p><p class="p-text p-it" lang="it">${esc(e.it.text)}</p>`;
  });
})();
