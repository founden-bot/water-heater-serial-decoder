/**
 * When a water heater's warranty ends, counted from its serial number as its maker counts without proof of a later day. Six makers, each
 * from its own warranty form for homes in the United States, read on 23 December 2026. What a form does not say stays unsaid.
 *
 *   import { warrantyOf, warrantyEnds, endWords } from "./warranty.js";
 *   warrantyEnds(warrantyOf("rheem"), { year: 2018, month: 6 }, { year: 2026, month: 12 }, false).map(endWords);
 *   // 6, 10 and 12-year tanks: ["Ended September 2024", "Runs to September 2028", "Runs to September 2030"]
 *
 * Made by WaterDamageRepair.Now (https://waterdamagerepair.now). MIT licence.
 */
import { madeMonth, madeWords } from "./decoder.js";

/** The day the makers' documents were read. */
export const WARRANTIES_READ_ON = "2026-12-23";
export const MAKER_WARRANTIES = [
    {
        slug: "rheem", name: "Rheem", brands: ["rheem", "ruud"], owner: "first", from: "the day it was bought or installed", graceMonths: 3, grace: "plus 90 days",
        lengths: { tank: [6, 10, 12], tankless: [12] },
        terms: [
            { heater: "Gas or electric tank, 6-year", main: 6, parts: 6, labor: "Not paid" },
            { heater: "Tank, 12-year (2013 form)", main: 12, parts: 12, labor: "First 3 years" },
            { heater: "Hybrid (heat pump)", main: 10, parts: 10, labor: "First year" },
            { heater: "Gas tankless", main: 12, parts: 5, labor: "First year" },
            { heater: "Electric tankless", main: 5, parts: 1, labor: "Not paid" },
        ],
        check: "“Warranty Verification” on rheem.com", phone: "(800) 621-5622",
    },
    {
        slug: "bradford-white", name: "Bradford White", brands: ["bradford-white"], owner: "any", from: "the day it was installed", graceMonths: 3, grace: "plus 3 months",
        lengths: { tank: [6, 10] },
        terms: [
            { heater: "Heat pump, model ending in S6", main: 6, parts: 6, labor: "First year" },
            { heater: "Heat pump, model ending in S10", main: 10, parts: 10, labor: "First year" },
        ],
        check: "“Warranty Check” on bradfordwhite.com",
    },
    {
        slug: "a-o-smith", name: "A. O. Smith", brands: ["a-o-smith"], owner: "first", from: "the day it was bought", graceMonths: 0, grace: "",
        lengths: { tank: [6, 10], tankless: [15] },
        terms: [
            { heater: "Gas tank, ProMax 6-year", main: 6, parts: 6, labor: "Not paid" },
            { heater: "Gas tank, ProMax 10-year", main: 10, parts: 6, labor: "Not paid" },
            { heater: "Gas tank, Conservationist", main: 10, parts: 10, labor: "Not paid" },
            { heater: "Gas tankless", main: 15, parts: 5, labor: "First year" },
        ],
        check: "“Warranty Verification” on hotwater.com", phone: "(800) 527-1953",
    },
    {
        slug: "state", name: "State", brands: ["state"], owner: "first", from: "the day it was bought", graceMonths: 0, grace: "",
        lengths: { tank: [6, 10] },
        terms: [
            { heater: "Electric tank, Select 6-year (ES6)", main: 6, parts: 6, labor: "Not paid" },
            { heater: "Electric tank, Select 10-year (ESX)", main: 10, parts: 6, labor: "Not paid" },
            { heater: "Electric tank, Premier (EPX)", main: 10, parts: 10, labor: "Not paid" },
        ],
        check: "“Warranty Verification” on statewaterheaters.com", phone: "(800) 365-0024",
    },
    {
        slug: "rinnai", name: "Rinnai", brands: ["rinnai"], owner: "any", from: "the day it was bought", graceMonths: null, grace: "",
        lengths: { tankless: [15] },
        terms: [
            { heater: "SENSEI, registered in 90 days", main: 15, parts: 5, labor: "5 years" },
            { heater: "SENSEI, not registered", main: 15, parts: 5, labor: "First year" },
        ],
        check: "Rinnai", phone: "(800) 621-9419",
    },
    {
        slug: "navien", name: "Navien", brands: ["navien"], owner: null, from: "the day it was installed", graceMonths: null, grace: "",
        lengths: { tankless: [15] },
        terms: [
            { heater: "NPE, usual setup in a home", main: 15, parts: 5, labor: "First year" },
            { heater: "NPE, pump that never stops", main: 5, parts: 3, labor: "First year" },
            { heater: "NPE, also heats the home", main: 8, parts: 5, labor: "First year" },
        ],
        check: "Navien", phone: "(800) 519-8794",
    },
];
export const makerWarranty = (slug) => MAKER_WARRANTIES.find((m) => m.slug === slug);
/** The warranty of a brand in the checker, where its maker's document was read. */
export const warrantyOf = (brand) => MAKER_WARRANTIES.find((m) => m.brands.includes(brand));
/** When each length its maker sold ends, counted from the date the serial number gives as the maker does without proof of a later day. */
export function warrantyEnds(maker, made, today, tankless) {
    const lengths = (tankless ? maker.lengths.tankless : maker.lengths.tank) ?? [];
    const month = madeMonth(made);
    return lengths.map((years) => {
        if (!month) {
            const end = { year: made.year + years + (maker.graceMonths ? 1 : 0) };
            return { years, end, ended: end.year < today.year };
        }
        const months = (made.year + years) * 12 + (month - 1) + (maker.graceMonths ?? 0);
        const end = { year: Math.floor(months / 12), month: (months % 12) + 1 };
        return { years, end, ended: months < today.year * 12 + ((today.month ?? 1) - 1) };
    });
}
/** "Ended March 2024", "Runs to March 2030": one length's row. */
export const endWords = ({ end, ended }) => `${ended ? "Ended" : "Runs to"} ${madeWords(end)}`;
/** Who a maker's warranty covers, in a table cell and as a sentence. */
export const OWNER_WORDS = {
    first: { cell: "First owner only", line: "It covers the first owner only, so buying the home does not bring it along." },
    any: { cell: "Later owners too", line: "It stays with the heater: later owners are covered as long as it was never moved." },
    unsaid: { cell: "Form does not say", line: "The form does not say whether a later owner is covered. Ask before you count on it." },
};
export const ownerWords = (maker) => OWNER_WORDS[maker.owner ?? "unsaid"];
/** What the ends add up to: over, still running, or down to which warranty this heater was sold with. */
export function warrantyVerdict(ends) {
    if (ends.every((e) => e.ended))
        return "Out of warranty by its date code";
    if (ends.every((e) => !e.ended))
        return "Probably still under warranty";
    return "Depends on which warranty it was sold with";
}
/** How the ends above were counted and what would move them, for one maker. */
export function countedWords(maker) {
    if (maker.graceMonths === null)
        return `Counted from the month it was made. ${maker.name} counts from ${maker.from} and asks for proof of it, so yours can run longer.`;
    return `Counted from the month it was made${maker.grace ? ` ${maker.grace}` : ""}, as ${maker.name} does without proof of a later day. With proof, it runs from ${maker.from}.`;
}
