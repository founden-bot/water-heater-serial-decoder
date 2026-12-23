// The age checker on index.html and embed.html. The serial number is read here, in the browser: it is never sent or kept.
import { BAND_WORDS, HEATER_BRANDS, STORE_BRANDS, ageBand, ageWords, heaterBrand, madeWords, monthsOld, readSerial, reportLine } from "./decoder.js";
import { countedWords, endWords, warrantyEnds, warrantyOf, warrantyVerdict } from "./warranty.js";

const form = document.querySelector("#checker"), result = document.querySelector("#result"), serial = document.querySelector("#serial");
const brands = document.querySelector("#brands"), store = document.querySelector("#store"), stores = document.querySelector("#stores");
const only = document.body.dataset.brand; // a page about one brand asks for the serial number alone
const warrantyFirst = document.body.dataset.focus === "warranty";
const NAMES = STORE_BRANDS.flatMap(({ code, names }) => names.map((name) => ({ name, code }))).sort((a, b) => a.name.localeCompare(b.name));
let chosen = null;

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const choose = (code, name) => {
  chosen = { code, name };
  for (const b of document.querySelectorAll("button[data-brand]")) b.setAttribute("aria-pressed", String(b.dataset.brand === name));
  serial.placeholder = heaterBrand(code).typical;
  if (serial.value.trim()) answer();
};
const pill = (code, name) => {
  const b = el("button", "pill", name);
  b.type = "button"; b.dataset.brand = name; b.setAttribute("aria-pressed", String(chosen?.name === name));
  b.addEventListener("click", () => choose(code, name));
  return b;
};
if (brands) for (const b of [...HEATER_BRANDS].sort((a, b) => a.name.localeCompare(b.name))) brands.append(pill(b.slug, b.name));
store?.addEventListener("input", () => {
  const q = store.value.trim().toLowerCase();
  stores.replaceChildren(...(q ? NAMES.filter((n) => n.name.toLowerCase().includes(q)).slice(0, 8).map((n) => pill(n.code, n.name)) : []));
  if (q && !stores.children.length) stores.append(el("span", "quiet", "Not in the list. Its label often names the maker."));
});

function answer() {
  result.replaceChildren(); result.hidden = false;
  if (!chosen) { result.append(el("p", "strong", "Choose the brand first.")); return; }
  const now = new Date(), today = { year: now.getFullYear(), month: now.getMonth() + 1 };
  const brand = heaterBrand(chosen.code), read = readSerial(brand, serial.value, today);
  if (read.kind !== "made") {
    result.append(el("p", "strong", read.why === "short" ? "Type the whole serial number." : `This does not look like a ${chosen.name} serial number.`),
      el("p", "quiet", "Copy it from the label on the side of the tank, from the line marked Serial, not Model. Letters matter too."));
    return;
  }
  const band = BAND_WORDS[read.tankless ? "tankless" : "tank"][ageBand(monthsOld(read.dates[0], today), read.tankless)];
  const made = [el("p", "made", `Made in ${read.dates.map(madeWords).join(" or ")}`), el("p", "strong", read.dates.map((d) => ageWords(d, today)).join(", or "))];
  const age = [el("p", "band", band.title), el("p", null, band.body), el("p", "quiet", read.format.how)];
  // A store brand carries its maker's date code, but its warranty is the store's or the maker's own: no years are worked out for it.
  const maker = chosen.name === brand.name ? warrantyOf(brand.slug) : undefined;
  const ends = maker ? warrantyEnds(maker, read.dates[0], today, !!read.tankless) : [];
  const warranty = [];
  if (ends.length) {
    const rows = el("ul", "ends");
    for (const e of ends) { const li = el("li"); li.append(el("span", null, `${e.years}-year ${read.tankless ? "heat exchanger" : "tank"} warranty`), el("span", e.ended ? "over" : "runs", endWords(e))); rows.append(li); }
    warranty.push(el("p", "band", warrantyVerdict(ends)), rows, el("p", "quiet", `${countedWords(maker)} Only ${maker.name} can say for sure: ${[maker.check === maker.name ? "" : maker.check, maker.phone].filter(Boolean).join(", ")}.`));
  }
  const copy = el("button", "copy", "Copy for a report"), line = reportLine(chosen.name, serial.value, read.dates, today, !!read.tankless);
  copy.type = "button";
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(line); copy.textContent = "Copied"; } catch { copy.replaceWith(el("p", "quiet", line)); }
  });
  result.append(...made, ...(warrantyFirst ? [...warranty, el("p", "quiet", read.format.how)] : [...age, ...warranty]), copy);
}
form.addEventListener("submit", (e) => { e.preventDefault(); answer(); });
const asked = only ?? new URLSearchParams(location.search).get("brand");
if (heaterBrand(asked)) choose(asked, heaterBrand(asked).name);
