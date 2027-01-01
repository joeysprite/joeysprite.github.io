// Book quotes. They come from book-quotes.json and stay off until at least one quote is filled in.
// Computer: hover or Tab to a book. Phone: tap a book to open a panel at the bottom of the screen.
(async () => {
  let quotes;
  try { const r = await fetch("book-quotes.json", { cache: "no-cache" }); if (!r.ok) return; quotes = await r.json(); } catch { return; }
  if (!Object.values(quotes).some((q) => q.quote?.trim())) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const inside = (name) => {
    const cut = name.lastIndexOf(", "), q = quotes[name] ?? {};
    return `${q.quote?.trim() ? `<blockquote>${esc(q.quote.trim())}</blockquote>` : ""}<p class="bk-title">${esc(name.slice(0, cut))}</p>
      <p class="bk-by">${esc(name.slice(cut + 2))}${q.quote?.trim() && q.page ? `, ${/^\d+$/.test(q.page) ? "page " : ""}${esc(q.page)}` : ""}</p>`;
  };
  const tip = Object.assign(document.createElement("div"), { className: "bk-tip", id: "bk-tip", hidden: true });
  tip.setAttribute("role", "tooltip");
  const panel = Object.assign(document.createElement("dialog"), { className: "bk-panel" });
  panel.setAttribute("aria-label", "About this book");
  document.querySelector(".inf").append(tip, panel);
  const hide = () => { tip.hidden = true; };
  const mouse = () => matchMedia("(hover:hover)").matches;
  const show = (b) => {
    tip.innerHTML = inside(b.dataset.book); tip.hidden = false;
    const r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, edge = 12;
    const head = document.querySelector("#quarto-header")?.getBoundingClientRect().bottom ?? 0;
    const x = Math.max(edge, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - edge));
    const y = r.top - h - 10 > Math.max(head, 0) + 4 ? r.top - h - 10 : r.bottom + 10;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest("button")) panel.close(); };

  document.querySelectorAll(".shelf li[title]").forEach((li) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "bk"; b.dataset.book = li.title;
    li.removeAttribute("title");
    b.append(...li.childNodes); li.append(b);
    b.setAttribute("aria-describedby", "bk-tip");
    b.onmouseenter = () => mouse() && show(b);
    b.onmouseleave = hide;
    b.onfocus = () => b.matches(":focus-visible") && mouse() && show(b);
    b.onblur = hide;
    b.onclick = () => {
      if (mouse()) return show(b);
      panel.innerHTML = `<button type="button" class="bk-close">Close</button>${inside(b.dataset.book)}`;
      panel.showModal();
    };
  });
  addEventListener("scroll", () => { // follow a book reached by keyboard; otherwise put the quote away
    const b = document.activeElement;
    b?.matches(".bk:focus-visible") && mouse() && !tip.hidden ? show(b) : hide();
  }, { passive: true, capture: true });
  addEventListener("keydown", (e) => e.key === "Escape" && hide());
})();
