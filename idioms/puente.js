// Three concepts for the Puente page. Each page says which one it wants: data-concept="a", "b" or "c".
(async () => {
  const box = document.querySelector("[data-concept]"), kind = box.dataset.concept;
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
  const head = (e) => (l, name) => `<p class="lab ${l}">${name}</p><p class="big ${kind === "b" ? "" : l}" lang="${l}">${esc(e[l].text)}</p><p class="lit">“${esc(e[l].literal)}”</p>`;
  const means = (e) => (l) => `<p>${esc(e[l].meaning)}</p><p class="ex" lang="${l}">${esc(e[l].example)}</p><p class="tr">${esc(e[l].exampleTranslation)}</p>`;
  const traps = (e) => halves((l) => l === "es"
    ? `<p class="lab es">Spanish speakers in Italian</p><p>${esc(e.es_to_it || CLEAN)}</p>`
    : `<p class="lab it">Italian speakers in Spanish</p><p>${esc(e.it_to_es || CLEAN)}</p>`);
  const bridge = (e, lab = true) => `<div class="cross">${lab ? '<p class="lab am">El puente · Il ponte</p>' : ""}<p class="note">${esc(e.bridge)}</p></div>`;
  const whole = (e) => `<div class="card">${halves((l, m) => head(e)(l, m) + means(e)(l))}${bridge(e)}${traps(e)}</div><p class="lvl lab">Level ${esc(e.cefr)}</p>`;
  const mini = (e, key, top = "") => `<button type="button" class="mini" data-open="${key}">${top ? `<span class="lab">${top}</span>` : ""}<span class="w es" lang="es">${esc(e.es.text)}</span><span class="w it" lang="it">${esc(e.it.text)}</span></button>`;
  const favs = favorites?.length ? `<section class="sec"><h2>Favorites</h2><div class="grid">${favorites.map((f, i) => mini(f, "f" + i)).join("")}</div></section>` : "";
  const pick = (k) => k[0] === "f" ? favorites[+k.slice(1)] : days[k];

  if (kind === "c") {
    const e = days[upTo[last]], past = upTo.slice(0, last).reverse();
    box.innerHTML = `<p class="date" style="margin:2rem 0 1rem">${nice(upTo[last])}</p>
      <button type="button" class="card lead" data-open="${upTo[last]}">${halves(head(e))}<span class="more">See the bridge and the trap</span></button>
      ${past.length ? `<section class="sec"><h2>The past week</h2><div class="grid">${past.map((d) => mini(days[d], d, say(d, "short", "short"))).join("")}</div></section>` : ""}
      ${favs}<dialog aria-label="Expression pair"></dialog>`;
    const dlg = box.querySelector("dialog");
    dlg.onclick = (ev) => { if (ev.target === dlg) dlg.close(); };
    box.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => {
      const k = b.dataset.open;
      dlg.innerHTML = `<div class="dtop"><p class="date">${k[0] === "f" ? "A favorite" : nice(k)}</p><button type="button" class="pill">Close</button></div>${whole(pick(k))}<br>`;
      dlg.querySelector(".pill").onclick = () => dlg.close();
      dlg.showModal(); dlg.scrollTop = 0;
    });
    return;
  }

  let i = last, fav = null;
  const draw = () => {
    const e = fav ?? days[upTo[i]], now = !fav && i === last;
    box.innerHTML = `<div class="days"><button type="button" data-go="back" ${i && !fav ? "" : "disabled"}>← Earlier</button>
      <p class="date" aria-live="polite">${fav ? "A favorite" : nice(upTo[i])}</p><button type="button" data-go="next" ${fav || now ? "disabled" : ""}>Later →</button></div>
      ${now ? "" : '<p class="back"><button type="button" class="pill" data-go="today">Back to today</button></p>'}
      ${kind === "a" ? whole(e) : `<div class="card color">${halves(head(e))}
        <details><summary>What do they mean?</summary>${halves((l, m) => `<p class="lab ${l}">${m}</p>` + means(e)(l))}</details>
        <details><summary>What bridges across?</summary>${bridge(e, false)}</details>
        <details><summary>What trips people up?</summary>${traps(e)}</details></div><p class="lvl lab">Level ${esc(e.cefr)}</p>`}${favs}`;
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
