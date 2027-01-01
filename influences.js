// Book quotes. They come from book-quotes.json and stay off until at least one quote is filled in.
// Computer: click a book with a quote and it comes off the shelf and opens. Phone: tap any book for a panel at the bottom.
// Each quote can have a note ("impact"): quote on the left page, note on the right. The arrows turn the page.
// To try it with sample text, add ?preview to the page's address.
(async () => {
  let quotes;
  try { const r = await fetch("book-quotes.json", { cache: "no-cache" }); if (!r.ok) return; quotes = await r.json(); } catch { return; }
  if (new URLSearchParams(location.search).has("preview"))
    document.querySelectorAll(".shelf li[title]").forEach((li) => { if (!quotes[li.title]?.length) quotes[li.title] = [
      { quote: "Sample text only. Your first quote from the book will sit here, a sentence or two long.", page: "12", impact: "Sample text only. Your own words go here: what this line changed in how you work or think. A short paragraph fits well, perhaps with one example of a decision you made differently because of it, or a habit you picked up and still use today." },
      { quote: "Sample text only. Turning the page brings up your second quote.", page: "112", impact: "Sample text only. Each quote gets its own note, so this one changes with the page." },
      { quote: "Sample text only. A quote with no note yet still works. It moves to this side, with the title on the left.", page: "Chapter 9" }]; });
  if (!Object.values(quotes).some((q) => q.length)) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const split = (name) => { const cut = name.lastIndexOf(", "); return [name.slice(0, cut), name.slice(cut + 2)].map(esc); };
  const quote = (q) => `<blockquote>${esc(q.quote.trim())}</blockquote>${q.page ? `<p class="bk-by">${/^\d+$/.test(q.page) ? "Page " : ""}${esc(q.page)}</p>` : ""}`;
  const note = (q) => q.impact?.trim() ? `<div class="bk-note"><h3>How it has impacted me</h3><p>${esc(q.impact.trim()).replace(/\n+/g, "</p><p>")}</p></div>` : "";
  const controls = (n) => `<div class="bk-nav">${n > 1 ? `<button type="button" data-turn="-1" aria-label="Previous quote">←</button><span class="bk-count"></span><button type="button" data-turn="1" aria-label="Next quote">→</button>` : ""}<button type="button" class="bk-close">Close</button></div>`;
  // Put quote number i on a page and update its arrows and count
  const fill = (box, list, i, html) => {
    box.querySelector(".bk-words").innerHTML = html;
    const count = box.querySelector(".bk-count"); if (!count) return;
    count.textContent = `${i + 1} of ${list.length}`;
    box.querySelectorAll("[data-turn]").forEach((b) => b.setAttribute("aria-disabled", !list[i + +b.dataset.turn]));
  };
  const panel = Object.assign(document.createElement("dialog"), { className: "bk-panel" });
  const stage = Object.assign(document.createElement("dialog"), { className: "bk-stage" });
  document.querySelector(".inf").append(panel, stage);
  const small = () => innerWidth <= 700, calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

  // The opening book. It starts exactly on top of the one on the shelf, moves to the middle, then the cover swings open.
  let out = null;
  const frames = () => {
    const r = out.img.getBoundingClientRect(), { W, left, top } = out;
    const shelf = `translate(${r.left - left}px,${r.top - top}px) scale(${r.width / W})`, closed = `translate(${-W / 2}px,0) scale(1)`, open = "translate(0,0) scale(1)";
    return { book: [{ transform: shelf, easing: "cubic-bezier(.3,0,.2,1)" }, { transform: closed, offset: .45, easing: "ease-in-out" }, { transform: open }],
      cover: [{ transform: "rotateY(0deg)" }, { transform: "rotateY(0deg)", offset: .42, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "rotateY(-90deg)", offset: .7, easing: "cubic-bezier(.1,.4,.5,1)" }, { transform: "rotateY(-180deg)" }],
      shadow: [{ transform: "scaleX(.5)", opacity: 0 }, { transform: "scaleX(.5)", opacity: 1, offset: .35 }, { transform: "scaleX(.5)", opacity: 1, offset: .7 }, { transform: "scaleX(1)", opacity: 1 }],
      shade: [{ background: "rgba(10,24,28,0)" }, { background: "rgba(10,24,28,.72)", offset: .5 }, { background: "rgba(10,24,28,.72)" }] };
  };
  const play = (direction) => {
    const f = frames(), o = { duration: calm() ? 1 : direction === "normal" ? 1250 : 1000, fill: "both", direction };
    const cover = stage.querySelector(".bk-cover");
    [...cover.children].forEach((s) => s.getAnimations().forEach((a) => a.cancel())); sides(cover, .7, o);
    return Promise.all([["book", stage.querySelector(".bk-book")], ["cover", stage.querySelector(".bk-cover")], ["shadow", stage.querySelector(".bk-shadow")], ["shade", stage]].map(([k, el]) => {
      el.getAnimations().forEach((a) => a.cancel()); return el.animate(f[k], o).finished;
    })).catch(() => {});
  };
  // Left page: the quote, or the title when a quote has no note yet. Right page: the note, or that quote.
  const left = (q) => note(q) ? `<div class="bk-inside bk-quoted"><p class="bk-run"><b>${out.title}</b> ${out.by}</p><div class="bk-words">${quote(q)}</div></div>`
    : `<div class="bk-inside"><p class="bk-title">${out.title}</p><p class="bk-by">${out.by}</p></div>`;
  const right = (box, i) => fill(box, out.list, i, note(out.list[i]) || quote(out.list[i]));
  const setLeft = (q) => { stage.querySelector(".bk-cover .bk-inside").outerHTML = left(q); };
  // Swap a turning page's two sides exactly when it is edge-on, so no browser shows the wrong one
  const sides = (el, mid, o) => [[el.children[0], 1, 0], [el.children[1], 0, 1]].map(([side, a, b]) =>
    side.animate([{ opacity: a }, { opacity: a, offset: mid }, { opacity: b, offset: mid }, { opacity: b }], o));
  // Turn one page: a loose leaf carries the old quote over (or brings the earlier one back)
  const turn = async (step) => {
    if (!out || out.busy || !out.list[out.i + step]) return;
    out.busy = true;
    const page = stage.querySelector(".bk-page"), leaf = document.createElement("div"), next = out.i + step;
    leaf.className = "bk-leaf"; leaf.inert = true;
    const face = page.cloneNode(true), now = out.list[out.i], then = out.list[next];
    leaf.append(face); leaf.insertAdjacentHTML("beforeend", left(step > 0 ? then : now));
    if (step > 0) right(page, next); else { right(face, next); setLeft(then); }
    const o = { duration: calm() ? 1 : 750, fill: "both", direction: step > 0 ? "normal" : "reverse" };
    sides(leaf, .5, o); page.parentNode.append(leaf);
    await leaf.animate([{ transform: "rotateY(0deg)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "rotateY(-90deg)", offset: .5, easing: "cubic-bezier(.1,.4,.5,1)" }, { transform: "rotateY(-180deg)" }], o).finished.catch(() => {});
    if (!out) return;
    if (step > 0) setLeft(then); else right(page, next);
    leaf.remove(); out.i = next; out.busy = false;
  };
  const openBook = async (b) => {
    if (out) return;
    const img = b.querySelector("img"), r = img.getBoundingClientRect(), vw = document.documentElement.clientWidth, name = b.dataset.book, list = quotes[name], [title, by] = split(name);
    const k = Math.min(innerHeight * .74, 560, vw * .46 * r.height / r.width) / r.height, W = r.width * k, H = r.height * k;
    out = { b, img, list, i: 0, title, by, W, left: vw / 2, top: (innerHeight - H) / 2, busy: true };
    stage.setAttribute("aria-label", name);
    stage.innerHTML = `<div class="bk-book" style="left:${out.left}px;top:${out.top}px;width:${W}px;height:${H}px">
      <div class="bk-shadow"></div><div class="bk-page"><div class="bk-words" aria-live="polite"></div>${controls(list.length)}</div>
      <div class="bk-cover"><img src="${esc(img.currentSrc || img.src)}" alt="">${left(list[0])}</div></div>`;
    right(stage.querySelector(".bk-page"), 0);
    stage.showModal(); img.style.visibility = "hidden";
    await play("normal"); if (out) out.busy = false;
  };
  const closeBook = async () => {
    if (!out || out.busy) return;
    out.busy = true;
    await play("reverse"); putBack();
  };
  const putBack = () => { if (!out) return; const { b, img } = out; out = null; img.style.visibility = ""; if (stage.open) stage.close(); b.focus({ preventScroll: true }); };
  stage.addEventListener("cancel", (e) => { e.preventDefault(); closeBook(); });
  stage.onclick = (e) => { const t = e.target.closest("[data-turn]");
    if (t) turn(+t.dataset.turn); else if (e.target === stage || e.target.closest(".bk-close")) closeBook(); };
  stage.addEventListener("keydown", (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) turn(s); });
  stage.addEventListener("close", putBack);
  addEventListener("resize", putBack);
  // Phone panel
  let shown = { list: [], i: 0 };
  const flip = (step) => { if (shown.list[shown.i + step]) (shown.i += step, sheet()); };
  const sheet = () => { const q = shown.list[shown.i]; fill(panel, shown.list, shown.i, q ? quote(q) + note(q) : ""); panel.querySelector(".bk-words").scrollTop = 0; };
  panel.onclick = (e) => { const t = e.target.closest("[data-turn]"); if (t) flip(+t.dataset.turn); else if (e.target === panel || e.target.closest(".bk-close")) panel.close(); };

  document.querySelectorAll(".shelf li[title]").forEach((li) => {
    const name = li.title, b = document.createElement("button");
    b.type = "button"; b.className = "bk"; b.dataset.book = name;
    b.classList.toggle("has-quote", !!quotes[name]?.length);
    b.append(...li.childNodes); li.append(b);
    b.onclick = () => {
      if (!small()) return b.matches(".has-quote") && openBook(b);
      const [title, by] = split(name); shown = { list: quotes[name] ?? [], i: 0 };
      panel.innerHTML = `<p class="bk-title">${title}</p><p class="bk-by">${by}</p><div class="bk-words" aria-live="polite"></div>${controls(shown.list.length)}`;
      sheet();
      panel.setAttribute("aria-label", name);
      panel.showModal();
    };
  });
})();
