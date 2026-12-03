# DESIGN.md — seethesystems.com (Interactive STEM Labs)

Status: Part of this design is live as of December 3, 2026 (America/New_York): the home phone fold, `/labs/` opening on the hall with the lever gate off, and the Light Lab lesson-number chips. The rest is a proposal that Virgil has not yet approved. Section 8 lists exactly what shipped.
Audited: Thursday Dec 3, 2026, about 4:30 AM Eastern, against the live site (last-modified Dec 2 2026, 12:21 PM Eastern).
Where this file lives: `_design/DESIGN.md` in `virgilrenfroe/virgilrenfroe.github.io`. It is kept in the repo and is not published by GitHub Pages, so it is not public on seethesystems.com. That repo serves the home page, `/labs/`, `/architecture/` and `/testing/`. Each lab has its own repo (`physics-lab`, `light-lab`, `soft-matter-lab`, `how-atoms-work`, `how-machines-work`, `how-surfaces-work`, `seen-geometry`). Put a short link in each of those pointing back to this file so the tokens stay shared.

Baseline evidence (screenshots, axe and Lighthouse results) was captured on December 3, 2026 and is kept outside the repo.

## 1. Current state

**What it is.** A portfolio front door with a name wordmark, an "Interactive STEM Labs" hero, a short About, and four colored blocks (Labs, ShopConvergence, How it's built, How I test AI). `/labs/` is a hall of seven lab cards. Each lab page is its own app with a hero and numbered lessons.

**Fonts (all loaded from Google Fonts at runtime).**
- Display: Bricolage Grotesque, weights 500 and 800, optical size axis, very tight tracking.
- Body: Instrument Sans, 400/500/600.
- Labels: Space Mono, 400/700, small caps-style uppercase with wide tracking.
- The Soft Matter Lab uses a different look (off-white page, magenta, dark ink) from the hub.

**Color in use (hub).**
| Token | Hex | Use |
|---|---|---|
| paper | #f3ead4 | page background |
| ink | #0d0c0b | text |
| yellow | #ffd000 | hero and Labs block |
| cobalt | #1a2cff | accent bar, ShopConvergence block |
| rust | #ff5a00 | small accents |
| teal | #00c2a8 | How it's built block |
| violet | #5b1fff | How I test AI block |
| magenta | #ff2d6a | labs hall only |

**Type sizes.** Body 16px on a 21.6px line. Labels about 11.5px mono. Headlines are about 20 separate `clamp()` values from 3.15rem up to 13.5rem (roughly 86px on a phone and 120 to 216px on desktop). There is no shared scale; each headline has its own clamp.

**Spacing.** Page gutter `max(1.1rem, safe-area)`. Vertical rhythm is set by hand per section. There is no spacing scale.

**Motion in use.** Pointer parallax via `--px/--py` variables on the name wordmark, a 220ms transform transition on blocks, and on `/labs/` three keyframe animations (`slam` 0.72s, `rise` 0.6s, `bloom` 0.6s, all on a springy ease) plus a full-screen lever puzzle intro with a Skip button. Reduced motion is handled: with `prefers-reduced-motion: reduce` on a phone, `/labs/` skips the lever intro and nothing animates (I checked this; zero running animations and the page lands straight on the hall).

**Strengths to protect.** Real personality: loud flat color, huge type, a physical, hands-on tone. The home page is tiny (143 KiB). Reduced motion works. Copy is plain.

## 2. Measured numbers (mobile, Lighthouse default throttling; axe 4.x WCAG 2.2 A/AA)

| Page | Perf | A11y | Best practices | SEO | LCP | Page weight | axe violations (390 and 1280) |
|---|---|---|---|---|---|---|---|
| Home | 99 | 100 | 96 | 100 | 1.7 s | 143 KiB | none |
| Labs hall | 98 | 100 | 96 | 100 | 2.1 s | 4,588 KiB | none (review: bypass, contrast) |
| Physics Lab | 98 | 98 | 96 | 100 | 2.1 s | 2,971 KiB | none |
| Light Lab | 99 | 93 | 100 | 100 | 1.8 s | 1,521 KiB | color-contrast x11 |
| Soft Matter Lab | 67 | 95 | 96 | 100 | 1.7 s | 2,088 KiB | aria-prohibited-attr x17; scrollable-region-focusable x15 (desktop) |

Caveat: the Soft Matter Lab's low performance score comes from total blocking time measured with software (CPU) WebGL in this headless box. It is probably worse here than on a real phone. It should be re-checked on a real device before anyone treats 67 as the truth. The scene count (about 15 live WebGL views on one page, 39,685px tall on a phone) is the real risk.

## 3. Most important visual and UX problems

1. **The `/labs/` hall is hidden behind a full-screen puzzle on first visit.** The main list of labs is below a lever intro. A visitor who arrives from LinkedIn or search sees a yellow screen and a sentence about a lever, and the first full-page capture shows an empty cream page. The Skip button is small (dark chip, top right) and the intro is the only thing on screen. Fix: show the hall first. Do not use a lever toy or a gate; Virgil rejected the in-page toy.
2. **The home page spends the first phone screen on the name wordmark, and the real hero comes second.** At 390 wide the wordmark takes two stacked rows and pushes "Interactive STEM Labs" and the subtitle to the bottom of the fold. The site is called "See the Systems" and the page's job is the labs, but the first thing shown is a person's name. Fix: keep the wordmark but shrink it to one row and let "Interactive STEM Labs" lead.
3. **Light Lab lesson numbers are nearly invisible.** Yellow numerals on the cream page measure 1.22 to 1 (needs 4.5 to 1). Eleven instances. The rust accent (#ff5a00) on cream is also only 2.6 to 1 and must never carry text.
4. **Soft Matter Lab looks like a different site and is very long on a phone.** Different palette, near-grey text, and 15 interactive scenes stacked into a page about 39,000px tall. Text panels scroll inside themselves (15 scroll regions a keyboard cannot reach), and the 17 viewports carry an aria-label on a plain div, which screen readers may ignore.
5. **No shared type or spacing scale, and fonts come from Google at runtime.** About 20 one-off headline sizes, no spacing tokens, and each page fetches fonts from a third party (privacy and one more connection before text can paint). Self-hosting the same fonts is smaller and faster.

Smaller notes: the About block has a "Resume — coming soon" placeholder in mono type; the footer line "See the Systems · Made by Virgil Renfroe" is fine and allowed as of Dec 1 2026; one 404 appeared in the console on the home page at 1280 wide (a missing resource, worth finding).

**Top recommendation.** Make `/labs/` open on the hall of labs (cards visible in the first screen), and do not bring the lever back as a toy or a gate. Then replace the per-page one-off sizes with the single token set below so all lab pages share the hub's look. This one change fixes the biggest first-impression problem and costs the least. Virgil approved the open hall, the home phone fold, and the Light Lab number contrast, and rejected the lever toy.

## 4. Proposed system (v0.1)

### Fonts (self-hosted via Fontsource, all SIL OFL-1.1, checked on npm Dec 3 2026)
| Role | Package | Version | License |
|---|---|---|---|
| Display | `@fontsource-variable/bricolage-grotesque` (use the `wght` file; its latin file is about 41 KB against 131 KB from Google with all axes) | 5.3.0 | OFL-1.1 |
| Body/UI | `@fontsource-variable/instrument-sans` | 5.3.0 | OFL-1.1 |
| Labels | `@fontsource/space-mono` (400 and 700 only, latin) | 5.3.0 | OFL-1.1 |

Use `font-display: swap`. In each `@font-face` rule, put a `local()` family name in the `src` list before the Fontsource woff2 file, so a visitor who already has the font installed does not download it. Preload only the display and body latin files, keep the labels font to the two weights actually used, and do not also call Google Fonts. This matches Virgil's saved typography lock (Bricolage + Instrument Sans + Space Mono), so nothing visual changes. Any form control (input, select, or textarea) is at least 16px, even on a phone, so iOS does not zoom the page on focus.

Shared tokens are emitted by Style Dictionary 5.8.0 (Apache-2.0; a build dependency, not a runtime library; checked on npm December 3, 2026). One source file should write a `:root` CSS custom-property sheet that the hub and the physics, light, and soft-matter labs all consume, so no lab hand-edits the scale. Keep the Apache notice and the date checked in `THIRD_PARTY.md`.

### Type scale (fluid, 1.25 on small steps, big jumps for display)
```css
:root {
  --font-display: "Bricolage Grotesque Variable", "Arial Narrow", sans-serif;
  --font-body: "Instrument Sans Variable", system-ui, sans-serif;
  --font-label: "Space Mono", ui-monospace, monospace;

  --step--1: 0.8125rem;                         /* labels, mono, uppercase only */
  --step-0:  1rem;                              /* body, 16px, line-height 1.5 */
  --step-1:  clamp(1.125rem, 1.05rem + .4vw, 1.375rem); /* lead paragraph */
  --step-2:  clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem);    /* card titles */
  --step-3:  clamp(2.25rem, 1.6rem + 3vw, 4rem);        /* section headings */
  --step-4:  clamp(3.25rem, 2rem + 6vw, 8rem);          /* page titles */
  --step-5:  clamp(4.5rem, 2rem + 12vw, 12rem);         /* one hero moment per page */
  --track-display: -0.04em; --track-label: 0.14em;
}
```
Rules: labels never go below 12px (the live labels are 11.5px); body never below 16px; any form control is at least 16px; steps 4 and 5 only on one element per page; line length for paragraphs capped at 62ch.

### Color tokens (contrast checked against paper #f3ead4)
```css
:root {
  --paper: #f3ead4;   --ink: #0d0c0b;           /* 16.3:1 */
  --yellow: #ffd000;  /* fill only; ink on yellow 13.3:1 */
  --cobalt: #1a2cff;  /* text OK on paper 6.2:1; paper on cobalt 6.2:1 */
  --violet: #5b1fff;  /* paper on violet 5.7:1 */
  --teal: #00c2a8;    /* fill only; ink on teal 8.6:1 */
  --rust: #ff5a00;    /* fill only; ink on rust 6.3:1; NEVER as text on paper (2.6:1) */
  --rust-ink: #b83d00;/* checked fallback: rust as text on paper (4.7:1) */
  --magenta: #ff2d6a; /* fill only, labs hall */
  --ink-soft: #3d3a33;/* checked fallback: secondary text on paper; confirm >= 7:1 before shipping */
}
@supports (color: color-mix(in oklch, black, white)) {
  /* Derived inks follow the base fills, so a lab can change an accent without inventing a failing text color.
     Recheck contrast before shipping a new mix. See MDN oklch() and color-mix(). */
  --rust-ink: color-mix(in oklch, var(--rust) 68%, black);
  --ink-soft: color-mix(in oklch, var(--ink) 72%, var(--paper));
}
```
Rules: one loud fill color per section; text on a fill uses ink or paper only; yellow, teal, rust and magenta are never text colors on paper; every lab keeps its own accent but inherits paper, ink, and the type scale. The Soft Matter Lab should adopt paper and ink and keep magenta as its accent. Any future tint or ink (for example a magenta text color) should be a `color-mix()` or `oklch()` recipe from the base fill, with a checked hex fallback beside it.

### Spacing scale (4px base)
`--space-1: 4px; -2: 8px; -3: 12px; -4: 16px; -5: 24px; -6: 32px; -7: 48px; -8: 64px; -9: 96px; -10: 144px;` Section padding is `--space-9` on phones and `--space-10` on desktop. Gutter stays `max(1.1rem, env(safe-area-inset-*))`. Touch targets are at least 44 by 44px.

### Layout and modern CSS
The hall is CSS Grid. The chrome inside each lab card (title, description, motif, and clip) is Flexbox. Direction C's doorway grid must also be Grid, not a Flexbox stretch.

Use container queries on lab cards and lesson panels so a card can tighten type and padding from its own width, not only from the viewport. Use `:has()` for a selected or open doorway state, for example a hall item that contains the current or focused link. Use CSS view transitions for hall-to-lab navigation, with a reduced-motion fallback that is a plain navigation. Current MDN guides for these features: [container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries), [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has), [view transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_view_transitions), [scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations), [`oklch()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), and [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix).

### Motion rules
```css
:root {
  --dur-fast: 120ms; --dur-base: 220ms; --dur-slow: 480ms; --dur-hero: 720ms;
  --ease-out: cubic-bezier(.16, 1, .3, 1);     /* arrivals (already used by slam/rise) */
  --ease-snap: cubic-bezier(.2, .8, .2, 1);    /* hover and press (already used) */
}
```
1. Animate only `transform` and `opacity`.
2. One signature motion per screen (the name wordmark on the home page, the hall opener on `/labs/`). Everything else is 120 to 220ms feedback.
3. Every WebGL scene starts when it is within one screen of the viewport and stops when it leaves (IntersectionObserver), and at most two scenes run at once.
4. Motion is never required to reach content. The intro puzzle, parallax, and autoplay all have a visible, keyboard-reachable skip or are off by default.
5. Reduced motion: `@media (prefers-reduced-motion: reduce)` sets all durations to 0, removes parallax and the lever intro (the hall is shown directly, which `/labs/` already does), stops autoplaying video (show the poster), and renders each WebGL scene as one still frame until the visitor interacts.
6. Save-data and slow-phone fallback: if `navigator.connection.saveData` is true, load posters instead of WebGL until tap.
7. Prototype direction C first with CSS scroll-driven animations and view transitions (see the MDN guides above). Add GSAP plus Lenis only if that prototype fails on a real mid-range phone. Do not add Lenis to the hub pages, which are already fast.
8. If a later gallery prototype needs gesture or layout animation that CSS cannot do, use Motion 14.14.0 (MIT; the npm package is `motion`), tree-shaken or `motion/mini`. Do not ship Motion v15, which is alpha. anime.js 5.0.0 (MIT; the npm package is `animejs`, released December 1, 2026) is the vanilla alternative for a short timeline.

### Performance and accessibility targets (mobile)
Perf 95+ on hub pages, LCP under 2.5s, total blocking time under 200ms on a real mid-range phone, page weight under 1.5 MB before any lab scene is activated; axe: zero violations at 390 and 1280; all labs one landmark `main`; scrolling text panels get `tabindex="0"` or stop scrolling; lab viewports use `role="img"` or `role="group"` with the aria-label.

## 5. Creative directions (pick one, or mix after a prototype)

**A. The Hall, Tuned.** Keep the loud paper, yellow, cobalt and giant type; fix the gate, the contrast, and the scale, and unify the labs under one kit. Tradeoff: safest and fastest to ship, but it will not surprise anyone who has already seen the site.

**B. Field Notebook.** A calmer, editorial look: paper grid with ruled lines, mono margin notes that show live numbers from each lab, one huge headline per page, and color used only where the visitor can interact. Tradeoff: easier to read and lighter on phones, but it gives up some of the current wow.

**C. Walk-In Gallery.** The hub becomes a room you move through by scroll or drag, with each lab as a doorway whose small WebGL preview wakes only when it is near; the reduced-motion version is a plain poster grid. Tradeoff: the most memorable and closest to the "walk into" promise, but the heaviest to build and the one most likely to hurt phone performance if not budgeted.

My lean: do A's fixes first (a day of work, no risk), then prototype C's first doorway as a single page before committing, in line with the taste lock (prototype the distinctive interaction first, show it beside a reference, ask for keep or kill).

## 6. Libraries and licenses (verified live on npm Dec 3 2026)

Start with CSS on this site: transitions on `transform` and `opacity`, reduced motion, and, where a state change or a scroll story needs it, view transitions and scroll-driven animations. JavaScript is an addition, not a default. Do not put Lenis on the hub. Reach for GSAP plus Lenis only if a later Walk-In Gallery prototype on a real phone still needs ScrollTrigger and a desktop-only smooth scroll.

| Library | Version | License | Class | Notes |
|---|---|---|---|---|
| Fontsource Bricolage Grotesque, Instrument Sans, Space Mono | 5.3.0 | Font files OFL-1.1; Fontsource tooling MIT | usable | embed OK; do not sell the font files alone; use `local()` and `font-display: swap`; do not also call Google Fonts |
| Style Dictionary (build only) | 5.8.0 | Apache-2.0 | usable | emits the shared `:root` token sheet the hub and labs consume; keep the Apache notice |
| three | 0.187.0 | MIT | usable | already in use in lab scenes only; start and stop with IntersectionObserver |
| Motion (`motion`) | 14.14.0 | MIT | usable | use only if CSS cannot do a later gallery gesture or layout animation; tree-shake or use `motion/mini`; do not ship the v15 alpha |
| anime.js (`animejs`) | 5.0.0 | MIT | usable | vanilla alternative for a short timeline; released December 1, 2026 |
| Lenis (smooth scroll) | 1.3.30 | MIT | usable, but not for the hub | fallback only with GSAP if the CSS-first gallery prototype fails on a real phone; skip on touch and with reduced motion |
| GSAP | 3.15.1 | Webflow Standard "No Charge" license (not OSI); terms at https://gsap.com/standard-license | usable with a catch | free for this commercial site, including plugins that used to be paid; cannot be used to build a competing visual animation builder; keep the notice; terms can change for later versions; record in THIRD_PARTY.md; use only as the fallback named above |
| axe-core / @axe-core/playwright (test only) | 4.x | MPL-2.0 | usable as unmodified dev dependency | |
| Lighthouse (test only) | current | Apache-2.0 | usable | |

Add a `THIRD_PARTY.md` row for each with the date checked.

## 7. Reject list
Generic centered hero with feature cards; dark page with one cream card; stock illustration; decorative motion with no job; gradient mesh backgrounds; Georgia or bare system-ui as display type; a gate that hides the main content.

## 8. What shipped (December 3, 2026, America/New_York)

Virgil approved three changes on December 3, 2026, and only these three:
- `/labs/` opens directly on the hall of labs. The full-screen lever gate is off (`var show = null` in `labs/index.html`). There is no toy section and no toy link. The first lab card is in the first screen at both 1280 and 390.
- On a phone (under 900px), the home-page wordmark sits on one smaller row, so "Interactive STEM Labs" and the full subtitle show above the fold at 390 by 844. The 1280 home fold is unchanged.
- Light Lab lesson numbers are an ink-on-yellow chip. They were yellow numerals on cream at 1.22 to 1. The fix is in `light-lab/assets/sts-system.css`.

**Lever toy: rejected.** A first mockup moved the lever puzzle into an optional section at the bottom of `/labs/`. Virgil rejected it. The lever gate code is still in the file but never runs. Do not bring the lever back as a gate or as a toy.

Shared tokens were not added to the pages. Each change uses literal values, and the full token set in section 4 stays a proposal.

**Still to do.** `assets/sts-system.css` is the same shared stylesheet in each lab repo. The lesson-number fix is only in `light-lab` so far. Copy the same fix to the other lab repos that use `.sts-lessons .num` once Virgil approves.

## 9. Next steps
1. Copy the `sts-system.css` lesson-number fix into the other lab repos after approval.
2. Emit the shared tokens file with Style Dictionary 5.8.0 and a type specimen page, show them beside two reference sites, and ask for keep or kill.
3. A direction C prototype can wait until Virgil asks for it.
4. Re-run axe and Lighthouse after each change, and re-check Soft Matter Lab on a real phone.
