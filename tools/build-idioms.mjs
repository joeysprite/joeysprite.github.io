#!/usr/bin/env node
// Writes the daily idiom pairs for the site, using the schedule in the
// Puente-Al-Giorno repo. Reads that repo only; never changes it.
//
//   node tools/build-idioms.mjs <puente folder> <output file>
//
// Writes a window of days so readers can look back, and so the page still
// works if a nightly build is late.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const DAYS_BACK = 7, DAYS_AHEAD = 14;
const root = resolve(process.argv[2]), out = resolve(process.argv[3]);
const { buildYear } = await import(pathToFileURL(join(root, "tools/schedule.mjs")));
const read = (f) => JSON.parse(readFileSync(join(root, f), "utf8"));

const bank = readdirSync(join(root, "bank")).filter((f) => f.endsWith(".json")).map((f) => read(`bank/${f}`));
const byId = new Map(bank.map((e) => [e.id, e]));
const events = read("events.json"), overrides = read("overrides.json");

const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const dates = [];
for (let n = -DAYS_BACK; n <= DAYS_AHEAD; n++) dates.push(day(n));

const schedule = new Map();
for (const y of new Set(dates.map((d) => Number(d.slice(0, 4)))))
  for (const [d, v] of buildYear(y, bank, events, overrides).schedule) schedule.set(d, v.id);

const side = ({ text, literal, meaning, example, exampleTranslation }) =>
  ({ text, literal, meaning, example, exampleTranslation });
const entry = (e) => ({ cefr: e.cefr, es: side(e.es), it: side(e.it), bridge: e.bridge.note,
  es_to_it: e.bridge.interference?.es_to_it ?? null, it_to_es: e.bridge.interference?.it_to_es ?? null });
const days = {};
for (const d of dates) {
  const e = byId.get(schedule.get(d));
  if (e?.review?.status !== "approved") { console.error(`no approved entry for ${d}`); continue; }
  days[d] = entry(e);
}
if (!days[day(0)]) { console.error("nothing scheduled for today"); process.exit(1); }
mkdirSync(dirname(out), { recursive: true });

// Favorites: entry numbers listed in idioms/favorites.json, approved ones only.
const picks = JSON.parse(readFileSync(new URL("../idioms/favorites.json", import.meta.url), "utf8"));
const favorites = picks.map((id) => byId.get(id)).filter((e) => e?.review?.status === "approved").map(entry);
if (favorites.length < picks.length) console.error("some favorites are missing or not approved, so they were left out");
writeFileSync(out, JSON.stringify({ days, favorites }));
console.log(`${Object.keys(days).length} days, ${favorites.length} favorites -> ${out}; today: ${days[day(0)].es.text} / ${days[day(0)].it.text}`);
