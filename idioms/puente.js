// Shows the pair for the reader's own date, in the layout of the Puente emails.
(async () => {
  const box = document.querySelector("[data-puente]");
  const get = async (u) => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw 0; return r.json(); };
  let data;
  try { data = await get("entries.json").catch(() => get("https://joeysprite.github.io/idioms/entries.json")); }
  catch { box.innerHTML = '<p class="tag">Today’s pair didn’t load. Try refreshing the page.</p>'; return; }
  const { days, favorites } = data;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n = new Date(), p2 = (x) => String(x).padStart(2, "0");
  const today = `${n.getFullYear()}-${p2(n.getMonth() + 1)}-${p2(n.getDate())}`;
  // Most weekends run one pair on both days, so those days count as one entry, kept under the later date.
  const upTo = [], from = {};
  for (const d of Object.keys(days).sort().filter((d) => d <= today)) {
    const prev = upTo.at(-1);
    if (prev && days[prev].es.text === days[d].es.text && days[prev].it.text === days[d].it.text) { upTo.pop(); from[d] = from[prev] ?? prev; }
    upTo.push(d);
  }
  const last = upTo.length - 1;
  if (last < 0) return;
  const say = (d, weekday, month) => {
    const f = (x) => new Date(x + "T12:00:00"), o = { weekday, month, day: "numeric" };
    const fmt = new Intl.DateTimeFormat("en-US", from[d] && d !== upTo[last] ? { month, day: "numeric" } : o);
    return from[d] && d !== upTo[last] ? fmt.formatRange(f(from[d]), f(d)) : fmt.format(f(d));
  };
  const nice = (d) => say(d, "long", "long");
  const CLEAN = "No trap this way: it crosses cleanly.";
  const L = [["es", "Español"], ["it", "Italiano"]];
  const halves = (f) => `<div class="halves">${L.map(([l, name]) => `<div>${f(l, name)}</div>`).join("")}</div>`;
  const head = (e) => (l) => `<p class="big ${l}" lang="${l}">${esc(e[l].text)}</p><p class="lit">“${esc(e[l].literal)}”</p>`;
  const means = (e) => (l) => `<p>${esc(e[l].meaning)}</p><p class="ex" lang="${l}">${esc(e[l].example)}</p><p class="tr">${esc(e[l].exampleTranslation)}</p>`;
  const trap = (l, dir, who, text) => `<div class="trap ${l}"><p class="lab">${dir} <span>${who}</span></p><p>${esc(text || CLEAN)}</p></div>`;
  const whole = (e) => `<div class="card">
    ${halves((l, name) => `<p class="bar ${l}" lang="${l}">${name}</p><div class="in">${head(e)(l)}${means(e)(l)}</div>`)}
    <section class="cross"><h2 class="lab am">El puente · Il ponte</h2><p class="note">${esc(e.bridge)}</p></section>
    <section class="traps"><h2 class="lab am">La trampa · La trappola</h2><div>
      ${trap("es", "ES → IT", "Spanish speakers in Italian", e.es_to_it)}
      ${trap("it", "IT → ES", "Italian speakers in Spanish", e.it_to_es)}</div></section>
  </div><p class="lvl lab">Level ${esc(e.cefr)}</p>`;
  const mini = (e, key) => `<button type="button" class="mini" data-open="${key}"><span class="pair">${L.map(([l, name]) =>
    `<span class="half"><span class="bar ${l}" lang="${l}">${name}</span><span class="c"><span class="w ${l}" lang="${l}">${esc(e[l].text)}</span><span class="lit">“${esc(e[l].literal)}”</span></span></span>`).join("")}</span></button>`;
  const favs = favorites?.length ? `<section class="sec"><h2>Favorites</h2><div class="grid">${favorites.map((f, i) => mini(f, "f" + i)).join("")}</div></section>` : "";
  const pick = (k) => k[0] === "f" ? favorites[+k.slice(1)] : days[k];


  let i = last, fav = favorites?.[location.hash.match(/^#favorite-(\d+)$/)?.[1] - 1] ?? null; // a link ending in #favorite-2 opens the second one
  const draw = () => {
    const e = fav ?? days[upTo[i]], now = !fav && i === last;
    box.innerHTML = `<div class="days"><button type="button" data-go="back" ${i && !fav ? "" : "disabled"}>← Earlier</button>
      <p class="date" aria-live="polite">${fav ? "A favorite" : nice(upTo[i])}</p><button type="button" data-go="next" ${fav || now ? "disabled" : ""}>Later →</button></div>
      ${now ? "" : '<p class="back"><button type="button" class="pill" data-go="today">Back to today</button></p>'}
      ${whole(e)}${favs}`;
    box.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
      const g = b.dataset.go;
      if (g === "today") i = last; else i += g === "next" ? 1 : -1;
      fav = null; draw();
      (box.querySelector(`[data-go="${g}"]:not(:disabled)`) ?? box.querySelector("[data-go]:not(:disabled)"))?.focus({ preventScroll: true });
    });
    box.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => {
      fav = pick(b.dataset.open); draw(); box.scrollIntoView({ block: "start" });
      box.querySelector('[data-go="today"]').focus({ preventScroll: true });
    });
  };
  draw();
})();
