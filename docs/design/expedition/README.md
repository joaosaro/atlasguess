# AtlasGuess · Expedition design (green-black, mist and jade)

Final design for the AtlasGuess re-skin. It keeps the same pages, layout and copy, with new tokens and styling.

- **Source of truth:** Penpot, file "New File 4" (project AtlasGuess), page **Expedition · Final**.
  - **Top rows:** **Dark (default)**, built with live tokens.
  - **Bottom rows:** **Light**, a frozen copy of the Light theme, so both modes can be seen side by side.
- **Themes:** Tokens panel → Themes → **Expedition / Dark** (default) or **Expedition / Light**.
  - **Live screens:** the dark-row screens and their map follow the active theme.
  - **Light row:** frozen, so it doesn't change with the theme. Re-make it after a token change.
- **Palette:**
  - **Dark:** dealt by the tasteskill design skill for a game, as palette `green-black-bone`.
  - **Light:** set with the skill's `brand` command: mist `#E4ECE8` with jade `#2E5C4D`, chosen so it doesn't read as warm cream.
- **Type:** `suse`, also dealt by the skill.

## Files

| File | What it is |
|---|---|
| `tokens.json` | Penpot / DTCG token export: `expedition/core`, `expedition/light` and `expedition/dark`, plus themes. Dark is the active default |
| `tokens.css` | The same tokens as CSS variables. Dark on `:root` and `[data-theme="dark"]`; light on `[data-theme="light"]` and the system light preference |
| `screens/dark/*.png`, `screens/light/*.png` | Every screen exported in both themes |

## Look

- **Dark (default):**
  - **Ground:** green-black `#161C1A`. Cards are `#1F2725`, raised surfaces `#252E2B`.
  - **Text:** bone `#E3E2DA`.
  - **Actions:** pale jade `#9FC7B8`, with green-black text on top.
- **Light:**
  - **Ground:** deeper mist `#DCE6E1`. Cards are near-white `#FAFCFB` and raised surfaces `#FFFFFF`, so layers read without borders doing all the work.
  - **Text:** green-black.
  - **Actions:** deep jade `#2E5C4D`, with mist text on top.
  - **Map:** cool sea `#AEC2C0` and near-white land.
  - **Feedback, from the palette:** success in jade, a miss in clay `#9E3B2E` on `#F2E2DD`, close in sand `#6B561A` on `#EFE8D3`.
- **Green is the brand and the answer signal.** It's used for:
  - buttons, the active step, selected options and links
  - the target country, the measure line and the pin halo on the map
  - the logo dot
- **Feedback colours:** success green, a miss red, close amber. Always paired with a word and a badge, never colour alone.
- **Type:**
  - **SUSE** (400 and 500) for UI and headings: sentence case, tight tracking on large sizes.
  - **JetBrains Mono** for numbers and labels.
- **Shape:** radius 10 for controls, 16 for cards and the map, pills only for badges.

## Accessibility

Contrast was checked from the tokens for both themes. All checks pass WCAG 2.2 AA: 4.5:1 for text, 3:1 for UI parts and map marks.

| Check | Need | Dark | Light |
|---|---|---|---|
| Body text / page | 4.5:1 | 13.3 | 13.5 |
| Muted text / cards | 4.5:1 | 4.9 | 7.0 |
| Muted text / locked steps | 4.5:1 | 5.9 | 5.1 |
| Links & accent text / page | 4.5:1 | 9.3 | 6.0 |
| Button label / primary | 4.5:1 | 9.3 | 7.4 |
| Focus ring / page | 3:1 | 9.3 | 13.5 |
| Control borders | 3:1 | 4.5 | 4.7 |
| Success / danger / warning text on soft fills | 4.5:1 | 8.5 / 7.1 / 9.0 | 6.2 / 5.4 / 5.8 |
| Map answer outline vs land / sea | 3:1 | 7.5 / 10.0 | 7.4 / 4.1 |
| Map guess pin vs land / sea | 3:1 | 10.7 / 14.2 | 16.8 / 9.3 |

### Touch and fingers (mobile)

- **Every tappable thing is at least 48 × 48 px** (`--size-touch`). That covers buttons, the borders toggle, the language select, step pills, footer links, and capital and flag options.
- **At least 8 px between neighbouring targets** (`--space-touch-gap`).
- **Main actions sit in a full-width bar under the map, in the thumb zone:**
  - The bar's buttons are 56 px tall, with the primary action on the right.
  - The bar never floats over the map, so a tap meant for a button can't drop a pin.
- **The borders toggle and language select get their own full-width row.**
- **Footer links are 48 px tall, not bare inline text.**
- **On phones the map's +/− buttons are hidden; zoom is by pinch.**

### To implement in code

- **Step pills:**
  - On mobile they show only a number or ✓, so give each one an accessible name, e.g. `aria-label="Step 2 of 4: Capital, current"`.
  - Mark the current step with `aria-current="step"`, and locked steps with `aria-disabled="true"`.
- **Focus ring:** 2 px `--color-focus-ring`, offset 2 px, on `:focus-visible` for every control, including map pins and flag and capital options.
- **Option lists:** capital options are a radio group, and flag options a radio group of `<button>`s with the country name as the accessible name. The flag image itself has `alt=""`.
- **Verdict announcements:** after Lock / Submit, move focus to the verdict, or announce it in an `aria-live="polite"` region. For example: "Outside the target, 333.7 km south-east".
- **Map:**
  - Give the map a keyboard path: arrow keys move a cursor pin, and Enter places it.
  - Repeat the guess result as text next to the map, which the design already does with the readout cards.
- **Reduced motion:** respect `prefers-reduced-motion` for pin drops and the map fly-to on reveal.
- **Theme:** set `color-scheme` and `<meta name="theme-color">` for each theme, and apply `data-theme` from an inline head script so the page doesn't flash the wrong theme.

## Screens (page "Expedition · Final")

| # | Board | State |
|---|---|---|
| 01 | Play · Country · Pin placed | Pin on the world map, Clear pin / Lock my guess |
| 02 | Play · Country · Revealed | Zoomed to the target, measure line + distance tag, Continue to capital |
| 03 | Capital · Choosing | 5 options, one selected, Skip bonus / Submit answer |
| 04 | Capital · Answered | Correct option marked, others muted |
| 05 | Place it · Answered | The placed point, the real capital and the distance; closeness meter |
| 06 | Flag · Choosing | 8 flags in a 4 × 2 grid, one selected |
| 07 | Round recap | Missed / Correct / Close / Wrong, countdown |
| 08 | About · Info page template | Shared layout for About, Legal, Privacy and Terms |
| M1, M2 | Mobile · Play (pin placed, revealed) | 390 px, touch rules applied |
| M3 | Mobile · Capital · Choosing | 56 px full-width options, thumb bar |
| M4 | Mobile · Flag · Choosing | 2 × 4 grid of 140 × 88 px flag buttons, thumb bar |
| M5 | Mobile · Round recap | Stacked result cards with badges, countdown, Back to the map |

## Map in code

`src/features/game/hooks/useLeafletMap.ts` should read the map colours from CSS at runtime instead of its hard-coded hex values:

| Token | Use |
|---|---|
| `--map-ocean` | map background |
| `--map-land` | country fill |
| `--map-border` | border stroke (borders toggle) |
| `--map-target` | revealed country: stroke, plus fill at about 30% opacity |
| `--map-marker` / `--map-marker-halo` | guess pin and its ring |
| `--map-measure` | dashed line from the guess to the border, and its distance tag |

Re-read the variables when the theme changes and call `setStyle()` on the layers. Keep the first-click guard: `MapView.test.tsx` must still pass. `--map-dark-layer` only exists for the Penpot mock-up, where the map is a pair of images.
