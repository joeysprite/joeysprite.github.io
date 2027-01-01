// Book quotes. They come from book-quotes.json and stay off until at least one quote is filled in.
// Computer: click a book with a quote and it comes off the shelf and opens. Phone: tap any book for a panel at the bottom.
// To try it with sample text, add ?preview to the page's address.
(async () => {
  let quotes;
  try { const r = await fetch("book-quotes.json", { cache: "no-cache" }); if (!r.ok) return; quotes = await r.json(); } catch { return; }
  if (new URLSearchParams(location.search).has("preview"))
    document.querySelectorAll(".shelf li[title]").forEach((li) => { if (!quotes[li.title]?.quote) quotes[li.title] = { quote: "Sample text only. Your quote from the book will sit here, a sentence or two long.", page: "112" }; });
  if (!Object.values(quotes).some((q) => q.quote?.trim())) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const inside = (name) => {
    const cut = name.lastIndexOf(", "), q = quotes[name] ?? {};
    return `${q.quote?.trim() ? `<blockquote>${esc(q.quote.trim())}</blockquote>` : ""}<p class="bk-title">${esc(name.slice(0, cut))}</p>
      <p class="bk-by">${esc(name.slice(cut + 2))}${q.quote?.trim() && q.page ? `, ${/^\d+$/.test(q.page) ? "page " : ""}${esc(q.page)}` : ""}</p>`;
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
      cover: [{ transform: "rotateY(0deg)" }, { transform: "rotateY(0deg)", offset: .42, easing: "cubic-bezier(.45,0,.25,1)" }, { transform: "rotateY(-180deg)" }],
      shade: [{ background: "rgba(10,24,28,0)" }, { background: "rgba(10,24,28,.72)", offset: .5 }, { background: "rgba(10,24,28,.72)" }] };
  };
  const play = (direction) => {
    const f = frames(), o = { duration: calm() ? 1 : direction === "normal" ? 1250 : 1000, fill: "both", direction };
    return Promise.all([["book", stage.querySelector(".bk-book")], ["cover", stage.querySelector(".bk-cover")], ["shade", stage]].map(([k, el]) => {
      el.getAnimations().forEach((a) => a.cancel()); return el.animate(f[k], o).finished;
    })).catch(() => {});
  };
  const openBook = async (b) => {
    if (out) return;
    const img = b.querySelector("img"), r = img.getBoundingClientRect(), vw = document.documentElement.clientWidth, name = b.dataset.book, q = quotes[name], cut = name.lastIndexOf(", ");
    const k = Math.min(innerHeight * .74, 560, vw * .46 * r.height / r.width) / r.height, W = r.width * k, H = r.height * k;
    out = { b, img, W, left: vw / 2, top: (innerHeight - H) / 2, busy: true };
    const page = q.page ? `${/^\d+$/.test(q.page) ? "Page " : ""}${esc(q.page)}` : "";
    stage.setAttribute("aria-label", name);
    stage.innerHTML = `<div class="bk-book" style="left:${out.left}px;top:${out.top}px;width:${W}px;height:${H}px">
      <div class="bk-page"><div class="bk-words"><blockquote>${esc(q.quote.trim())}</blockquote>${page ? `<p class="bk-by">${page}</p>` : ""}</div><button type="button" class="bk-close">Close</button></div>
      <div class="bk-cover"><img src="${esc(img.currentSrc || img.src)}" alt=""><div class="bk-inside"><p class="bk-title">${esc(name.slice(0, cut))}</p><p class="bk-by">${esc(name.slice(cut + 2))}</p></div></div></div>`;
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
  stage.onclick = (e) => { if (e.target === stage || e.target.closest("button")) closeBook(); };
  stage.addEventListener("close", putBack);
  addEventListener("resize", putBack);
  panel.onclick = (e) => { if (e.target === panel || e.target.closest("button")) panel.close(); };

  document.querySelectorAll(".shelf li[title]").forEach((li) => {
    const name = li.title, b = document.createElement("button");
    b.type = "button"; b.className = "bk"; b.dataset.book = name;
    b.classList.toggle("has-quote", !!quotes[name]?.quote?.trim());
    b.append(...li.childNodes); li.append(b);
    b.onclick = () => {
      if (!small()) return b.matches(".has-quote") && openBook(b);
      panel.innerHTML = `<button type="button" class="bk-close">Close</button>${inside(name)}`;
      panel.setAttribute("aria-label", name);
      panel.showModal();
    };
  });
})();
