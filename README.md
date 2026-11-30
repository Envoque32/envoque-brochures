# Ènvoque Interactive Brochures

A framework for turning Ènvoque brochures into interactive microsites that follow the print layout exactly.

## How it works
- `data/<slug>.meta.json` and `data/<slug>.spreads.json` define a brochure. The engine is brochure-agnostic.
- Each spread is a fixed-ratio stage (A5 landscape, 839.05 x 595.28 pt). All copy is real HTML positioned in book points (as percentages), so layout matches the book at any size.
- Artwork per spread is a text-free render of the original PDF (`assets/img/sNN.jpg`).
- `js/interactions.js` mounts per-spread interactions ("toys") from the book's own motifs.
- Mobile stacks single pages vertically.

## Add a brochure
1. Export the flipbook PDF, run the extraction script (geometry, fonts, colours, text-free art).
2. Drop `<slug>.meta.json` + `<slug>.spreads.json` in `data/`.
3. Open `index.html?b=<slug>`.

## Brand source
Fonts, colours and sizes are measured from the PDF. Division ramps come from `brand_tokens/envoque.tokens.json`.

## Status
Framework v0.2. Layout fidelity measured against the print book: mean absolute line-width error 1.9% across 600 text lines (typical), one line above 8%.
Interactions ("toys") are built for 17 of 19 spreads (the cover-to-back set; Back has a live link). See `js/interactions.js`.

## Known stand-ins
- IvyPresto Headline **Thin** (upright) is not in the font library. IvyPresto Light is used, with per-line tracking solved to match the book's measured widths. Supply the Thin OTF to remove the stand-in.

## Local preview
`python3 -m http.server 8765` inside this folder, then open http://localhost:8765/

## Print discrepancy to confirm
The printed Contents page lists folios that run one spread early from Brand Pillars onward (e.g. Pillars listed at 12, actually 14 to 15). The microsite links by title, so it lands correctly. The print should be corrected in the next reprint.
