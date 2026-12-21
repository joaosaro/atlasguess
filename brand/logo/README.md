# AtlasGuess logo

**Idea:** drafting dividers form the letter A. One leg lands on the point, the way a player measures from their guess to the answer, and the hinge arc is the crossbar.

- **Nouns:** drafting dividers, dot, measured distance, letter A.
- **Construction:** 96-unit grid, one stroke weight (10 units) with round caps and joins, hinge dot 22 units across, point 15 units across.

## Files

| File | Use |
|---|---|
| `symbol.svg` | Main mark, `currentColor` |
| `symbol-micro.svg` | 24 px and below: heavier strokes, straight bar, bigger dot |
| `symbol-on-dark.svg` / `symbol-on-light.svg` | Fixed colours: jade `#9FC7B8` on dark, jade `#2E5C4D` on light |
| `wordmark.svg` | "AtlasGuess" in SUSE Medium, outlined, tracking −2.7% |
| `lockup-horizontal*.svg` | Mark + wordmark side by side (main lockup) |
| `lockup-stacked.svg` | Mark above a smaller wordmark, for square spaces |
| `app-icon.svg`, `app-icon-180/192/512.png` | Jade mark on a green-black tile, radius 22% |
| `favicon.svg`, `favicon-16/32.png` | Micro mark on a green-black tile |

In the app: `src/components/BrandMark.tsx` (inline, `currentColor`), and `public/` for favicon, app icons and the manifest.

## Rules

- **Clear space:** at least one hinge dot (22 units, about a quarter of the mark's height) on every side.
- **Gap in the horizontal lockup:** one hinge dot between mark and wordmark.
- **Minimum sizes:**
  - **Symbol:** 16 px on screen (use `symbol-micro.svg` at 24 px and below), 6 mm in print.
  - **Horizontal lockup:** 96 px wide on screen, 25 mm in print.
- **Approved colours:**
  - jade on green-black
  - deep jade on mist or white
  - bone on green-black
  - solid black or solid white

**Do:**
- Keep the gap between the right leg and the dot open.
- Use the micro mark for favicons.

**Don't:**
- Add gradients, outlines or shadows.
- Rotate the mark or move the dot.
- Recolour the dot separately from the legs.
- Set the wordmark in another font.
- Place the mark on a busy map without a solid tile behind it.
