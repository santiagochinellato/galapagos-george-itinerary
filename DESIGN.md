---
name: Voyage Log
description: The itinerary page as the expedition's voyage log — paper, ink, ocean data lines, vermilion sighting marks, photographs captioned by position and time.
colors:
  paper: "#f8f8f6"
  paper-2: "#efefeb"
  ink: "#111a1c"
  ink-2: "#2a3537"
  muted: "#55615f"
  ocean: "#1b6465"
  ocean-deep: "#10484a"
  ocean-tint: "oklch(from #1b6465 l c h / .08)"
  vermilion: "#c8402b"
  vermilion-deep: "#a8321f"
  rule: "#d8dcd9"
  rule-strong: "#b8c0bd"
  on-photo: "#ffffff"
typography:
  display:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.4rem, 1.8rem + 3vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "0"
  headline:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2rem, 1.6rem + 1.8vw, 3rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "0"
  title:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.6rem, 1.4rem + 1vw, 2.2rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "0"
  lead:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.2rem, 1.1rem + 0.5vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  figure:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.6rem, 1.4rem + 1vw, 2.2rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0"
  body:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.0625rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0"
    fontVariation: "tabular-nums"
  dataline:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.6
    letterSpacing: "0.12em"
    fontVariation: "tabular-nums"
  label:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: "0.08em"
  control:
    fontFamily: "Archivo, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: "0.12em"
rounded:
  hairline: "2px"
  plate: "3px"
  dot: "50%"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3rem)"
  section-s: "clamp(2.5rem, 5vw, 4rem)"
  section-l: "clamp(4rem, 8vw, 7rem)"
  column-gap: "clamp(1.5rem, 4vw, 4rem)"
  row: "0.55rem"
  stack: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.on-photo}"
    typography: "{typography.control}"
    rounded: "{rounded.hairline}"
    padding: "0.95em 1.5em"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-deep}"
    textColor: "{colors.on-photo}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.hairline}"
    padding: "0.95em 1.5em"
  button-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  dataline:
    textColor: "{colors.ocean-deep}"
    typography: "{typography.dataline}"
  dataline-plate:
    textColor: "{colors.on-photo}"
    typography: "{typography.dataline}"
    padding: "0.9rem 1.1rem"
  index-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    padding: "0.55rem 0.5rem 0.55rem 0"
  index-row-active:
    backgroundColor: "{colors.ocean-tint}"
    textColor: "{colors.ink}"
    padding: "0.55rem 0.5rem 0.55rem 0.5rem"
  input-quote:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.hairline}"
    padding: "0.7rem 0.8rem"
  form-quote:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.plate}"
    padding: "clamp(1.25rem, 3vw, 2rem)"
  card-map:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.plate}"
    padding: "clamp(0.75rem, 1.5vw, 1.25rem)"
  nav-link:
    textColor: "{colors.ink-2}"
    typography: "{typography.dataline}"
    padding: "0.4rem 0"
  nav-link-hover:
    textColor: "{colors.vermilion-deep}"
---

# Design System: Voyage Log

## Overview

**Creative North Star: "The Voyage Log"**

The page is the document an expedition operator hands guests after a trip, written here before the trip as its promise. Everything on it is a record: a position, a landing time, a site, the photograph that proves it. The ground is paper-white, the type is ink, and every piece of data — captions, labels, links, the figures in the index — is set in ocean so the reader can tell at a glance what is measured and what is prose. Vermilion appears only where the log marks a sighting and on the one action the page asks for.

The world is quiet and dense in the way a well-kept notebook is dense: hairline rules divide entries, photographs sit flat on the paper with a 3px corner, nothing floats, nothing glows. Hierarchy comes from the upright serif at large sizes and from the tracked, tabular data line, never from weight contrast inside running text or from colour fields. The one surface that changes tone is the log itself, which sits on a slightly deeper paper so the day-by-day reads as a separate gathering of pages. Rejected, by the user and by the build: the touristy saturated register, black-and-gold luxury, the hero-plus-cards arrangement, and the previous "Galápagos Natural Luxury" look in full.

**Key Characteristics:**
- Paper ground, ink text, ocean for every datum, vermilion for sightings and the primary action only
- An upright serif (Libre Caslon Display 400) for titles and leads; Archivo for data, body and controls, tabular figures everywhere a number appears
- The data line — tracked caps, ocean ink, "DAY 02 · 0°16′S 91°26′W · 06:45 · ESPINOZA POINT" — is the element the reader follows down the page
- Photography fills the major surfaces and is always captioned by a data line, never by a decorative title
- Flat: hairline rules, 2–3px corners, no box shadows at rest, gradients only as a photo scrim
- One authored motion per entry; nothing under reduced motion

## Colors

A near-monochrome paper-and-ink page with one working colour (ocean) and one signal colour (vermilion), all defined as custom properties on `:root`, with translucent tints derived by `oklch(from …)` relative colour rather than new hex values.

### Primary
- **Vermilion** (`vermilion`): the sighting mark (the dot before each species, the active fix on the position plot, the active route segment) and the solid "Check availability" button. Also the focus ring (`--focus`), the caret, and the invalid-field border. Nothing else.
- **Vermilion Deep** (`vermilion-deep`): the primary button's hover, the hover colour of links and nav items, the stroke of an active plot marker.

### Secondary
- **Ocean** (`ocean`): the fill of the islands on the position plot, text selection, `accent-color`, and the focused input's border. The parent of `ocean-tint` (8% alpha), which is the only tonal highlight in the system: the hovered or active index row and the input focus halo.
- **Ocean Deep** (`ocean-deep`): the text ocean — every data line, dt label, index figure, list marker, link, and the completed route track. Chosen over plain ocean so 13px tracked caps clear AA on paper (≈6.4:1).

### Neutral
- **Paper** (`paper`): page ground, header, map card, form surface, plot markers at rest.
- **Paper 2** (`paper-2`): the deeper leaf for the log section, the inclusions section and the footer.
- **Ink** (`ink`): headings, body, the strong 2px rule that opens an index or table, the ghost button's hover fill, the plate's scrim colour.
- **Ink 2** (`ink-2`): definition values, the serif lead, FAQ answers, nav links at rest, island labels on the plot.
- **Muted** (`muted`): captions, notes, fare line, breadcrumbs, placeholders, footer text (≈6:1 on paper).
- **Rule** (`rule`): the hairline that divides entries, rows, sections and the header.
- **Rule Strong** (`rule-strong`): input borders, the accordion ring, separators (·, /), the dashed future route, the equator line.
- **On Photo** (`on-photo`): white for the H1, subtitle and plate data line over the scrim.

### Named Rules
**The Sighting Rule.** Vermilion marks a sighting or the one primary action. A vermilion element is either a dot beside a species, the active fix on the plot, or "Check availability"; nothing decorative, no headings, no rules.

**The Data Ink Rule.** If it is a datum — a position, a time, a day figure, a label, a link — it is set in ocean-deep. If it is prose, it is ink. Readers learn the code in one screen.

**The Tint Rule.** Tints are derived, not declared: `oklch(from var(--token) l c h / alpha)`. The only tonal fill is `ocean-tint` on the active row and the focused input; no other translucent surfaces exist.

## Typography

**Display Font:** Libre Caslon Display 400, upright only (with Iowan Old Style, Georgia, serif)
**Body Font:** Archivo variable 100–900, self-hosted WOFF2 latin + latin-ext subsets (with Helvetica Neue, Helvetica, Arial, sans-serif)
**Label/Mono Font:** none; data is Archivo with `font-variant-numeric: tabular-nums` on `body`

**Character:** A high-contrast transitional serif set large and never italic, against a plain grotesk that does the counting. The serif only speaks in titles, the entry lead and the vessel's big figures; everything measured is sans, tracked and tabular.

### Hierarchy
- **Display** (400, `--step-4` clamp(2.4rem, 1.8rem + 3vw, 4.5rem), 1.02): the single H1, white over the opening plate on desktop, ink below it on phones; max-width 16ch.
- **Headline** (400, `--step-3` clamp(2rem, 1.6rem + 1.8vw, 3rem), 1.08): section H2s ("Why the western route", "The log, day by day", "The vessel").
- **Title** (400, `--step-2` clamp(1.6rem, 1.4rem + 1vw, 2.2rem), 1.08): entry H3s, max-width 24ch; FAQ questions use the Lead size instead.
- **Lead** (400 serif, `--step-1` clamp(1.2rem, 1.1rem + 0.5vw, 1.45rem), 1.4): the entry's one-paragraph summary in ink-2, max-width 36ch; also the index title and FAQ questions.
- **Figure** (400 serif, `--step-2`, 1.0): the big numbers in the vessel spec table (100 guests, 1:16), followed by a muted sans unit.
- **Body** (400 sans, `--step-0` clamp(1rem, 0.96rem + 0.2vw, 1.0625rem), 1.6): paragraphs at max 68ch (60ch in lists and answers), `text-wrap: pretty`.
- **Dataline** (600 sans, 0.8125rem, 0.12em tracking, uppercase, tabular): captions, dt labels, index figures, nav links, breadcrumbs, the legend.
- **Label** (700 sans, 0.9375rem, 0.08em tracking, uppercase): the H4 headings inside an entry ("Programme", "Sightings to expect").
- **Control** (700 sans, 0.8125rem, 0.12em tracking, uppercase): buttons and arrow links.

### Named Rules
**The Upright Rule.** No italics. The serif is loaded in one style (400 upright) and the stylesheet never sets `font-style: italic`; emphasis is weight 700 in the sans or size in the serif.

**The Large-Serif Rule.** The serif never appears below `--step-1` (≈19px). Anything smaller is Archivo.

**The Tabular Rule.** `tabular-nums` is set once on `body` and inherited: coordinates, times, day figures and fares align without per-element overrides.

## Layout

A single centred column of max 82rem (`--max`) with a fluid gutter (`--gutter` clamp(1.25rem, 4vw, 3rem)). Sections are stacked leaves separated by a 1px `rule` and vertical padding `--space-l` (clamp(4rem, 8vw, 7rem)); inside a section the smaller rhythm `--space-s` (clamp(2.5rem, 5vw, 4rem)) separates head from body and entry from entry. Content stacks use 1rem–1.25rem gaps; rows in indexes, tables and lists are 0.55rem–0.8rem tall and divided by hairlines.

The page is a set of asymmetric two-column grids that collapse to one column on phones: the opening is `7fr 3fr` (plate / index) from 64rem; the log is `minmax(18rem, 4fr) 8fr` (sticky plot / entries) from 64rem, the plot column sticking at `top: 5.5rem` beneath the 4.25rem sticky header; highlights, vessel, FAQ and request are `5fr 7fr` or `1fr 1fr` from 60rem; an entry's body splits `5fr 7fr` from 48rem. The wildlife strip is the one horizontal element: a scroll-snapped track of 16–22rem plates that bleeds to the viewport edge and aligns to the column at 82rem.

Phones (<48rem): the opening plate drops its scrim and the title block moves below the photo in ink; nav links hide at <60rem and the header's button hides at <36rem, leaving the mark alone in the running head. No layout-only breakpoints exist beyond 36, 40, 48, 52, 60, 64 and 82rem.

## Elevation & Depth

Flat. There are no box shadows on any surface at rest or on hover; depth is conveyed by hairline rules, the two paper tones, and photographs sitting flat with a 3px corner. The only gradients are photo scrims: an ink-to-transparent gradient under a plate's data line (72% → 0) and the opening plate's bottom scrim (94% → 0 over 80% of the height) so the white H1 clears contrast. Text over a photo carries a soft text-shadow (0 1px 2px at 40–50% black, plus a wide 32px blur on the H1); it is legibility insurance, not a style.

### Shadow Vocabulary
- **Focus halo** (`box-shadow: 0 0 0 3px var(--ocean-tint)`): the focused quote input, paired with an ocean border and no outline.
- **Sighting ping** (`box-shadow: 0 0 0 .9rem oklch(from var(--vermilion) l c h / 0)` at the end of a 0.9s ease-out): the one authored moment, the dot beside each sighting rings once when its entry enters view.
- **Active nav underline** (`box-shadow: inset 0 -2px 0 var(--ink)`): the current page link in the running head.

### Named Rules
**The Paper Rule.** Nothing floats off the page. If a surface needs separating, give it a rule or the second paper tone, not a shadow.

## Shapes

Paper and print geometry: rectangles with a barely-there corner. Plates (photographs, the map card, the request form, the opening plate) use 3px; controls (buttons, inputs, index rows, the focus outline) use 2px. The only circles are marks: the 0.55rem sighting dot, the 0.75rem legend dot, the 1.9rem accordion ring, the plot's fixes (r=11 with an r=18 halo) and the ocean dots before vessel checks. Borders are 1px `rule` hairlines or 1.5px `ink`/`rule-strong` strokes (buttons, the request form, inputs on hover); an index or a table opens with a 2px ink rule, a quotation of ledger paper. Islands on the plot are ocean fills with a 1px paper stroke; the future track is dashed `4 5`, the completed track solid.

## Components

### Buttons
Ledger controls: tracked caps in a 1.5px frame, square-cornered, no shadow.
- **Shape:** near-square (2px radius), 1.5px solid `currentColor` border, padding 0.95em 1.5em, control type (13px / 700 / 0.12em / uppercase).
- **Primary:** vermilion fill and border, white text; the index's block button, the sticky plot's button and the form submit, plus a title-block button on phones and tablets only (`.open__cta` is hidden from 64rem, where the index carries the action). Hover: vermilion-deep.
- **Line (ghost):** transparent with an ink frame and ink text (the header's "Check availability"); hover inverts to ink fill, paper text. Transitions 0.2s on background, colour and border.
- **Arrow link** (`.link-arrow`): control type, no underline, a "→" that travels 0.3em on hover.
- **Focus:** 3px vermilion outline offset 3px, 2px radius, on every focusable element.

### Data line
The log's caption and the system's signature text style.
- **Style:** dataline type in ocean-deep, separators "·" in rule-strong, tabular figures; composed from data as DAY · LAT/LONG · TIME · SITE.
- **Plate variant:** absolutely positioned along a photograph's top edge, white on an ink scrim (0.9rem 1.1rem padding), separators at 55% white.
- **Behaviour:** the plot card mirrors the data line of whichever entry is in view.

### Index row
- **Style:** a two-column grid (2.6rem day figure in ocean-deep / title in 600 and a muted sighting line with a vermilion dot), 0.55rem vertical padding, a hairline beneath, 2px radius.
- **State:** hover and active fill with `ocean-tint` and indent 0.5rem (0.2s ease); active is driven by the entry currently in view.

### Cards / Containers
- **Corner Style:** 3px.
- **Background:** paper on the paper-2 log section (map card), paper for the request form.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px rule for the map card; 1.5px ink for the request form.
- **Internal Padding:** clamp(0.75rem, 1.5vw, 1.25rem) for the map card; clamp(1.25rem, 3vw, 2rem) for the form.

### Inputs / Fields
- **Style:** paper fill, 1px rule-strong border, 2px radius, body type, padding 0.7rem 0.8rem; labels above in control-size ocean-deep caps; number spinners removed.
- **Hover:** border ink-2.
- **Focus:** no outline; ocean border plus the 3px ocean-tint halo.
- **Error:** `:user-invalid` sets a vermilion border; no message styling exists yet.

### Navigation
- **Running head:** sticky paper bar, 1px rule beneath, 4.25rem min height, the operator's raster mark at 2.75rem (2.25rem on phones). Links are dataline caps in ink-2, vermilion-deep on hover, current page underlined by an inset 2px ink bar; a line button closes the row. Links hide below 60rem, the button below 36rem; there is no menu.
- **Breadcrumbs:** 13px muted, "/" separators in rule-strong, links in ocean-deep.
- **Footer (colophon):** paper-2, muted 13px, caps links in ink, photo credits in a two-column `details`.

### Log entry
The repeating unit of the page, an H3 with its proof.
- **Head:** data line, serif title (max 24ch), muted note (island · log note), 0.35rem apart.
- **Plate:** 16:9 photograph, 3px corner, plate data line along its top.
- **Body:** 5fr/7fr from 48rem — serif lead (36ch) and "Landing sites:" line left; "Programme" ordered list with ocean-deep tabular markers and the "Sightings to expect" grid (auto-fit 12rem columns, vermilion dot per species) right.
- **Divider:** entries separated by a 1px rule-strong and clamp(2.5rem, 5vw, 4rem) of padding.

### Position plot
A light chart in the sticky column: paper sea, ocean islands with paper strokes, an equator dashed `2 6` in rule-strong with a 10px caps label, island labels at 11px/600 caps in ink-2 with a 3px paper paint-order stroke. Fixes are paper circles with a 1.5px ink stroke and an 11px/800 day figure; the active or hovered fix fills vermilion with white text and shows its halo (28% active, 40% hover); segments are dashed rule-strong until done (solid ocean-deep) and vermilion at 2.5px when active. A legend line in dataline caps sits beneath. Forced-colours mode maps islands to CanvasText and fixes to Highlight.

### Spec table and checks
The vessel's particulars: a 2px ink opening rule, rows `minmax(6rem,1fr) 2fr` with hairlines, dt in dataline caps, dd carrying a serif figure then a muted unit. Checklists use a 0.55rem ocean dot before each row (outlined in rule-strong for the "Not included" list).

### Accordion (FAQ)
The question is an H3 wrapping an unstyled button with a 1.9rem rule-strong ring holding a plus; expanded rotates the ring 180° and collapses the vertical bar; the panel fades and rises 0.4rem via `@starting-style` and `transition-behavior: allow-discrete`; reduced motion keeps only a 0.2s fade.

## Do's and Don'ts

### Do:
- **Do** caption every photograph with a data line (plate variant on the image, or ocean-deep beneath a strip plate); a photo without position, time or subject is unfinished.
- **Do** keep all tokens as custom properties on `:root` in the single `src/styles.css`, and derive tints with `oklch(from var(--x) l c h / a)` rather than adding hex values.
- **Do** set figures in Archivo with the inherited `tabular-nums`; coordinates read as 0°16′S 91°26′W, times as 06:45, days as 02.
- **Do** open an index, a spec table or a FAQ list with a 2px ink rule and divide rows with 1px `rule`.
- **Do** hold WCAG AA on paper: small ocean text is ocean-deep (≈6.4:1), muted text ≈6:1, white text over photos sits on a scrim.
- **Do** keep the heading ladder intact — one H1, section H2s, entry/FAQ H3s, H4 labels inside an entry — the SEO checks and screen-reader outline depend on it.
- **Do** author at most one motion per entry, ease-out (`cubic-bezier(.2,.7,.2,1)`), and give `prefers-reduced-motion` a static or fade-only version.
- **Do** respect the Lighthouse 100 budget: self-hosted subset WOFF2, images in flow with `aspect-ratio`, no runtime dependencies.

### Don't:
- **Don't** put an eyebrow or kicker above a heading. The data line above an entry title is the log's record (day, position, time, site), not a category label; a line that carries no datum does not belong there.
- **Don't** number sections decoratively. The only figures above text are day numbers in the index, the plot and the data line, which are data.
- **Don't** use vermilion for anything but a sighting mark, the active fix and the primary action; never for headings, rules, icons or backgrounds.
- **Don't** set italics anywhere; the serif is upright-only and no italic face is loaded.
- **Don't** add gradients beyond a photo scrim, or box shadows on surfaces; separate with rules and the second paper tone.
- **Don't** revive the hero banner or a row of equal cards; the opening is a plate with its index beside it.
- **Don't** set the serif below `--step-1` or reading text below 16px.
- **Don't** add a dependency, a second stylesheet, or a font weight beyond Libre Caslon Display 400 and the Archivo variable axis.
