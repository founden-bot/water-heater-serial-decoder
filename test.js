// Every serial number the published charts print, with the date they give it. Run: node --test
import test from "node:test";
import assert from "node:assert/strict";
import { heaterBrand, madeWords, readSerial, ageWords, reportLine } from "./decoder.js";

const TODAY = { year: 2026, month: 12 };
const read = (brand, serial, today = TODAY) => {
  const answer = readSerial(heaterBrand(brand), serial, today);
  return answer.kind === "made" ? answer.dates.map(madeWords).join(" or ") : answer.why;
};

const CHARTED = [
  ["rheem", "0794123456", "July 1994"], ["rheem", "0794F12345", "July 1994"], ["rheem", "0189123", "January 1989"],
  ["rheem", "R 0884 B10488", "August 1984"], ["rheem", "RHLN 0106 534307", "January 2006"], ["rheem", "RHNG 0804 P000036", "August 2004"],
  ["rheem", "RHUN M 1814 01735", "May 2014"], ["rheem", "05.05-000021", "May 2005"],
  ["a-o-smith", "1210A002243", "March 2012"], ["a-o-smith", "S1318F000046", "May 2013"], ["a-o-smith", "1836111786352", "September 2018"],
  ["a-o-smith", "AF04A093001", "June 2004"], ["a-o-smith", "2C062938405", "March 2006"], ["a-o-smith", "203707002601001", "September 2020"], ["a-o-smith", "GG03-1495366-S29", "July 2003"], ["a-o-smith", "E07A135491", "May 2007"],
  ["a-o-smith", "A20-H-78-015482", "August 1978"], ["a-o-smith", "0805A123456", "February 2008"],
  ["state", "H765662231", "August 1976"], ["state", "M07A009387", "December 2007"], ["state", "1735107397129", "August 2017"], ["state", "C05123456", "March 2005"],
  ["bradford-white", "DG6322957", "July 2007 or July 1987"], ["bradford-white", "JM1234567", "December 1992"], ["bradford-white", "BL.CA-051306", "November 2010"],
  ["whirlpool", "1104T403904", "January 2011"], ["whirlpool", "0128104380", "July 2001"],
  ["american", "9746123456", "November 1997"], ["american", "8906123456", "February 1989"], ["american", "1924115263020", "June 2019"], ["american", "0503535368", "2005"],
  ["ge", "1108903259", "November 2008"], ["ge", "GE09022246884", "September 2002"], ["ge", "GENG0601D13586", "June 2001"], ["ge", "RN0197147899", "January 1997"],
  ["ge", "GA123456", "April 2025 or April 2013"],
  ["reliance", "L92441351", "November 1992"], ["reliance", "C91A136750", "March 1991"], ["reliance", "AJ03123456", "September 2003"], ["reliance", "1211A018632", "March 2012"],
  ["kenmore", "A03307353", "January 2003"], ["kenmore", "J06A059461", "September 2006"], ["kenmore", "800423049", "January 1980"], ["kenmore", "1210A002243", "March 2012"], ["kenmore", "S1318F000046", "May 2013"],
  ["rinnai", "BL.CA-051306", "November 2010"], ["rinnai", "04.03-102521", "March 2004"], ["rinnai", "05083453", "August 2005"],
  ["navien", "9545J1152752044", "May 2011"], ["navien", "7414C14X1771143", "October 2014"], ["navien", "9262-20081208-1027", "December 2008"], ["navien", "9010-2008-114-1014", "2008"],
  ["noritz", "2005.06-004472", "June 2005"], ["takagi", "1514E000453", "April 2015"], ["richmond", "RHNG 0804 P000036", "August 2004"],
];

for (const [brand, serial, made] of CHARTED) test(`${brand} ${serial}`, () => assert.equal(read(brand, serial), made));

test("gives the year alone where the first pair can be a week or a month", () => assert.equal(read("rheem", "D1114A441408265A"), "2014"));
test("says both years where Bradford White's letters allow two", () => assert.equal(read("bradford-white", "MF12"), "June 2015 or June 1995"));
test("never gives a date that has not come yet", () => assert.equal(read("a-o-smith", "2652A123456", { year: 2026, month: 3 }), "unknown"));
test("reads a number however it is typed", () => assert.equal(read("state", "  c05 123-456 "), "March 2005"));
test("refuses what holds no date", () => assert.equal(read("rheem", "HELLO WORLD"), "unknown"));
test("says its age", () => assert.equal(ageWords({ year: 2018, week: 36 }, TODAY), "8 years old"));

const { endWords, makerWarranty, warrantyEnds, warrantyOf, warrantyVerdict } = await import("./warranty.js");
const ends = (brand, serial) => { const r = readSerial(heaterBrand(brand), serial, TODAY); return warrantyEnds(warrantyOf(brand), r.dates[0], TODAY, r.tankless); };
test("Rheem and Ruud: the month made plus 90 days", () => {
  assert.deepEqual(ends("rheem", "RHUNM181401735").map(endWords), ["Ended August 2020", "Ended August 2024", "Ended August 2026"]);
  assert.equal(warrantyVerdict(ends("ruud", "RU0820B10488")), "Depends on which warranty it was sold with");
});
test("A. O. Smith and State add nothing", () => assert.deepEqual(ends("a-o-smith", "1836111786352").map(endWords), ["Ended September 2024", "Runs to September 2028"]));
test("still runs in the month it ends", () => {
  assert.equal(warrantyEnds(makerWarranty("state"), { year: 2020, month: 12 }, TODAY, false)[0].ended, false);
  assert.equal(warrantyEnds(makerWarranty("state"), { year: 2020, month: 11 }, TODAY, false)[0].ended, true);
});
test("one sentence for a report", () => assert.equal(reportLine("Rheem", " rhln0618534307 ", [{ year: 2018, month: 6 }], TODAY, false), "Rheem water heater, serial number RHLN0618534307: made in June 2018, 8 years old. Tank water heaters usually last 6 to 12 years (InterNACHI)."));
test("no years for a maker whose form was not read", () => assert.equal(warrantyOf("kenmore"), undefined));
