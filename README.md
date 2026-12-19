# Limiting Reagent Factory

Arcade stoichiometry game for CHEM 3A (Ch 11) and CHEM 1A (OpenStax 4.3–4.4). Will live at https://itsdrdan.github.io/limitingfactory/

Current version: 1.3.5

Two parts bins feed a press that stamps out product by the balanced equation (the blueprint). Predict which bin runs out first and how much product comes off the line, then ▶ Run the line and watch it: the limiting bin runs out, the excess bin keeps its leftovers, the crate fills.

- Class method (Lectures 24–25, Ch 11 KEY; `methods.v1.js` stoich.limiting): assume each reactant is limiting and take each to the same product; less product = limiting; leftover = start − used.
- Zones: 🧩 Recipe Room (particles) → 🧪 Mole Floor → ⚖️ Scale Room (grams) → 🔍 Quality Control (% yield, work backward) → 📦 Leftover Bay.
- Modes: 🎓 Factory Training (6 lessons) → 🏭 Factory Floor (15 levels, stars) + 📅 Daily Shift → ⏱️ Shift Rush + 📝 Skill Check (missed orders come back).
- ⚙ Gears buy a faster belt, bigger bins, overtime and paint (speed and looks only).
- Reuses: Stoichiometry Quest's equations and atomic masses (copied; the check keeps them in step), methods.v1.js, calc.v1.js, mathfmt.v1.js, chemparse, tour.v2, track, present, embed, party.
- Deep links: `?course=1A|3A`, `&mode=train|floor|daily|rush|check`, `&level=N`, or `&try=CODE` for 3 orders of one card type (codes: part, parttrap, partleft, mol, molleft, gram, gramtrap, pct, full, back, two, need, left, more; see `TRY` in index.html). Add `&mute=1` for silent test runs.
- Vetting: `vet.html` is Dr. Dan's checklist before the game goes on the Study Hub: one muted deep link per mode, lesson, level and card type (45), a tick box beside each, a notes box; ticks and notes stay in that browser only. Rebuild it after changing levels with `node tools/make-vet.js`.
- Check: `node tools/check.js [rounds]` re-solves every order two ways from the prompt's numbers, checks sig figs, traps (none within 3%), data vs `../stoichiometry`, and same-seed repeats. In the browser console, `audit()` runs a quick version.

## Versions
- v1.0 (2026-12-16): first release.
- v1.1 (2026-12-17): art: logo, share picture, Rhea (4 portraits), 5 mode tiles, 5 zone cards (Factory Floor shows a zone card on the first order of each new zone). Drawn in ChatGPT from ART-BRIEF.md.
- v1.3.1 (2026-12-17): yield decimals show as 0.874, not 0.8740000000000001 (found in the iPhone test); tools/check.js now fails on any long float in the text.
- v1.3.2 (2026-12-17): two new zone cards made in ChatGPT: Order Desk (level 13) and Leftover Bay 2, top it up (level 14). Levels can now name their own card.
- v1.3.5 (2026-12-18): Fable review fixes. Shift Rush ends properly when the clock hits 0:00 while the line runs. Leftovers are worked from the numbers the student sees (start − the shown "used", rounded half up), and leftover steps accept one unit either way in the last kept place, so 0.525 → 0.53 and 14.5 − 8.15 → 6.4 are right. % yield and actual yield are worked from the theoretical yield as shown, so every printed solution adds up (8.27 ÷ 12.8 × 100% = 64.6%). Skill Check misses are saved and really come back. `?try=` runs end with Play again and never swap in a review order. Locked badges pass contrast. tools/check.js now also checks that a student who keeps every digit is accepted.
- v1.3.4 (2026-12-18): landscape pass. Phones turned sideways keep the factory and the question side by side; on short screens (landscape, height ≤ 500 px) the header, HUD, zone card and canvas shrink, the blueprint drops its small print, and the factory stays pinned beside the question while it scrolls (`#practice` now uses `overflow:clip` + `min-width:0`, since `overflow:hidden` blocked `position:sticky`). Safe-area padding for the notch (`viewport-fit=cover`), `100dvh`, overlay boxes scroll inside the screen, and the canvas re-measures on resize/orientationchange without stopping a running line.
- v1.3.3 (2026-12-18): vet.html checklist (built by tools/make-vet.js) and `?try=` card-type deep links.
- v1.3 (2026-12-17): 11 more reactions (24 in CHEM 1A, 15 in CHEM 3A; own reactions checked for balance in tools/check.js). Three new Factory Floor levels: Quality Control 4 (two bins at a % yield → actual yield), Order Desk (flipped: the crate needs X g at Y% yield, how much reactant goes in?), Leftover Bay 2 (how much more limiting reactant uses up the leftover). Mastery bars for the five rooms (last 10 orders each). Missed orders come back for review 4+ orders later on the Factory Floor, not only in the Skill Check. A run of orders no longer repeats a reaction from the last five. The Daily Shift rotates its order types by day.
- v1.2 (2026-12-17): the factory redrawn: wall, floor, lamp, steel press frame with gauge, hazard-striped stamp, steam and sparks, belt rollers, a wooden crate that fills with product, Rhea in a control-room window whose face changes (thinking after a miss, cheering after a clean order, sheepish when a rush ends). Mole and gram orders hide the parts until you pick the limiting reactant (the dots gave the answer away). Big screens and projectors give the factory the full width; labels scale with it.
