# DEAD WAX

> one hundred copies. then the hammer.
> there will never be a copy 101.

**DEAD WAX** is a concept vinyl pressing plant in Kelham Island, Sheffield, in the old cutlery mills by the river Don. It presses a record exactly one hundred times. A person etches every copy number by hand in the dead wax, the smooth ring between the last song and the label. Then, on a Tuesday at 6pm, in front of whoever turns up, it breaks the **mother** with a hammer. The mother is the nickel plate every copy is born from, so once it's broken the record can never be pressed again.

The site is the plant. You can listen to what's on the press now, walk through every run it ever made, book your own run, learn how a record is made by doing it yourself, and come to the hammer.

concept, design & code by **ghostly.grl ♥**

---

## contents

- [the idea](#the-idea)
- [the records](#the-records)
- [the look](#the-look)
- [the pages](#the-pages): [home](#home) · [runs](#runs) · [press a run](#press-a-run) · [the plant](#the-plant) · [visit](#visit)
- [always on](#always-on)
- [one plant, five pages](#one-plant-five-pages)
- [easter eggs](#easter-eggs)
- [photos](#photos)
- [run it](#run-it)
- [structure](#structure)
- [stack](#stack)

---

## the idea

The **dead wax** (or run-out groove) is the blank band of vinyl at the end of a side. Pressing plants scratch catalogue numbers in it, and sometimes jokes. Collectors read it with a torch.

The rules of the world:

- **one hundred.** every run is 100 copies, not 99, not 101. the counters on the site never go past 100.
- **by hand.** every number is etched by a person. on the home you etch your own line, and that copy is yours on every page.
- **the hammer.** every Tuesday at 6pm the mother of the run breaks. the countdown on the visit page is real, in Sheffield time.
- **nothing is reissued.** the shelf only grows.

Not DROP D: there's no record crate and no listening room. The site is a factory, with its job sheets, its press, its line and its schedule.

---

## the records

The plant has pressed fourteen runs: gothic, symphonic, nu metal and pop-punk, the records of 2000–2011. Each one has a **real cover** and **real 30-second previews** from the iTunes Search API, in `img/covers/` and `audio/`.

| run | record | artist | year |
|---|---|---|---|
| **037** · now pressing | ***Evanescence*** (6 previews) | Evanescence | 2011 |
| | *Fallen* · *The Open Door* | Evanescence | 2003 · 2006 |
| | *Comalies* · *Karmacode* | Lacuna Coil | 2002 · 2006 |
| | *Once* · *Dark Passion Play* | Nightwish | 2004 · 2007 |
| | *Razorblade Romance* · *Love Metal* | HIM | 2000 · 2003 |
| | *Let Go* | Avril Lavigne | 2002 |
| | *The Silent Force* | Within Temptation | 2004 |
| | *Hybrid Theory* | Linkin Park | 2000 |
| | *Riot!* | Paramore | 2007 |
| | *The Black Parade* | My Chemical Romance | 2006 |

All the data is in `js/data.js`:
- `DW_RUNS`: tracklists, covers and previews.
- `DW_META`: run number, status and a quote from the plant.
- `DW_WAX`: the colour each run was pressed in (smoke violet, blood red, ghost white, riot orange…) and the shelves it sits on.

**♥ her five** is a shelf: Evanescence, Lacuna Coil, Nightwish, HIM and Avril Lavigne.

---

## the look

| | |
|---|---|
| **palette** | cream `#ece7dd` · ink `#141313` · oxblood `#8e2b22` · hot `#e0552f` · grey `#bdbeb8`. Every run adds its own wax colour on top |
| **type** | Archivo (variable width 62–125, for the stretched poster type), Instrument Serif (headlines), JetBrains Mono (factory text), Rubik Dirt and Pinyon Script (the etched and handwritten bits) |
| **refs** | every screen copies one ref from `VIBES/`, screen by screen (named in the tables below) |
| **motion** | GSAP + ScrollTrigger pins and scrubs, Lenis smooth scroll, 3D transforms, clip-path wipes, `@property` colour transitions |
| **sound** | real previews on a shared deck, and a Web Audio synth for the needle drop, the 150-tonne press, the crack of the mother, the scratch of the etching and the hum of the lathe. All sound is off until you turn it on |

---

## the pages

### home

`index.html`

| # | screen | ref | what it does |
|---|---|---|---|
| 0 | loader | blurred title credits | giant blurred letters D·E·A·D·W·A·X in cream and black bands with credits, a counter from 000 to 100, then the name comes into focus |
| 1 | hero | vinyl shop | a cream page held up in the pressing room, with a record hanging off the top and DEAD / WAX split. Scroll and the page grows to full screen. The record spins faster when you scroll; click it to spin it |
| 2 | now pressing | tame impala player | half a record, a red progress arc and the tracklist of **Evanescence (2011)** with real previews. The arc and dot follow the song, and when one ends the next starts |
| 3 | the runs | a24 discs | picture discs tilted on a horizontal pinned scroll. The info and the quotes change with the disc in the middle, which gets a hand-drawn circle. Click a disc to play it, double click to open its run |
| 4 | the press | a24 trailer band | a photo with PRESSED / BY HAND sliding in opposite directions; "hear the press" plays 150 tonnes |
| 5 | the mother | marty supreme | a duotone photo with stickers you can drag, then a halftone sun: click it and the mother breaks |
| 6 | the shelf | cover flow + unveil | every run in 3D: drag, use the arrows or keys, or click. Switch between covers and spines. ▶ plays the centre record, ↗ opens its run |
| 7 | your run | LOST schedule | the 14 days of a run as stepped bars over the mill. The bars slide open on scroll, and today's step is marked from the real date |
| 8 | etch | — | write one line and it's scratched round the dead wax of your copy. The copy number goes up until 100 |

### runs

`runs.html` · the archive

| part | ref | what it does |
|---|---|---|
| overview | UNVEIL | the 14 runs as glass sheets in a long diagonal 3D stack. Scroll (or ↑↓) and the front one flies past you. The card on the right shows the run, record, year and wax. Click the front sheet (or Enter) to open it |
| index | UNVEIL "index" | the same runs as a table (run, record, artist, year, wax, status). The cover follows the mouse |
| shelves | UNVEIL filter pills | all · ♥ her five · gothic · symphonic · punk & pop · nu metal · still pressing, with counts |
| a run | DIAMOND jewelry | one record alone on a grey card, in its own colour of translucent wax that slowly "melts". Three tabs: **record** · **tracks** (the full tracklist; previews play) · **copies** (100 little records and where each one lives now; copy 001 hangs at the plant, and on run 037 the copies you etched are yours). Arrows and dots move between runs; Esc closes |

`runs.html?r=comalies` opens a run directly.

### press a run

`press.html` · book your own hundred

| part | ref | what it does |
|---|---|---|
| the builder | ART CIRCLES (iPad) | your record in the middle: sleeve, info card, and the record in your wax. The **waxes** are on the left arc (all 14 from the runs) and the **sleeves** on the right arc (white, black, kraft, oxblood, clear pvc, die-cut, your art). Everything changes live; the shuffle icon picks for you |
| the details | — | band, title, weight (140/180 g), speed (33⅓/45), single or double, **your art** (an image you choose goes on the label and sleeve; it stays in your browser), the Tuesday of the hammer (real dates, at least 14 days away), and one line for the dead wax. Copies: 100, read-only |
| the job sheet | — | a factory ticket that fills itself in, with the 14 days dated **counting back from your Tuesday** and a concept price. **Send to the press** closes two press plates over the screen and stamps the sheet BOOKED · RUN 038. **Print the sheet** prints only the ticket |

Nothing is sent anywhere: the order lives in `localStorage` (`dw-order`).

### the plant

`plant.html` · how a record is made

| part | ref | what it does |
|---|---|---|
| the table | STUDIO DOGU | "the plAnt!" in mixed type, a pile of tilted sticker labels (the 8 steps; click one to jump there), and things left on a white table that you can drag: a lime test-press note, a framed lathe, photos, an ice-blue test press |
| the line | — | 8 steps: lacquer → silver bath → father → mother → stampers → press → dead wax → hammer. The photo stays pinned on the left and wipes to the next one as you read. Four steps you can do yourself (listed below) |
| numbers | — | 150 tonnes · 180 grams · 28 seconds · 100 copies · 1 hammer |
| who's here | — | mara the cutter, tom the presser and vinyl the cat, on cards you can drag (all made up) |

The four steps you can do:
- **hold to cut**: a spiral groove is cut while you hold. Let go early and the lacquer is ruined.
- **flip it**: grooves turn into ridges and back (lacquer, father, mother, stamper).
- **press one**: 28 seconds, sped up ten times. It counts towards the home's total.
- **hold to lift the hammer**: let go high enough and the mother breaks.

### visit

`visit.html` · come to the hammer

| part | ref | what it does |
|---|---|---|
| the poster | I HATE EVERYTHING ABOUT YOU | THE HAMMER / EVERY / TUES- / DAY / 6PM, every line stretched to the same width over the Cornish Place mill, with cream starbursts turning |
| the clock | — | a **real countdown to the next Tuesday at 6pm, Sheffield time** (`Europe/London`), the record on the anvil, "i'll be there" (a local counter), and whether the plant is open right now |
| the visit | — | the address, opening hours (today highlighted), tram, train, car and bike, what to bring, house rules, and an OpenStreetMap of Kelham Island |
| the shards | — | after the hammer: click the nickel shards on the table to take one home. They're counted |

---

## always on

- **nav**: a logo pill, then a pill of numbered links (01 runs · 02 press a run · 03 the plant · 04 visit) with the current page filled red. On the right are the sound toggle and **book a run · N left**. The bar goes dark over dark sections. Under 900px it becomes a round button that opens a full-screen menu (Esc closes it).
- **cursor**: a little record that spins and shows a label for what you're pointing at.
- **the deck**: one audio player shared by the whole site. Any preview stops the previous one.
- **sound**: off by default. When it's on, an ambient crackle plays and the sound effects are heard.
- **toast**: the plant talks back in a small black label at the bottom.
- **footer**: the address, the hammer, the pages, a newsletter field (it only thanks you) and a giant DEAD WAX.
- **reduced motion**: pins, spins and scrubs are switched off.

---

## one plant, five pages

The counters are shared between pages through `localStorage` (prefix `dw-`):

| counter | grows on | shows on |
|---|---|---|
| records pressed | home press · plant "press one" | home, plant |
| mothers broken | home sun · plant hammer | home, plant |
| your etched copy | home etch | plant, runs → Evanescence → copies (yours), visit "pressed" |
| your booking | press "send to the press" | nav "book a run · N left", press job number |
| shards | visit | visit |

---

## easter eggs

- **↑↑↓↓←→←→ b a**: the hidden track. The whole page turns violet for six seconds and a toast says it's just the plant humming.
- **the console**: an ASCII record and a cat asleep on the warm press. Type `DW.help()`.
- **the tab**: switch tabs and it calls you back ("come back, the press is warm", or "the needle's still down…" if music is playing).
- **the source**: every page ends with the ghostly.grl ASCII signature and the cat after `</html>`.
- **copy 101**: rule 03 of the house rules. Don't ask.

---

## photos

Real photos from Wikimedia Commons. To replace one, drop in a file with the same name.

| file | where | photo · author · licence |
|---|---|---|
| `HOME/hero-room.jpg` | home hero, blurred behind the page | *Vinyl collection at a record store* · Fabien Barral (Unsplash) · CC0 |
| `HOME/press-room.jpg` | home press | *Vinyl pressing machine* · Christina Xu · CC BY-SA 2.0 |
| `HOME/etching.jpg` | home mother, plant step 2 | *Vinyl close-up macro photo* · Altoscroll · CC BY-SA 3.0 |
| `HOME/kelham.jpg` | home schedule | *East Range at Cornish Place Works, Kelham Island, Sheffield* · Enchufla Con Clave · CC BY-SA 4.0 |
| `PLANT/lacquer.jpg` | plant: lacquer | *Neumann VMS-70 Cutting Lathe, SAE Mastering* · VACANT FEVER · CC BY-SA 2.0 |
| `PLANT/plating.jpg` | plant: silver bath | *Apparatus used for metal-plating wax discs* (HAER NJ) · public domain |
| `PLANT/groove.jpg` | plant: father / mother | *LP Record Groove Close-Up* · Piano Piano! · CC BY 2.0 |
| `PLANT/dead-wax.jpg` | plant: dead wax | *Matrix number on LP album* · W.carter · CC BY-SA 4.0 |
| `PLANT/hammer.jpg` | plant: the hammer | *Old Steam Hammer of Sandvik* · Rohan Pinto · CC BY-SA 4.0 |
| `PLANT/press.jpg` | plant: the press | same as `HOME/press-room.jpg` |
| `VISIT/cornish-place.jpg` | visit poster | *Cornish Place Works 2* · Mick Knapton · CC BY-SA 3.0 |
| `VISIT/kelham.jpg` | visit shards | *Kelham Island* · M J Richardson · CC BY-SA 2.0 |

---

## run it

```bash
git clone <this repo>
cd "DEAD WAX"
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Everything also opens straight from `file://`. A local server is better for audio, because it lets the previews seek.

No build step, no dependencies to install. GSAP and Lenis load from a CDN.

---

## structure

```
DEAD WAX/
├── index.html        home
├── runs.html         the archive
├── press.html        press a run
├── plant.html        the plant
├── visit.html        visit
├── css/
│   ├── style.css     shared: palette, record, slots, nav + menu, cursor, toast, footer
│   └── home.css  runs.css  press.css  plant.css  visit.css
├── js/
│   ├── data.js       DW_RUNS, DW_META, DW_WAX: covers, tracklists, previews, runs, waxes, shelves
│   ├── main.js       window.DW: lenis, nav, cursor, magnetic, scramble, deck, sfx, toast, konami, console
│   └── home.js  runs.js  press.js  plant.js  visit.js
├── img/
│   ├── covers/       14 album covers
│   ├── HOME/  PLANT/  VISIT/
├── audio/            30-second previews (m4a)
├── VIBES/            the moodboard refs
└── favicon.svg
```

---

## stack

- plain HTML, CSS and JavaScript: no framework, no build
- [GSAP 3.12.5](https://gsap.com) + ScrollTrigger
- [Lenis 1.1.13](https://lenis.darkroom.engineering) smooth scroll
- Web Audio API for every sound effect
- `Intl.DateTimeFormat` for Sheffield time
- iTunes Search API (covers and previews), Wikimedia Commons (photos), OpenStreetMap (map)
- Google Fonts: Archivo, Instrument Serif, JetBrains Mono, Rubik Dirt, Pinyon Script

---

*a concept, not a real plant. album covers and audio previews © their respective owners, used here for a non-commercial portfolio piece. photos under their own licences, listed above.*

```
   ┌─┐┬ ┬┌─┐┌─┐┌┬┐┬ ┬ ┬  ┌─┐┬─┐┬
   │ ┬├─┤│ │└─┐ │ │ └┬┘  │ ┬├┬┘│
   └─┘┴ ┴└─┘└─┘ ┴ ┴─┘┴ o └─┘┴└─┴─┘ ♥
```
