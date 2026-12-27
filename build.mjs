// Writes index.html, a page per brand, embed.html, README.md and sitemap.xml from decoder.js, so the pages and the code can never disagree. Run: node build.mjs
import { writeFileSync } from "node:fs";
import { HEATER_BRANDS, STORE_BRANDS, STORE_BRAND_COUNT, bradfordYears, geYears, madeWords, monthLetters, readSerial, rinnaiYears } from "./decoder.js";
import { MAKER_WARRANTIES, countedWords, endWords, ownerWords, warrantyEnds } from "./warranty.js";

const now = new Date(), TODAY = { year: now.getFullYear(), month: now.getMonth() + 1 };
const PAGE = "https://founden-bot.github.io/water-heater-serial-decoder/", SITE = "https://waterdamagerepair.now";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const made = (brand, serial) => readSerial(brand, serial, TODAY).dates?.map(madeWords).join(" or ") ?? "";
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const storesOf = (slug) => STORE_BRANDS.find((s) => s.code === slug)?.names ?? [];
const LETTERS = {
  "a-o-smith": { months: "common" }, state: { months: "common" }, reliance: { months: "common" },
  "bradford-white": { months: "common", years: bradfordYears(TODAY), order: ["second", "first"] },
  rinnai: { months: "common", years: rinnaiYears(TODAY), order: ["second", "first"] },
  ge: { months: "ge", years: geYears(TODAY), order: ["first", "second"] },
};
const TITLE = `Water Heater Age by Serial Number: Decoder for ${HEATER_BRANDS.length} Brands`;
const ABOUT = `Type the serial number of a Rheem, Bradford White, A. O. Smith, GE or other water heater and see the month it was made. Date code charts for ${HEATER_BRANDS.length} brands and ${STORE_BRAND_COUNT} store brands. Free, open source.`;

const checker = `<form id="checker" class="card" autocomplete="off">
  <p class="strong">1. Which brand is on the heater?</p>
  <div id="brands" class="pills"></div>
  <label for="store">A store brand? Type its name</label>
  <input id="store" type="text" placeholder="Hotpoint">
  <div id="stores" class="pills"></div>
  <p class="strong">2. Its serial number, from the label on the side</p>
  <label for="serial">Serial number, with its letters. It stays in your browser.</label>
  <div class="row"><input id="serial" type="text" autocapitalize="characters" spellcheck="false" placeholder="RHLN0106534307"><button type="submit">Show its age</button></div>
  <div id="result" aria-live="polite" hidden></div>
</form>`;
const oneBrand = (b, button = "Show its age") => `<form id="checker" class="card" autocomplete="off">
  <label for="serial">The serial number on its label, with its letters. It stays in your browser.</label>
  <div class="row"><input id="serial" type="text" autocapitalize="characters" spellcheck="false" placeholder="${esc(b.typical)}"><button type="submit">${button}</button></div>
  <div id="result" aria-live="polite" hidden></div>
  <p class="quiet">Another brand? <a href="index.html">Check any of ${HEATER_BRANDS.length} brands</a></p>
</form>`;
const next = (path, words) => `<a href="${SITE}${path}">${words}</a>`;
const head = (title, extra = "") => `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
${extra}</head>`;

const letterGrid = (title, items) => `<h3>${esc(title)}</h3>\n<div class="letters">${items.map(([l, w]) => `<div><b>${l}</b>${esc(w)}</div>`).join("")}</div>`;
const charts = (b) => {
  const c = LETTERS[b.slug];
  if (!c) return "";
  const months = monthLetters(c.months).map((m) => [m.letter, m.month]);
  return (c.years ? letterGrid(`${b.name} year letters (the ${c.order[1]} letter)`, c.years.map((y) => [y.letter, [...y.years].reverse().join(", ")])) + "\n" : "")
    + letterGrid(c.years ? `${b.name} month letters (the ${c.order[0]} letter)` : `${b.name} month letters`, months);
};
/** What a serial number of each year starts with, for the brands that write the year in digits. A row is printed only if the decoder reads that year in it. */
const YEAR_CODES = {
  "month-year": { show: (y) => `01${y} to 12${y}`, note: "The four digits after the letters: month, then year. Where one more letter stands right before the digits, the first two can be the week instead." },
  "year-week": { show: (y) => `${y}01 to ${y}52`, note: "The first four digits: year, then week." },
  "letter-year": { show: (y) => `A${y} to M${y}` },
  "full-year": { show: (y, full) => `${full}.01 to ${full}.12`, note: "The year in full, a point, then the month." },
  "after-c": { show: (y) => `${y}, then the month`, note: "The two digits after the four digits and the letter." },
};
const smith = [["letter-year", 2000, 2007, (y) => `E${y}A135491`], ["year-week", 2009, 2026, (y) => `${y}36111786352`]];
const rheem = [["month-year", 2000, 2026, (y) => `RHLN06${y}534307`]];
const YEARS = {
  rheem, ruud: rheem, richmond: rheem, "a-o-smith": smith, state: smith, reliance: smith,
  american: [["year-week", 2000, 2026, (y) => `${y}24115263020`]], whirlpool: [["year-week", 2000, 2026, (y) => `${y}28104380`]],
  kenmore: [["year-week", 2009, 2026, (y) => `${y}10A002243`]], takagi: [["year-week", 2009, 2026, (y) => `${y}14E000453`]],
  noritz: [["full-year", 2004, 2026, (y, full) => `${full}.06-004472`]], navien: [["after-c", 2010, 2026, (y) => `7414C${y}X1771143`]],
};
const yearGrid = (b) => {
  const parts = YEARS[b.slug];
  if (!parts) return "";
  const rows = parts.flatMap(([kind, from, to, sample]) => Array.from({ length: to - from + 1 }, (_, i) => from + i).map((full) => {
    const yy = String(full).slice(2), serial = sample(yy, full), read = readSerial(b, serial, TODAY);
    if (read.kind !== "made" || read.dates.some((d) => d.year !== full)) throw new Error(`${b.slug} ${serial} does not read as ${full}`);
    return [full, YEAR_CODES[kind].show(yy, full)];
  })).reverse();
  return `<h2>${esc(b.name)} serial numbers by year</h2>
<p>${esc(YEAR_CODES[parts.at(-1)[0]].note)}${parts.length > 1 ? " Until about 2008 a letter was the month, with the year right behind it. Tanks from 2008 can carry either." : ""}</p>
<div class="letters years">${rows.map(([y, w]) => `<div><b>${y}</b>${esc(w)}</div>`).join("")}</div>`;
};
const codes = (b) => `<ul class="code">
${b.formats.map((f) => `<li><div class="top"><span class="mono">${esc(f.example)}</span><span>${esc(made(b, f.example))}</span></div><p class="quiet">${esc(f.when)}</p><p>${esc(f.how)}</p></li>`).join("\n")}
</ul>`;
const usual = (b) => readSerial(b, b.typical, TODAY).format;

const EMBED = `<iframe src="${PAGE}embed.html" title="Water heater age by serial number" width="100%" height="640" style="border:0" loading="lazy" allow="clipboard-write"></iframe>`;
const data = { "@context": "https://schema.org", "@type": "SoftwareSourceCode", name: "Water heater serial number decoder", description: ABOUT, url: PAGE, codeRepository: "https://github.com/founden-bot/water-heater-serial-decoder", programmingLanguage: "JavaScript", license: "https://opensource.org/license/mit", author: { "@type": "Organization", name: "WaterDamageRepair.Now", url: SITE } };

writeFileSync("index.html", `${head(TITLE, `<meta name="description" content="${esc(ABOUT)}">
<link rel="canonical" href="${PAGE}">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(ABOUT)}">
<meta property="og:url" content="${PAGE}">
<meta property="og:image" content="${PAGE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(data)}</script>
`)}
<body>
<header><div class="in"><img src="icon.svg" alt="" width="28" height="28">Water heater serial number decoder</div></header>
<main>
<h1>How old is your water heater?</h1>
<p>Its serial number holds the month it was made. Pick the brand, type the number and read its age.</p>
${checker}
<p>Past 10 years, or leaking? ${next("/plumbing#water-heater", "What a repair or a new heater costs, and a plumber's number")}, for US homes.</p>
<h2>Every brand's date code</h2>
<p>The usual serial number of each brand and its date. A brand's own page has its other codes and a chart of its years.</p>
<ul class="code">
${HEATER_BRANDS.map((b) => `<li><div class="top"><a href="${b.slug}.html">${esc(b.name)} water heater age</a><span>${esc(made(b, b.typical))}</span></div><p class="mono">${esc(b.typical)}</p><p>${esc(usual(b).how)}</p></li>`).join("\n")}
</ul>
<h3>Store brands</h3>
<p>These names were built by a maker above, and carry its code.</p>
<ul class="code">
${STORE_BRANDS.map(({ code, names }) => `<li><a href="${code}.html">${esc(HEATER_BRANDS.find((b) => b.slug === code).name)}</a><p>${esc(list(names))}</p></li>`).join("\n")}
</ul>
<h2>How long a water heater lasts</h2>
<p>A tank usually lasts 6 to 12 years (InterNACHI). Leaks get much more likely from year five, and three out of four fail before they are 12 (Connecticut Insurance Department). A gas tankless heater can reach 20 years with a yearly service (Amica).</p>
<h2>When its warranty ends</h2>
<p>For six makers the checker also says when the warranty ends, counted the way the maker counts it: ${MAKER_WARRANTIES.map((m) => `<a href="${m.slug}-warranty.html">${esc(m.name)}</a>`).join(", ")}.</p>
<h2>Put the checker on your own site</h2>
<p>Home inspectors, plumbers and property managers can use it free. It sets no cookie and sends the serial number nowhere. Its last button copies one sentence for an inspection report.</p>
<pre tabindex="0" role="region" aria-label="Code for your own site">${esc(EMBED)}</pre>
<p>Or take the code: <a href="https://github.com/founden-bot/water-heater-serial-decoder">decoder.js on GitHub</a>, MIT licence, no dependencies, with every charted serial number as a test.</p>
<h2>Where the codes come from</h2>
<p>InterNACHI's dating chart, Energy Trust of Oregon's decoder for contractors, the Building Intelligence Center's page for each brand, and the makers' own pages, read on December 23, 2026. A code is here only where a chart shows a serial number of it. Where one can mean two dates, the checker says both or gives the year alone.</p>
</main>
<footer><div class="in">Made by <a href="${SITE}">WaterDamageRepair.Now</a>, a guide to what home water damage costs. It is not connected with any of these makers, and may earn money when a visitor to its site calls a plumber.</div></footer>
<script type="module" src="tool.js"></script>
</body>
</html>
`);

const warrantyPage = (slug) => (MAKER_WARRANTIES.some((m) => m.slug === slug) ? `${slug}-warranty.html` : null);
const the = (name) => (/^[AEIO]/.test(name) ? "an" : "a") + " " + name;
for (const b of HEATER_BRANDS) {
  const title = `${b.name} Water Heater Age by Serial Number: Date Code Chart`;
  const about = `Type the serial number and see when your ${b.name} water heater was made. ${b.typical} is ${made(b, b.typical)}. Every ${b.name} date code, with a chart. Free.`;
  writeFileSync(`${b.slug}.html`, `${head(title, `<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${PAGE}${b.slug}.html">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${PAGE}${b.slug}.html">
<meta property="og:image" content="${PAGE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`)}
<body data-brand="${b.slug}">
<header><div class="in"><img src="icon.svg" alt="" width="28" height="28"><a class="home" href="index.html">Water heater serial number decoder</a></div></header>
<main>
<h1>How old is your ${esc(b.name)} water heater?</h1>
<p>Its serial number holds the date it was made. ${esc(b.typical)}, for one, is ${esc(made(b, b.typical))}.</p>
${oneBrand(b)}
<p>Past 10 years, or leaking? ${next("/plumbing#water-heater", "What a repair or a new heater costs, and a plumber's number")}, for US homes.${warrantyPage(b.slug) ? ` Still young? <a href="${warrantyPage(b.slug)}">How the ${esc(b.name)} warranty works</a>.` : ""}</p>
<h2>How to read ${esc(the(b.name))} serial number</h2>
${codes(b)}
${storesOf(b.slug).length ? `<p>The same codes are on ${esc(list(storesOf(b.slug)))}.</p>` : ""}
${yearGrid(b)}
${charts(b)}
<h2>Where the number is</h2>
<p>On the ${b.formats.every((f) => f.tankless) ? "label on the side of the unit" : "large label on the side of the tank"}, on the line marked Serial. The line marked Model holds no date. If the label also prints a date, trust the printed one.</p>
<h2>Other brands</h2>
<p class="pills">${HEATER_BRANDS.filter((o) => o !== b).map((o) => `<a class="pill" href="${o.slug}.html">${esc(o.name)}</a>`).join(" ")}</p>
</main>
<footer><div class="in">Made by <a href="${SITE}">WaterDamageRepair.Now</a>, a guide to what home water damage costs. It is not connected with ${esc(b.name)}, and may earn money when a visitor to its site calls a plumber. Codes read on December 23, 2026, from InterNACHI, Energy Trust of Oregon, the Building Intelligence Center and the makers.</div></footer>
<script type="module" src="tool.js"></script>
</body>
</html>
`);
}

/** One warranty page per maker whose own form was read. */
for (const m of MAKER_WARRANTIES) {
  const brand = HEATER_BRANDS.find((b) => b.slug === m.slug), tankless = !m.lengths.tank, main = tankless ? "Heat exchanger" : "Tank";
  const sold = { year: TODAY.year - 8, month: 6 }, ends = warrantyEnds(m, sold, TODAY, tankless);
  const title = `${m.name} Water Heater Warranty Check by Serial Number`;
  const about = `Type the serial number to see when ${the(m.name)} water heater's warranty ends. Years for the ${main.toLowerCase()}, parts and labor, and whether a later owner is covered.`;
  const example = `One made in ${madeWords(sold)}: ${list(ends.map((e) => `the ${e.years}-year warranty ${e.ended ? "ended in" : "runs to"} ${madeWords(e.end)}`))}.`;
  writeFileSync(`${m.slug}-warranty.html`, `${head(title, `<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${PAGE}${m.slug}-warranty.html">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${PAGE}${m.slug}-warranty.html">
<meta property="og:image" content="${PAGE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`)}
<body data-brand="${m.slug}" data-focus="warranty">
<header><div class="in"><img src="icon.svg" alt="" width="28" height="28"><a class="home" href="index.html">Water heater serial number decoder</a></div></header>
<main>
<h1>Is your ${esc(m.name)} water heater still under warranty?</h1>
<p>Its serial number says when it was made, and ${esc(m.name)}'s own form says how many years it is covered. This is not ${esc(m.name)}.</p>
${oneBrand(brand, "Check it")}
<p>Warranty over? ${next("/plumbing#water-heater", "What a repair or a new heater costs, and a plumber's number")}, for US homes.</p>
<h2>How the ${esc(m.name)} warranty counts</h2>
<p>${esc(countedWords(m))}</p>
<p>${esc(example)}</p>
<p>${esc(ownerWords(m).line)}</p>
<h2>Years by kind of heater</h2>
<ul class="code">
${m.terms.map((t) => `<li><p class="strong">${esc(t.heater)}</p><p>${tankless || /tankless/i.test(t.heater) ? "Heat exchanger" : "Tank"} ${t.main} years. Parts ${t.parts} ${t.parts === 1 ? "year" : "years"}. Labor: ${esc(t.labor === "Not paid" ? "not paid" : t.labor.toLowerCase())}.</p></li>`).join("\n")}
</ul>
<p class="quiet">From ${esc(m.name)}'s own forms for homes in the United States, read on December 23, 2026. Your own certificate decides.</p>
<h2>Ask ${esc(m.name)} itself</h2>
<p>Only the maker can say whether one heater is covered: ${esc([m.check === m.name ? "" : m.check, m.phone].filter(Boolean).join(", "))}. Have the serial number and the model number at hand.</p>
<p><a href="${m.slug}.html">How to read the ${esc(m.name)} serial number</a></p>
<h2>Other makers' warranties</h2>
<p class="pills">${MAKER_WARRANTIES.filter((o) => o !== m).map((o) => `<a class="pill" href="${o.slug}-warranty.html">${esc(o.name)}</a>`).join(" ")}</p>
</main>
<footer><div class="in">Made by <a href="${SITE}">WaterDamageRepair.Now</a>, a guide to what home water damage costs. It is not connected with ${esc(m.name)}, and may earn money when a visitor to its site calls a plumber.</div></footer>
<script type="module" src="tool.js"></script>
</body>
</html>
`);
}

writeFileSync("embed.html", `${head("Water heater age by serial number", `<meta name="robots" content="noindex">\n<link rel="canonical" href="${PAGE}">\n`)}
<body>
<main>
<h1 class="small">How old is your water heater?</h1>
${checker}
<p class="quiet"><a href="${SITE}/plumbing#water-heater" target="_blank" rel="noopener">What a repair or a new heater costs</a>. Checker by <a href="${PAGE}" target="_blank" rel="noopener">WaterDamageRepair.Now</a>, free to use.</p>
</main>
<script type="module" src="tool.js"></script>
</body>
</html>
`);

writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", ...HEATER_BRANDS.map((b) => `${b.slug}.html`), ...MAKER_WARRANTIES.map((m) => `${m.slug}-warranty.html`)].map((p) => `<url><loc>${PAGE}${p}</loc><lastmod>${now.toISOString().slice(0, 10)}</lastmod></url>`).join("")}</urlset>\n`);

const mdLetters = (b) => {
  const c = LETTERS[b.slug];
  if (!c) return "";
  const m = monthLetters(c.months).map((x) => `${x.letter} ${x.month}`).join(", ");
  return (c.years ? `\nYear letters (the ${c.order[1]} letter): ${c.years.map((y) => `${y.letter} ${[...y.years].reverse().join("/")}`).join(", ")}.\n` : "") + `\nMonth letters${c.years ? ` (the ${c.order[0]} letter)` : ""}: ${m}.\n`;
};
writeFileSync("README.md", `# Water heater serial number decoder

How old a water heater is, from its serial number. The date codes of ${HEATER_BRANDS.length} US brands (${list(HEATER_BRANDS.map((b) => b.name))}) and the ${STORE_BRAND_COUNT} store brands that carry them.

**[Use the checker](${PAGE})**: pick the brand, type the serial number, see the month it was made. The number stays in your browser.

## Use the code

One file, no dependencies, for a browser or Node:

\`\`\`js
import { heaterBrand, readSerial, madeWords, ageWords } from "./decoder.js";

const today = { year: 2026, month: 12 };
const answer = readSerial(heaterBrand("bradford-white"), "MF12345678", today);
if (answer.kind === "made") {
  answer.dates.map(madeWords);               // ["June 2015"]
  answer.dates.map((d) => ageWords(d, today)); // ["11 years old"]
}
\`\`\`

\`readSerial\` never guesses. Where a code can mean two dates it returns both, or the year alone; where a number holds no date it says \`unread\`. Run the tests with \`node --test\`: every serial number the published charts print is one.

## When the warranty ends

\`warranty.js\` counts the end of the maker's warranty from the same date, for ${list(MAKER_WARRANTIES.map((m) => m.name))}, each from its own form for US homes:

\`\`\`js
import { warrantyOf, warrantyEnds, endWords } from "./warranty.js";

warrantyEnds(warrantyOf("rheem"), { year: 2018, month: 6 }, today, false).map(endWords);
// 6, 10 and 12-year tanks: ["Ended September 2024", "Runs to September 2028", "Runs to September 2030"]
\`\`\`

## Put the checker on your site

\`\`\`html
${EMBED}
\`\`\`

## The date codes

${HEATER_BRANDS.map((b) => `### [${b.name}](${PAGE}${b.slug}.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
${b.formats.map((f) => `| \`${f.example}\` | ${made(b, f.example)} | ${f.when} | ${f.how} |`).join("\n")}
${mdLetters(b)}${storesOf(b.slug).length ? `\nAlso on ${list(storesOf(b.slug))}.\n` : ""}`).join("\n")}
## Where the codes come from

InterNACHI's dating chart, Energy Trust of Oregon's serial decoder for contractors, the Building Intelligence Center's page for each brand, and the makers' own pages for A. O. Smith and GE Appliances, read on 23 December 2026. A code is here only where a chart shows a serial number of it. Found one that reads wrong? Open an issue with the serial number and the date on the label.

## Who made it

[WaterDamageRepair.Now](${SITE}), a guide to what home water damage costs. It is not connected with any of these makers. MIT licence.
`);
console.log("written");
