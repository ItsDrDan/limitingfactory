# Limiting Reagent Factory: art brief

**Status (2026-12-17): all 16 pictures done (v1.1).** Full-size originals: `Study Games/Art source zips/limitingfactory-art.zip`. Zone cards show in Factory Floor on the first order of each new zone; the game still draws its own factory on a canvas.

The design is our own: a friendly cartoon chemistry workshop. Don't copy the look of any commercial factory game.

**16 pictures in all:**
- A. Logo and share picture: 2
- B. The forewoman: 4
- C. Mode tiles: 5
- D. Zone cards: 5

**Best order:** A first (the logo is also the Study Hub tile), then B, then C and D.

## How to use this with ChatGPT

1. Start one chat. Attach two pictures from another game as the style guide: `saltmine/assets/logo.webp` and `trailmixture/assets/mode-school.webp`.
2. Paste the style block below once.
3. Ask for one picture per message, using the line for that picture and its size. For Rhea, also attach her first approved picture so she looks the same every time.
4. Ask ChatGPT to put all the pictures in **one zip**. Save them with the file names below and send me the zip. I'll convert them to `.webp` and put them in `assets/`.

**Style block to paste:**

> Draw in the same style as the attached pictures: flat cartoon, thick dark-navy outlines, bright flat colors with simple shading, small white four-point sparkles. The setting is a friendly, clean chemistry workshop: pale blue walls, a warm wooden floor, a stamping press painted orange, a dark conveyor belt and wooden crates. Molecules are clusters of round balls in standard model-kit colors: white hydrogen, red oxygen, blue nitrogen, dark gray carbon, green chlorine. No words, letters, numbers or chemical formulas anywhere in the picture. Friendly, never scary. Keep the main subject centered with a little empty space around it.

## The forewoman (read this before B)

**Rhea** runs the factory floor. Paste this description with every picture of her:

> Rhea: a cheerful round-bottom glass flask about as tall as a child, with a soft orange liquid inside that sloshes when she moves. She has big friendly dark eyes, rosy cheeks and a confident smile. She wears a yellow hard hat and safety goggles pushed up on the hat, and holds a clipboard. She has short arms and legs and wears little blue work boots. She is organized, upbeat and loves a good ratio.

## A. Logo and share picture (2)

- `logo.png`: round badge, 512 × 512, transparent outside the circle. Inside: two parts bins (one sky blue, one gold) feeding an orange stamping press; one water molecule (one red ball, two white balls) pops out onto a short belt. Big, simple shapes so it still reads at 64 px. **This is also the game's Study Hub tile.**
- `share.jpg`: 1200 × 630, no transparency. The link preview. A wide view of the factory floor: Rhea with her clipboard beside the press, a blue bin nearly empty and a gold bin still half full, products riding the belt into a crate. Leave a plain area in the top-right third.

## B. Rhea (4 pictures, transparent background, 512 × 512, head and shoulders)

| File | Picture | Where it shows |
|---|---|---|
| `por-rhea.png` | Rhea smiling, pointing at her clipboard | Factory Training lessons |
| `por-rhea-think.png` | Rhea tapping her chin with her pencil, one eyebrow up | next to "not quite" feedback |
| `por-rhea-cheer.png` | Rhea cheering, clipboard in the air, sparkles | level done |
| `por-rhea-oops.png` | Rhea with a little smudge on her goggles and a sheepish grin, one molecule bouncing off the floor | Shift Rush over (later) |

## C. Mode tiles (5, 512 × 512, transparent background)

- `mode-train.png`: Rhea at an easel with a blueprint, pointing (Factory Training).
- `mode-floor.png`: the press stamping one product, sparks of light (Factory Floor).
- `mode-daily.png`: a wall calendar page with a star and a coffee mug on a crate (Daily Shift).
- `mode-rush.png`: a stopwatch on the conveyor belt with motion lines (Shift Rush).
- `mode-check.png`: a crate with a big green check stamp and a clipboard (Skill Check).

## D. Zone cards (5, 1024 × 576, no transparency)

- `zone-recipe.png`: Recipe Room. Bins of loose balls you can count; Rhea holding up two fingers and one finger (a 2 : 1 recipe).
- `zone-mole.png`: Mole Floor. Bins labeled only by color, stacked in neat equal scoops.
- `zone-scale.png`: Scale Room. A big balance scale with a heavy gold bin on one pan and a light blue bin on the other; Rhea shrugging, as if to say "heavier doesn't mean more".
- `zone-qc.png`: Quality Control. A crate a little short of full, and two products that fell off the belt onto the floor.
- `zone-leftover.png`: Leftover Bay. A bin with a few parts left in the bottom, and Rhea sweeping them into a plain box.

The zone cards are for a later version (level intros). Logo, Rhea and the mode tiles come first.

## E. Zone cards for the v1.3 levels (done 2026-12-17, v1.3.2)

Same style as the zone cards above (1024 × 576, no transparency, no words in the picture). Made in ChatGPT 2026-12-17 and live in `assets/` as 1024 × 576 WebP. Full-size originals: `Study Games/Art source zips/limitingfactory-art-v1.3.zip`.

- `zone-orderdesk.png`: Order Desk (Factory Floor level 13, "how much goes in?"). Rhea at a desk reading a long order slip, with an empty crate beside her marked by a dotted outline of the full amount. Behind her, a bin with a question mark scoop is being filled. The feeling is "work backward from what the customer wants".
- `zone-topup.png`: Leftover Bay 2 (level 14, "top it up"). One bin has a few parts left in it; Rhea pours a small measured scoop of the other reactant into the press so the leftovers get used up exactly.
- Wiring: each level object can name its own card (`art:'zone-orderdesk'`); `zoneArt()` prefers `d.art` over `ZONE_ART[d.kind]` and always shows a level's own card on its first order.
