// Fills the landing page with live pieces: today's idiom pair, and where each
// NHL team sits on the Average Strength rink. Both have plain fallbacks.
(async () => {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  try {
    const r = await fetch("idioms/entries.json", { cache: "no-cache" });
    const { days } = await (r.ok ? r : await fetch("https://joeysprite.github.io/idioms/entries.json")).json();
    const n = new Date(), p = (x) => String(x).padStart(2, "0");
    const today = `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
    const e = days[Object.keys(days).sort().filter((d) => d <= today).pop()];
    const box = document.querySelector("[data-pair]");
    if (e && box) {
      const side = (s, l, name) => `<div lang="${l}"><span class="pu-lab ${l}">${name}</span><b class="${l}">${esc(s.text)}</b><i lang="en">“${esc(s.literal)}”</i></div>`;
      box.innerHTML = side(e.es, "es", "Español") + side(e.it, "it", "Italiano");
      box.hidden = false;
      document.querySelector(".pu-day").hidden = false;
    }
  } catch { /* the card still shows its name and tagline */ }
  try {
    const doc = new DOMParser().parseFromString(await (await fetch("/average-strength/")).text(), "text/html");
    const dots = [...doc.querySelectorAll("svg.rink.wide")][0].querySelectorAll(".team circle");
    const g = document.querySelector(".dots");
    if (g) g.innerHTML = [...dots].map((c) => `<circle cx="${+c.getAttribute("cx")}" cy="${+c.getAttribute("cy")}" r="15"/>`).join("");
  } catch { /* the rink stays empty */ }
})();
