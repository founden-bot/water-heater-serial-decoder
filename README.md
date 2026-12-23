# Water heater serial number decoder

How old a water heater is, from its serial number. The date codes of 15 US brands (Rheem, A. O. Smith, Bradford White, State, Whirlpool, American, GE, Reliance, Kenmore, Rinnai, Navien, Ruud, Richmond, Noritz and Takagi) and the 68 store brands that carry them.

**[Use the checker](https://founden-bot.github.io/water-heater-serial-decoder/)**: pick the brand, type the serial number, see the month it was made. The number stays in your browser.

## Use the code

One file, no dependencies, for a browser or Node:

```js
import { heaterBrand, readSerial, madeWords, ageWords } from "./decoder.js";

const today = { year: 2026, month: 12 };
const answer = readSerial(heaterBrand("bradford-white"), "MF12345678", today);
if (answer.kind === "made") {
  answer.dates.map(madeWords);               // ["June 2015"]
  answer.dates.map((d) => ageWords(d, today)); // ["11 years old"]
}
```

`readSerial` never guesses. Where a code can mean two dates it returns both, or the year alone; where a number holds no date it says `unread`. Run the tests with `node --test`: every serial number the published charts print is one.

## When the warranty ends

`warranty.js` counts the end of the maker's warranty from the same date, for Rheem, Bradford White, A. O. Smith, State, Rinnai and Navien, each from its own form for US homes:

```js
import { warrantyOf, warrantyEnds, endWords } from "./warranty.js";

warrantyEnds(warrantyOf("rheem"), { year: 2018, month: 6 }, today, false).map(endWords);
// 6, 10 and 12-year tanks: ["Ended September 2024", "Runs to September 2028", "Runs to September 2030"]
```

## Put the checker on your site

```html
<iframe src="https://founden-bot.github.io/water-heater-serial-decoder/embed.html" title="Water heater age by serial number" width="100%" height="640" style="border:0" loading="lazy" allow="clipboard-write"></iframe>
```

## The date codes

### [Rheem](https://founden-bot.github.io/water-heater-serial-decoder/rheem.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `05.05-000021` | May 2005 | Tankless heaters | Year, a point, then the month. |
| `RHLN0106534307` | January 2006 | Most tanks | Skip the letters. The first two digits are the month, the next two the year. |
| `RHUNM181401735` | May 2014 | Tanks with a factory letter, such as M or A | After the letters come the week and the year. Some factories put the month there, so with 01 to 12 only the year is sure. |

Also on Cimarron, Citation, Hotpoint, Intertherm, Mainstream, Marathon, Miller, Montgomery Ward, Professional, Vanguard, Vista Therm and Western Auto.

### [A. O. Smith](https://founden-bot.github.io/water-heater-serial-decoder/a-o-smith.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `A20-H-78-015482` | August 1978 | 1970s | The letter between the dashes is the month, the two digits after it the year. |
| `AF04A093001` | June 2004 | Until about 2008 | The second letter is the month, the two digits after it the year. |
| `2C062938405` | March 2006 | Until about 2008 | Skip the digit in front. The letter is the month, the two digits after it the year. |
| `E07A135491` | May 2007 | Until 2008 to 2010 | The letter is the month, the two digits after it the year. |
| `1836111786352` | September 2018 | Since about 2008 | The first two digits are the year, the next two the week. Skip a letter in front. |

Month letters: A January, B February, C March, D April, E May, F June, G July, H August, J September, K October, L November, M December.

Also on Glascote, National and Perma-Glas.

### [Bradford White](https://founden-bot.github.io/water-heater-serial-decoder/bradford-white.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `DG6322957` | July 2007 or July 1987 | Until December 2007 (seven digits) | The first letter is the year, the second the month. |
| `MF12345678` | June 2015 | Since December 2007 (eight digits) | The same two letters, one round of 20 years later. |
| `BL.CA-051306` | November 2010 | Some tankless units, built by Rinnai | The first letter is the year, the second the month. |

Year letters (the first letter): A 2024/2004/1984, B 2025/2005/1985, C 2026/2006/1986, D 2007/1987, E 2008/1988, F 2009/1989, G 2010/1990, H 2011/1991, J 2012/1992, K 2013/1993, L 2014/1994, M 2015/1995, N 2016/1996, P 2017/1997, S 2018/1998, T 2019/1999, W 2020/2000, X 2021/2001, Y 2022/2002, Z 2023/2003.

Month letters (the second letter): A January, B February, C March, D April, E May, F June, G July, H August, J September, K October, L November, M December.

Also on Jetglas.

### [State](https://founden-bot.github.io/water-heater-serial-decoder/state.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `AF04A093001` | June 2004 | Until July 2004 | The first letter is the factory, the second the month. Then comes the year. |
| `H765662231` | August 1976 | Older tanks, and July 2004 to about 2008 | The letter is the month, the two digits after it the year. |
| `1735107397129` | August 2017 | Since about 2008 | The first two digits are the year, the next two the week. Skip a letter in front. |

Month letters: A January, B February, C March, D April, E May, F June, G July, H August, J September, K October, L November, M December.

Also on Ambassador, Barnett, Crosley, Energy Stretcher, Hardware House, Mission, Patriot, Penfield, President, Regency, Thermo-King and Top-Line.

### [Whirlpool](https://founden-bot.github.io/water-heater-serial-decoder/whirlpool.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `0128104380` | July 2001 | All years | The first two digits are the year, the next two the week. |

### [American](https://founden-bot.github.io/water-heater-serial-decoder/american.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `0503535368` | 2005 | 2002 to 2006 | The first two digits are the year. The next two can be the month or the week, so with 01 to 12 only the year is sure. |
| `1924115263020` | June 2019 | All other years | The first two digits are the year, the next two the week. |

Also on American Hardware, Apex, Aqua Temp, Aquamatic, Best, Champion, Craftmaster, De-Limer, Deluxe, Eagle, Envirotemp, Four Most, Hotmaster, Hotstream, King-Kleen, King-Line, Mor-Flo, Neptune, Penguin, Premier Plus, Prestige, ProLine, Quaker, Quick-Flo, Raywall, Revere, Riviera, Sands, Sentinel, Shamrock, Special Deluxe, Super Eagle, Super-Flo, Supreme, Sure-Fire, Thoro-Clean, Tru-Test, U.S. Craftmaster, U.S. Supply and XCL Energy Saver.

### [GE](https://founden-bot.github.io/water-heater-serial-decoder/ge.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `GA123456` | April 2025 or April 2013 | Heaters GE Appliances builds itself | The first letter is the month. The second is the year, and comes round every 12 years. |
| `GE09022246884` | September 2002 | GE tanks built by Rheem | Skip the letters. The first two digits are the month, the next two the year. |
| `BL.CA-051306` | November 2010 | Some tankless units, from 2006 | The first letter is the year, the second the month. |
| `A141511869` | April 2015 | Rheem-built, with a factory letter | After the letter come the week and the year. With 01 to 12 only the year is sure. |

Year letters (the second letter): A 2025/2013/2001, D 2026/2014/2002, F 2015/2003, G 2016/2004, H 2017/2005, L 2018/2006, M 2019/2007, R 2020/2008, S 2021/2009, T 2022/2010, V 2023/2011, Z 2024/2012.

Month letters (the first letter): A January, D February, F March, G April, H May, L June, M July, R August, S September, T October, V November, Z December.

### [Reliance](https://founden-bot.github.io/water-heater-serial-decoder/reliance.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `AJ03123456` | September 2003 | Early 2000s | The second letter is the month, the two digits after it the year. |
| `L92441351` | November 1992 | Until about 2008 | The letter is the month, the two digits after it the year. |
| `1211A018632` | March 2012 | Since about 2008 | The first two digits are the year, the next two the week. |

Month letters: A January, B February, C March, D April, E May, F June, G July, H August, J September, K October, L November, M December.

### [Kenmore](https://founden-bot.github.io/water-heater-serial-decoder/kenmore.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `J06A059461` | September 2006 | Built by A. O. Smith, until about 2008 | The letter is the month, the two digits after it the year. |
| `800423049` | January 1980 | Most others | The first two digits are the year, the next two the week. Skip a letter in front. |

### [Rinnai](https://founden-bot.github.io/water-heater-serial-decoder/rinnai.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `BL.CA-051306` | November 2010 | Since 2009 | The first letter is the year, the second the month. |
| `04.03-102521` | March 2004 | 1999 to 2008 | The first two digits are the year, the next two the month, with or without a point. |

Year letters (the first letter): A 2009, B 2010, C 2011, D 2012, E 2013, F 2014, G 2015, H 2016, J 2017, K 2018, L 2019, M 2020, N 2021, O 2022, P 2022, R 2023, S 2024, T 2025, W 2026.

Month letters (the second letter): A January, B February, C March, D April, E May, F June, G July, H August, J September, K October, L November, M December.

### [Navien](https://founden-bot.github.io/water-heater-serial-decoder/navien.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `7414C14X1771143` | October 2014 | Most units | Skip the four digits and the letter. Then come two digits of the year, one of the month and two of the day. X, Y and Z are October to December. |
| `9262-20081208-1027` | December 2008 | First units, about 2008 | The year stands in full after the first dash, then the month and day. |

### [Ruud](https://founden-bot.github.io/water-heater-serial-decoder/ruud.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `05.05-000021` | May 2005 | Tankless heaters | Year, a point, then the month. |
| `RU0804B10488` | August 2004 | Most tanks | Skip the letters. The first two digits are the month, the next two the year. |
| `A141511869` | April 2015 | Tanks with a factory letter, such as M or A | After the letters come the week and the year. Some factories put the month there, so with 01 to 12 only the year is sure. |

### [Richmond](https://founden-bot.github.io/water-heater-serial-decoder/richmond.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `05.05-000021` | May 2005 | Tankless heaters | Year, a point, then the month. |
| `RHNG0804P000036` | August 2004 | Most tanks | Skip the letters. The first two digits are the month, the next two the year. |
| `A141511869` | April 2015 | Tanks with a factory letter, such as M or A | After the letters come the week and the year. Some factories put the month there, so with 01 to 12 only the year is sure. |

### [Noritz](https://founden-bot.github.io/water-heater-serial-decoder/noritz.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `2005.06-004472` | June 2005 | Tankless heaters | The year in full, a point, then the month. |

### [Takagi](https://founden-bot.github.io/water-heater-serial-decoder/takagi.html)

| Example | Made in | Used | How to read it |
|---|---|---|---|
| `1514E000453` | April 2015 | Since 2009 | The first two digits are the year, the next two the week. Older Takagi numbers only count units and hold no date. |

## Where the codes come from

InterNACHI's dating chart, Energy Trust of Oregon's serial decoder for contractors, the Building Intelligence Center's page for each brand, and the makers' own pages for A. O. Smith and GE Appliances, read on 23 December 2026. A code is here only where a chart shows a serial number of it. Found one that reads wrong? Open an issue with the serial number and the date on the label.

## Who made it

[WaterDamageRepair.Now](https://waterdamagerepair.now), a guide to what home water damage costs. It is not connected with any of these makers. MIT licence.
