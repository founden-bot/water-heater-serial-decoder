/**
 * How old a water heater is, from its serial number: the date codes of 15 US brands and the 68 store brands that carry them.
 * No dependencies; runs in a browser or in Node.
 *
 *   import { HEATER_BRANDS, heaterBrand, readSerial, madeWords, ageWords } from "./decoder.js";
 *   const today = { year: 2026, month: 12 };
 *   const answer = readSerial(heaterBrand("rheem"), "RHLN 0106 534307", today);
 *   if (answer.kind === "made") answer.dates.map(madeWords);   // ["January 2006"]
 *
 * A code goes in only where a published chart shows a serial number of it, and every such number is a test (test.js). A code that can
 * mean two things is never settled by a guess: a Rheem factory letter makes "11 14" the 11th week or November, so only the year is
 * given; Bradford White's letters come round every 20 years, so both years are given unless the count of digits decides.
 *
 * Made by WaterDamageRepair.Now (https://waterdamagerepair.now). MIT licence.
 */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (index) => MONTHS[index] ?? "";
// ---- The parts every code is made of ----
const MONTH_LETTERS = "ABCDEFGHJKLM";
const BRADFORD_YEARS = "ABCDEFGHJKLMNPSTWXYZ";
const GE_LETTERS = "ADFGHLMRSTVZ";
/** Rinnai's year letters from 2009; O was used for one model in 2022, beside P. */
const RINNAI_YEARS = {
    A: 2009, B: 2010, C: 2011, D: 2012, E: 2013, F: 2014, G: 2015, H: 2016, J: 2017, K: 2018, L: 2019, M: 2020, N: 2021, O: 2022, P: 2022,
    R: 2023, S: 2024, T: 2025, W: 2026, X: 2027, Y: 2028, Z: 2029,
};
const monthOf = (letter) => MONTH_LETTERS.indexOf(letter) + 1;
/** Two digits as a year: this century up to this year, else the last one. */
const yearOf = (digits, today) => (Number(digits) <= today.year % 100 ? 2000 : 1900) + Number(digits);
const isMonth = (n) => n >= 1 && n <= 12;
const isWeek = (n) => n >= 1 && n <= 53;
/** The month a week falls in, by the week's middle day. */
export function weekMonth(year, week) {
    return new Date(Date.UTC(year, 0, Math.min(365, (week - 1) * 7 + 4))).getUTCMonth() + 1;
}
/** The month a date falls in, or null where the code gives the year alone. */
export const madeMonth = (date) => date.month ?? (date.week ? weekMonth(date.year, date.week) : null);
const notLater = (date, today) => date.year < today.year || (date.year === today.year && (madeMonth(date) ?? 1) <= (today.month ?? 12));
// ---- The readers ----
/** The letters before a Rheem serial's digits: R, RN, RNG, RHNG, RHLN, RU, GE, GENG and the like. Any other last letter is a factory. */
const factoryLetter = (letters) => letters !== "" && !"RNGHUE".includes(letters.at(-1));
/** Month then year: 0794 is July 1994. */
const monthYear = ({ flat }, today) => {
    const [, letters = "", first = "", yy = ""] = /^([A-Z]{0,5})(\d{2})(\d{2})/.exec(flat) ?? [];
    if (!yy || factoryLetter(letters) || !isMonth(Number(first)))
        return [];
    return [{ year: yearOf(yy, today), month: Number(first) }];
};
/** A factory letter, then the week and the year; 1 to 12 can also be the month, so then only the year is sure. */
const weekYear = ({ flat }, today) => {
    const [, letters = "", first = "", yy = ""] = /^([A-Z]{0,5})(\d{2})(\d{2})/.exec(flat) ?? [];
    const n = Number(first);
    if (!yy || !isWeek(n))
        return [];
    const year = yearOf(yy, today);
    if (n > 12)
        return [{ year, week: n }];
    return factoryLetter(letters) ? [{ year }] : [];
};
/** Year, a point, month: 05.05-000021. */
const yearPointMonth = ({ text }, today) => {
    const [, yy = "", mm = ""] = /^(\d{2})\.(\d{2})(?!\d)/.exec(text) ?? [];
    return yy && isMonth(Number(mm)) ? [{ year: yearOf(yy, today), month: Number(mm) }] : [];
};
/** Year then week, with or without a letter before it: 1836 is week 36 of 2018. */
const yearWeek = (from = 0) => ({ flat }, today) => {
    const [, yy = "", ww = ""] = /^[A-Z]?(\d{2})(\d{2})/.exec(flat) ?? [];
    if (!yy || !isWeek(Number(ww)))
        return [];
    const year = yearOf(yy, today);
    return year >= from ? [{ year, week: Number(ww) }] : [];
};
/** American's years under GSW, when the second pair could be the month: 1 to 12 then gives the year alone. */
const yearMonthOrWeek = ({ flat }, today) => {
    const [, yy = "", nn = ""] = /^(\d{2})(\d{2})/.exec(flat) ?? [];
    const year = yy ? yearOf(yy, today) : 0;
    return year >= 2002 && year <= 2006 && isMonth(Number(nn)) ? [{ year }] : [];
};
/** The last year a month letter was used by A. O. Smith's brands ("somewhere between 2008-2010", Building Intelligence Center). */
const LETTERS_ENDED = 2010;
/** One month letter, then the year: C05 is March 2005. */
const letterYear = ({ flat }, today) => {
    const [, letter = "", yy = "", next = ""] = /^([A-HJ-M])(\d{2})(.{0,2})/.exec(flat) ?? [];
    if (!yy)
        return [];
    const year = yearOf(yy, today);
    if (year > LETTERS_ENDED)
        return [];
    // In 2009 and 2010 the same shape can also be the newer code with a letter before it (year, week): the year is the same in both.
    if (year > 2008 && /^\d\d$/.test(next) && isWeek(Number(next)))
        return [{ year }];
    return [{ year, month: monthOf(letter) }];
};
/** A factory letter, a month letter, then the year: AF04 is June 2004. */
const twoLettersYear = ({ flat }, today) => {
    const [, letter = "", yy = ""] = /^[A-Z]([A-HJ-M])(\d{2})/.exec(flat) ?? [];
    const year = yy ? yearOf(yy, today) : 0;
    return yy && year <= LETTERS_ENDED ? [{ year, month: monthOf(letter) }] : [];
};
/** A digit in front of the same pair: 2C06 is March 2006 (Palo Alto Utilities' and Working RE's charts). */
const digitLetterYear = ({ flat }, today) => (/^\d[A-HJ-M]\d{2}/.test(flat) ? twoLettersYear({ flat: `A${flat.slice(1)}`, text: "" }, today) : []);
/** The 1970s plates: A20-H-78-015482 is August 1978. */
const seventies = ({ text }) => {
    const [, letter = "", yy = ""] = /^[A-Z]\d{1,2}[- ]+([A-HJ-M])[- ]+(\d{2})(?!\d)/.exec(text) ?? [];
    return yy ? [{ year: 1900 + Number(yy), month: monthOf(letter) }] : [];
};
/** Bradford White: a year letter that comes round every 20 years and a month letter; seven digits after them until December 2007, eight since. */
const bradfordWhite = ({ flat }, today) => {
    const [, y = "", m = "", digits = ""] = /^([A-HJ-NPSTW-Z])([A-HJ-M])(\d*)$/.exec(flat) ?? [];
    if (!y)
        return [];
    const month = monthOf(m);
    const all = [1984, 2004, 2024].map((start) => ({ year: start + BRADFORD_YEARS.indexOf(y), month })).filter((d) => notLater(d, today));
    const old = (d) => d.year * 12 + d.month <= 2007 * 12 + 12;
    const recent = (d) => d.year * 12 + d.month >= 2007 * 12 + 12;
    const kept = digits.length === 7 ? all.filter(old) : digits.length === 8 ? all.filter(recent) : all;
    return (kept.length ? kept : all).reverse();
};
/** Rinnai since 2009: a year letter and a month letter. `point`: only where the point after them shows the code is Rinnai's. */
const rinnaiLetters = (point) => ({ text }) => {
    const [, y = "", m = ""] = (point ? /^([A-HJ-PR-TW-Z])([A-HJ-M])\.\s?[A-Z]{2}/ : /^([A-HJ-PR-TW-Z])([A-HJ-M])(?![A-Z]{3})/).exec(text) ?? [];
    const year = RINNAI_YEARS[y];
    return year ? [{ year, month: monthOf(m) }] : [];
};
/** Rinnai until 2008: year then month, with or without a point. */
const rinnaiDigits = ({ text }, today) => {
    const [, yy = "", mm = ""] = /^(\d{2})\.?\s?(\d{2})/.exec(text) ?? [];
    const year = yy ? yearOf(yy, today) : 0;
    return year >= 1999 && year <= 2008 && isMonth(Number(mm)) ? [{ year, month: Number(mm) }] : [];
};
/** Navien: four digits and a letter for the model, then two of the year, one of the month (X, Y, Z from October) and two of the day. */
const navien = ({ flat }, today) => {
    const [, yy = "", m = "", dd = ""] = /^\d{4}[A-Z](\d{2})([1-9XYZ])(\d{2})/.exec(flat) ?? [];
    if (!yy || Number(dd) < 1 || Number(dd) > 31)
        return [];
    return [{ year: yearOf(yy, today), month: "XYZ".includes(m) ? 10 + "XYZ".indexOf(m) : Number(m) }];
};
/** The first Naviens sold here: 9262-20081208-1027. Where the month and day run together in three digits, the year alone. */
const navienFirst = ({ text }) => {
    const [, year = "", rest = ""] = /^\d{4}[- ](20\d{2})[- ]?(\d{3,4})(?!\d)/.exec(text) ?? [];
    if (!year)
        return [];
    const month = rest.length === 4 ? Number(rest.slice(0, 2)) : 0;
    return [isMonth(month) ? { year: Number(year), month } : { year: Number(year) }];
};
/** Noritz: 2005.06-004472. */
const noritz = ({ text }) => {
    const [, year = "", mm = ""] = /^((?:19|20)\d{2})\.(\d{2})(?!\d)/.exec(text) ?? [];
    return year && isMonth(Number(mm)) ? [{ year: Number(year), month: Number(mm) }] : [];
};
/** GE Appliances' own: a month letter, a year letter that comes round every 12 years, six digits. The two latest years it can be. */
const geAppliances = ({ flat }, today) => {
    const [, m = "", y = ""] = /^([ADFGHLMRSTVZ])([ADFGHLMRSTVZ])\d{6}[A-Z]?$/.exec(flat) ?? [];
    if (!m)
        return [];
    const month = GE_LETTERS.indexOf(m) + 1;
    return [2025, 2013, 2001].map((start) => ({ year: start + GE_LETTERS.indexOf(y), month })).filter((d) => notLater(d, today)).slice(0, 2);
};
const RINNAI_BUILT = {
    example: "BL.CA-051306", when: "Tankless units built by Rinnai", how: "The first letter is the year, the second the month.", tankless: true, read: rinnaiLetters(true),
};
const RHEEM_TANKLESS = { example: "05.05-000021", when: "Tankless heaters", how: "Year, a point, then the month.", tankless: true, read: yearPointMonth };
const rheemFormats = (monthExample, weekExample) => [
    RHEEM_TANKLESS,
    { example: monthExample, when: "Most tanks", how: "Skip the letters. The first two digits are the month, the next two the year.", read: monthYear },
    { example: weekExample, when: "Tanks with a factory letter, such as M or A", how: "After the letters come the week and the year. Some factories put the month there, so with 01 to 12 only the year is sure.", read: weekYear },
];
export const HEATER_BRANDS = [
    { slug: "rheem", name: "Rheem", typical: "RHLN0106534307", formats: rheemFormats("RHLN0106534307", "RHUNM181401735") },
    {
        slug: "a-o-smith", name: "A. O. Smith", typical: "1836111786352", formats: [
            { example: "A20-H-78-015482", when: "1970s", how: "The letter between the dashes is the month, the two digits after it the year.", read: seventies },
            { example: "AF04A093001", when: "Until about 2008", how: "The second letter is the month, the two digits after it the year.", read: twoLettersYear },
            { example: "2C062938405", when: "Until about 2008", how: "Skip the digit in front. The letter is the month, the two digits after it the year.", read: digitLetterYear },
            { example: "E07A135491", when: "Until 2008 to 2010", how: "The letter is the month, the two digits after it the year.", read: letterYear },
            { example: "1836111786352", when: "Since about 2008", how: "The first two digits are the year, the next two the week. Skip a letter in front.", read: yearWeek(2008) },
        ],
    },
    {
        slug: "bradford-white", name: "Bradford White", typical: "MF12345678", formats: [
            { example: "DG6322957", when: "Until December 2007 (seven digits)", how: "The first letter is the year, the second the month.", read: bradfordWhite },
            { example: "MF12345678", when: "Since December 2007 (eight digits)", how: "The same two letters, one round of 20 years later.", read: bradfordWhite },
            { ...RINNAI_BUILT, when: "Some tankless units, built by Rinnai" },
        ],
    },
    {
        slug: "state", name: "State", typical: "1735107397129", formats: [
            { example: "AF04A093001", when: "Until July 2004", how: "The first letter is the factory, the second the month. Then comes the year.", read: twoLettersYear },
            { example: "H765662231", when: "Older tanks, and July 2004 to about 2008", how: "The letter is the month, the two digits after it the year.", read: letterYear },
            { example: "1735107397129", when: "Since about 2008", how: "The first two digits are the year, the next two the week. Skip a letter in front.", read: yearWeek(2008) },
        ],
    },
    { slug: "whirlpool", name: "Whirlpool", typical: "0128104380", formats: [
            { example: "0128104380", when: "All years", how: "The first two digits are the year, the next two the week.", read: yearWeek() },
        ] },
    {
        slug: "american", name: "American", typical: "1924115263020", formats: [
            { example: "0503535368", when: "2002 to 2006", how: "The first two digits are the year. The next two can be the month or the week, so with 01 to 12 only the year is sure.", read: yearMonthOrWeek },
            { example: "1924115263020", when: "All other years", how: "The first two digits are the year, the next two the week.", read: yearWeek() },
        ],
    },
    {
        slug: "ge", name: "GE", typical: "GE09022246884", formats: [
            { example: "GA123456", when: "Heaters GE Appliances builds itself", how: "The first letter is the month. The second is the year, and comes round every 12 years.", read: geAppliances },
            { example: "GE09022246884", when: "GE tanks built by Rheem", how: "Skip the letters. The first two digits are the month, the next two the year.", read: monthYear },
            { ...RINNAI_BUILT, when: "Some tankless units, from 2006" },
            { example: "A141511869", when: "Rheem-built, with a factory letter", how: "After the letter come the week and the year. With 01 to 12 only the year is sure.", read: weekYear },
        ],
    },
    {
        slug: "reliance", name: "Reliance", typical: "1211A018632", formats: [
            { example: "AJ03123456", when: "Early 2000s", how: "The second letter is the month, the two digits after it the year.", read: twoLettersYear },
            { example: "L92441351", when: "Until about 2008", how: "The letter is the month, the two digits after it the year.", read: letterYear },
            { example: "1211A018632", when: "Since about 2008", how: "The first two digits are the year, the next two the week.", read: yearWeek(2008) },
        ],
    },
    {
        slug: "kenmore", name: "Kenmore", typical: "1210A002243", formats: [
            { example: "J06A059461", when: "Built by A. O. Smith, until about 2008", how: "The letter is the month, the two digits after it the year.", read: letterYear },
            { example: "800423049", when: "Most others", how: "The first two digits are the year, the next two the week. Skip a letter in front.", read: yearWeek() },
        ],
    },
    {
        slug: "rinnai", name: "Rinnai", typical: "BL.CA-051306", tankless: true, formats: [
            { example: "BL.CA-051306", when: "Since 2009", how: "The first letter is the year, the second the month.", tankless: true, read: rinnaiLetters(false) },
            { example: "04.03-102521", when: "1999 to 2008", how: "The first two digits are the year, the next two the month, with or without a point.", tankless: true, read: rinnaiDigits },
        ],
    },
    {
        slug: "navien", name: "Navien", typical: "7414C14X1771143", tankless: true, formats: [
            { example: "7414C14X1771143", when: "Most units", how: "Skip the four digits and the letter. Then come two digits of the year, one of the month and two of the day. X, Y and Z are October to December.", tankless: true, read: navien },
            { example: "9262-20081208-1027", when: "First units, about 2008", how: "The year stands in full after the first dash, then the month and day.", tankless: true, read: navienFirst },
        ],
    },
    { slug: "ruud", name: "Ruud", typical: "RU0804B10488", formats: rheemFormats("RU0804B10488", "A141511869") },
    { slug: "richmond", name: "Richmond", typical: "RHNG0804P000036", formats: rheemFormats("RHNG0804P000036", "A141511869") },
    { slug: "noritz", name: "Noritz", typical: "2005.06-004472", tankless: true, formats: [
            { example: "2005.06-004472", when: "Tankless heaters", how: "The year in full, a point, then the month.", tankless: true, read: noritz },
        ] },
    { slug: "takagi", name: "Takagi", typical: "1514E000453", tankless: true, formats: [
            { example: "1514E000453", when: "Since 2009", how: "The first two digits are the year, the next two the week. Older Takagi numbers only count units and hold no date.", tankless: true, read: yearWeek(2009) },
        ] },
];
export const heaterBrand = (slug) => HEATER_BRANDS.find((b) => b.slug === slug);
/**
 * Store and older brands, and the brand whose code they carry (InterNACHI's and Energy Trust's charts). A name the charts give to two
 * makers (Ace, Aqua Therm, Master Plumber, Nationaline, Servi-Star, True Value) is left out: its code depends on who built it.
 */
export const STORE_BRANDS = [
    { code: "american", names: [
            "American Hardware", "Apex", "Aqua Temp", "Aquamatic", "Best", "Champion", "Craftmaster", "De-Limer", "Deluxe", "Eagle", "Envirotemp", "Four Most", "Hotmaster",
            "Hotstream", "King-Kleen", "King-Line", "Mor-Flo", "Neptune", "Penguin", "Premier Plus", "Prestige", "ProLine", "Quaker", "Quick-Flo", "Raywall", "Revere", "Riviera",
            "Sands", "Sentinel", "Shamrock", "Special Deluxe", "Super Eagle", "Super-Flo", "Supreme", "Sure-Fire", "Thoro-Clean", "Tru-Test", "U.S. Craftmaster", "U.S. Supply", "XCL Energy Saver",
        ] },
    { code: "rheem", names: ["Cimarron", "Citation", "Hotpoint", "Intertherm", "Mainstream", "Marathon", "Miller", "Montgomery Ward", "Professional", "Vanguard", "Vista Therm", "Western Auto"] },
    { code: "state", names: ["Ambassador", "Barnett", "Crosley", "Energy Stretcher", "Hardware House", "Mission", "Patriot", "Penfield", "President", "Regency", "Thermo-King", "Top-Line"] },
    { code: "a-o-smith", names: ["Glascote", "National", "Perma-Glas"] },
    { code: "bradford-white", names: ["Jetglas"] },
];
export const STORE_BRAND_COUNT = STORE_BRANDS.reduce((n, b) => n + b.names.length, 0);
/** What a serial of this brand says. The first of the brand's formats that gives a date up to `today` answers. */
export function readSerial(brand, typed, today) {
    const text = typed.toUpperCase().replace(/[–\u2014]/g, "-").replace(/\s+/g, " ").trim().replace(/^(SERIAL|S\/N|SN)( ?(NO|NUMBER|#))?[.:# ]+/, "");
    const flat = text.replace(/[^A-Z0-9]/g, "");
    if (flat.length < 4)
        return { kind: "unread", why: "short" };
    for (const format of brand.formats) {
        const dates = format.read({ text, flat }, today).filter((d) => d.year >= 1950 && notLater(d, today));
        if (dates.length)
            return { kind: "made", format, dates, tankless: !!(brand.tankless ?? format.tankless) };
    }
    return { kind: "unread", why: "unknown" };
}
/** "June 2004", "September 2018" (a week is given as its month), "2014". */
export function madeWords(date) {
    const month = madeMonth(date);
    return month ? `${monthName(month - 1)} ${date.year}` : String(date.year);
}
/** Whole months since it was made; from the middle of the year where only the year is known. */
export function monthsOld(date, today) {
    return Math.max(0, (today.year - date.year) * 12 + (today.month ?? 6) - (madeMonth(date) ?? 6));
}
/** "8 years old", "about 12 years old", "under a year old". */
export function ageWords(date, today) {
    const months = monthsOld(date, today);
    const years = madeMonth(date) ? Math.floor(months / 12) : today.year - date.year;
    if (years < 1)
        return madeMonth(date) ? "under a year old" : "about a year old at most";
    return `${madeMonth(date) ? "" : "about "}${years} ${years === 1 ? "year" : "years"} old`;
}
/** One sentence a home inspector can paste into a report: the brand, the serial number, the date it gives, and how long heaters last. */
export function reportLine(name, serial, dates, today, tankless) {
    const age = dates.map((d) => ageWords(d, today)).join(" or ").replace(" years old or ", " or ");
    return `${name} water heater, serial number ${serial.trim().toUpperCase()}: made in ${dates.map(madeWords).join(" or ")}, ${age}. ${tankless ? "Gas tankless water heaters last up to 20 years (Amica)." : "Tank water heaters usually last 6 to 12 years (InterNACHI)."}`;
}
/**
 * Where an age stands in a heater's life. A tank: 6 to 12 years (InterNACHI), leaks much more likely from year 5 and three quarters
 * failed before 12 (Connecticut Insurance Department), a replacement worth considering past 10 (ENERGY STAR). A tankless one: 10
 * years (InterNACHI) to 20 for gas (Amica).
 */
export function ageBand(months, tankless) {
    const years = months / 12;
    if (tankless)
        return years < 7 ? "early" : years < 10 ? "watch" : years < 20 ? "plan" : "past";
    return years < 5 ? "early" : years < 10 ? "watch" : years < 12 ? "plan" : "past";
}
export const BAND_WORDS = {
    tank: {
        early: { title: "Early in a normal life", body: "A tank lasts 6 to 12 years. Have a plumber check the anode rod every 2 years: it is the part that rusts so the tank does not." },
        watch: { title: "Watch for leaks from now on", body: "Leaks get much more likely once a tank is 5 years old. Feel around its base for water and look for rust, and have the anode rod checked." },
        plan: { title: "Time to plan its replacement", body: "It is past 10 years. Pricing a new one now beats finding this one on a wet floor." },
        past: { title: "Older than most ever get", body: "Three out of four water heaters fail before they are 12. Price a replacement before this one leaks." },
    },
    tankless: {
        early: { title: "Early in a normal life", body: "A gas tankless heater can last up to 20 years with a yearly service. Electric ones last 7 to 10." },
        watch: { title: "Electric ones wear out about now", body: "Electric tankless heaters last 7 to 10 years. A gas one can last up to 20 with a yearly service." },
        plan: { title: "Past 10 years", body: "An electric tankless heater is past its normal life. A gas one can reach 20 years if it is serviced every year." },
        past: { title: "Past even a long life", body: "Gas tankless heaters last up to 20 years. Price a replacement before this one stops or leaks." },
    },
};
// ---- What the letter charts on the pages print ----
/** Bradford White's year letters with every year they stand for up to `today`. */
export const bradfordYears = (today) => [...BRADFORD_YEARS].map((letter, i) => ({ letter, years: [1984 + i, 2004 + i, 2024 + i].filter((y) => y <= today.year) }));
export const rinnaiYears = (today) => Object.entries(RINNAI_YEARS).filter(([, y]) => y <= today.year).map(([letter, y]) => ({ letter, years: [y] }));
export const geYears = (today) => [...GE_LETTERS].map((letter, i) => ({ letter, years: [2001 + i, 2013 + i, 2025 + i].filter((y) => y <= today.year) }));
export const monthLetters = (code) => [...(code === "ge" ? GE_LETTERS : MONTH_LETTERS)].map((letter, i) => ({ letter, month: monthName(i) }));
