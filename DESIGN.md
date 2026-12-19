---
name: Bugetul familiei
description: A family budget in lei that reads like Romanian money.
colors:
  paper: "#f1eee6"
  sheet: "#f8f9f5"
  ink: "#15171a"
  ink-2: "#474b48"
  rule: "#d3d7cf"
  medal: "#f8f6f0"
  verde: "#3f7d34"
  violet: "#6a4a98"
  rosu: "#a3386e"
  ocru: "#9a7410"
  albastru: "#2c5b9a"
  turcoaz: "#1f7f79"
  over: "#b3261e"
  warn: "#8a5a00"
  action: "#15171a"
  on-action: "#f8f9f5"
typography:
  display:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(52px, 15vw, 76px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontFeature: "lnum"
  headline:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(34px, 9vw, 48px)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  amount-input:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
  body:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
rounded:
  bar: "4px"
  r: "10px"
  sheet: "20px"
  pill: "26px"
  full: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "32px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
    height: "52px"
    width: "100%"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
    height: "52px"
  button-danger:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.over}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
    height: "52px"
  button-add:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.full}"
    size: "64px"
  icon-button:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "44px"
  chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
    height: "44px"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.r}"
    padding: "10px 12px"
    height: "48px"
  input-money:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.amount-input}"
    rounded: "{rounded.r}"
    height: "64px"
  callout:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.r}"
    padding: "14px 16px"
  medal:
    backgroundColor: "{colors.medal}"
    rounded: "{rounded.full}"
    size: "56px"
  medal-big:
    backgroundColor: "{colors.medal}"
    rounded: "{rounded.full}"
    size: "140px"
---

# Design System: Bugetul familiei

## Overview

**Creative North Star: "The Leu Note"**

The household budget reads like Romanian money. The ground is bone security paper, text is near-black ink, and every category carries a banknote-intaglio engraving on a paper disc, ringed by a faint guilloche rosette printed in that category's denomination ink. The one ornament at page scale is a guilloche band (hypotrochoid curves in the 1 leu green, 5 lei violet and 100 lei blue) behind the month figure. Everything else is plain: standard web controls, 1px rules, one phone column.

Hierarchy comes from scale contrast, not from boxes. The "Rămas luna asta" figure is set huge and everything below it is a calm list. Nothing disappears: a deleted payment stays in the list, struck through. State is a mark in a fixed cell (filled red dot = over, ochre ring = close, empty = fine). The system refuses the fintech default of blue-white cards and donut charts.

Density is that of a ledger: rows of at least 72px separated by 1px rules, 16px side gutters, 32px between sections, and a bottom tab bar in the thumb zone.

**Key Characteristics:**
- Bone paper ground, near-black ink, the leu denomination inks as category colours.
- Raster intaglio engravings on paper medals; a guilloche band as the only page ornament.
- One phone column (max 560px), rows divided by 1px rules, no cards.
- A huge proportional-lining figure over the guilloche band; it rolls to its new value with GSAP.
- Light and dark schemes; in dark, the medal disc stays paper-coloured so the engravings keep their ground.

## Colors

A controlled banknote palette: neutral paper and ink carry the interface, and six denomination inks appear only as category identity.

### Primary
- **Banknote Ink** (action / ink): the one thing you press most (Adaugă plată, the primary button, the central add button) and all body text. The primary action is ink, not a colour.

### Secondary (category inks, from the leu notes)
- **1 Leu Green** (verde): category ink; a guilloche band stroke.
- **5 Lei Violet** (violet): category ink; a guilloche band stroke.
- **10 Lei Rose** (rosu): a magenta-rose category ink, deliberately kept clear of the over-budget red.
- **50 Lei Ochre** (ocru): category ink, darkened for text contrast; also the text selection colour.
- **100 Lei Blue** (albastru): category ink, a guilloche band stroke, and the focus ring (2px outline, 2px offset).
- **Teal** (turcoaz): the sixth category ink.

Each category ink appears in exactly two places: the thin 4px progress bar under the category row and the rosette behind its medal (35% opacity, 0.6 stroke).

### Tertiary (state)
- **Over-Budget Red** (over): over-budget figure, "peste cu" text, filled state mark, the meter when over, form errors, danger button text.
- **Near-Limit Ochre** (warn): the ring state mark and the warning callout border.

### Neutral
- **Bone Security Paper** (paper): page ground and the add sheet.
- **Raised Sheet** (sheet): inputs, chips, secondary buttons, callouts, icon buttons.
- **Secondary Ink** (ink-2): meta lines, labels, placeholders, struck text (8:1 on paper).
- **Hairline** (rule): every 1px rule and border, empty bar tracks, the sheet grip.
- **Medal Paper** (medal): the disc behind every engraving, in both schemes.

Dark scheme (`prefers-color-scheme: dark`) swaps paper to #121311, sheet to #1b1e1b, ink to #eceee8, ink-2 to #b4b9b1, rule to #2e332e, lightens every category and state ink, and keeps the medal light (#e2ddcf).

### Named Rules
**The Two Reds Rule.** The over-budget red (over) and the 10 lei rose (rosu) never merge. Red means over budget and nothing else; a category's ink must never read as an alarm.

**The Ink Is Identity Rule.** Category inks mark which category, never how it is doing. State is carried by the over/warn colours and the fixed-cell mark.

## Typography

**Display Font:** Schibsted Grotesk (with Segoe UI, system-ui, sans-serif)
**Body Font:** Schibsted Grotesk

**Character:** One confident news grotesk at every size, with latin-ext loaded for ă, â, î, ș, ț. Weight and scale make the hierarchy.

### Hierarchy
- **Display** (700, clamp 52–76px, line-height 1, -0.035em): the "Rămas" figure only. The "lei" unit beside it is 0.42em, weight 600, no tracking.
- **Headline** (700, clamp 34–48px, line-height 1.05, -0.03em, balanced wrap): onboarding and paywall titles.
- **Title** (700, 20px, -0.01em): section headings; the month name is 20px at 600. Day headings in the payment list are 17px with only the weekday capitalised.
- **Amount Input** (700, 32px, -0.02em): the amount field in the add sheet.
- **Lead** (400, 18px, ink-2, max 40ch): onboarding intro.
- **Body** (400, 17px, line-height 1.45): everything by default; row names and amounts at 600.
- **Label** (16px): meta lines, notes (max 60ch), field labels (600), tab labels, errors. The floor.

### Named Rules
**The 16px Floor Rule.** No visible text is smaller than 16px, at any role.

**The Proportional Figure Rule.** Amounts use proportional lining numerals (`lining-nums`), not `tnum`: Schibsted Grotesk's tabular figures space the thousands separator and decimal comma too wide. Columns of amounts align by right-aligning the cell instead.

## Layout

One phone column, `max-width: 560px`, centred, with 16px side gutters that grow to the safe-area insets. The page keeps 96px plus the bottom inset clear for the fixed tab bar. On desktop the same column sits centred on the paper; there is no wider layout.

Spacing rhythm: 8px between tight items, 12px row padding and column gap, 16px base gap, 32px above each section heading. List rows are a three-column grid (56px medal, flexible text, auto amount) at a minimum of 72px tall, separated by 1px rules with a rule above the first row. The category picker is an auto-fill grid of 92px minimum cells. Tap targets are at least 44px; primary buttons 52px; the add button 64px.

## Elevation & Depth

Flat by default: surfaces sit on paper, divided by 1px rules, never lifted into cards. Depth is reserved for the two things that float over the page.

### Shadow Vocabulary
- **Sheet lift** (`--lift-sheet`, light `0 -8px 32px rgb(0 0 0 / .18)`): the add sheet rising from the bottom, over `--scrim` that dims the rest.
- **Add button lift** (`--lift-add`): the central add button, raised 24px out of the tab bar.

The tab bar itself is paper at 94% with a 1px top rule; no blur.

### Named Rules
**The Only Two Lifts Rule.** Only the add sheet and the add button cast shadows. Lists, callouts, chips and inputs stay flat.

## Shapes

Round where the hand touches, square-cut where the ledger reads. Medals, the add button and icon buttons are full circles. Buttons and chips are pills (26px and 22px radii). Inputs, callouts and the selected category cell use a gentle 10px radius. The add sheet has 20px top corners. Progress bars are 8px tall with 4px ends (month meter) or 4px tall with 2px ends (category bars). Every border is 1px in the hairline colour; selection thickens it to 2px ink on chips.

## Components

### Buttons
- **Shape:** pill (26px), 52px tall, 12px 20px padding, weight 600.
- **Primary:** ink fill, paper text, full width. The one press-most action per screen.
- **Secondary:** raised sheet with a 1px hairline border.
- **Danger:** raised sheet, over-red text, border mixed 40% red into the hairline.
- **Disabled:** full-strength secondary ink with a dashed border, no opacity fade, so the label stays readable.
- **Pressed:** instant `scale(.96)` on buttons, chips, category picks and the add button.
- **Focus:** 2px 100 lei blue outline, 2px offset, on every focusable element.

### Add button
A 64px ink circle with a plus, centred in the tab bar and raised 22px into the thumb zone; carries the add-button lift.

### Chips
- **Style:** 44px tall pill (22px radius), raised sheet, 1px hairline border, optional 24px line icon.
- **State:** pressed thickens the border to 2px ink and sets weight 600 (padding drops 1px to hold size).

### Cards / Containers
There are no cards. The only boxed container is the **callout**: raised sheet, 1px hairline border, 10px radius, 14px 16px padding, used for setup prompts and warnings (warn border for storage problems).

### Inputs / Fields
- **Style:** raised sheet, 1px hairline border, 10px radius, 48px tall, 17px text; the amount field is 64px tall at 32px bold.
- **Focus:** the border turns ink; no glow.
- **Error:** 16px over-red text under the field.
- **Labels:** sit above the field, 16px weight 600.

### List rows
Medal, name and meta, amount on the right; 1px rules between. Category rows add a 4px bar in the category ink and the state mark (12px circle) after the remaining figure. A struck row draws a line through name and amount and drops them to secondary ink. Tappable rows tint 5% ink on press.

### Navigation
Fixed bottom tab bar: Luna, Plăți, (add), Buget, Mai mult on a five-column grid with an 84px centre. Tabs are 56px tall, 24px line icon over a 16px label in secondary ink; the current tab turns ink at weight 700. The month bar at top uses 44px circular icon buttons for previous and next month (35% opacity when disabled).

### Medal (signature)
The engraving on its paper disc: 56px in rows and the category picker, 140px for empty states, full-cell in the onboarding trio. The engraving fills 86% of the disc. When a category ink is known, a hypotrochoid rosette in that ink sits behind it.

### Guilloche band (signature)
Three hypotrochoid curves (0.55 stroke, 50% opacity, the band itself at 55%) in green, violet and blue, filling the month head behind the figure. Generated in code from the curve family printed on the leu notes; never a raster.

### Rolling counter (signature motion)
The "Rămas" figure rolls from the old value to the new one like a fuel-pump counter (GSAP, 0.9s, expo.out). The add sheet rises with GSAP (0.45s expo.out, scrim fades in 0.25s) and drops in 0.25s power2.in. With reduced motion, the figure jumps and the sheet appears and closes instantly.

### Questionnaire (first run)
One question per screen: a sticky bar with a 44px back button and a 6px progress meter, a headline, a lead, then ledger-style choice rows (56px medal, 18px label, a 28px tick: circle for one answer, rounded square for several; ticked = ink fill). The primary button sits in a fixed footer over a 1px rule. Steps slide in from the side they were reached from (48px, blur 6px, GSAP). The summary step ticks three green checks, then lists the computed figures as rows.
### Plan picker (paywall)
Guilloche head with a close button (except at the end of the questionnaire), the goal-specific headline, three perk rows, a "Cum merge" timeline (green dot for today, ink rings, 2px rule between), then plan rows: the one boxed control besides callouts (sheet fill, 10px radius, 2px ink border and a filled radio when chosen; "Recomandat" is a green pill). The button and the no-card line stay pinned at the bottom over a 1px rule.

## Do's and Don'ts

### Do:
- **Do** draw every category illustration as a raster banknote-intaglio engraving (hatched line, paper ground cut to transparent), shown on the medal disc; new ones come from generated sheets cut by `scripts_cut.py` into `web/public/ilustratii/`.
- **Do** colour a category only through its denomination ink, on its bar and rosette.
- **Do** keep the over-budget red (#b3261e) distinct from the 10 lei rose (#a3386e).
- **Do** keep a deleted payment in the list, struck through, in secondary ink.
- **Do** set amounts in proportional lining numerals and right-align them.
- **Do** separate content with 1px hairline rules.
- **Do** run all motion through GSAP and give every animation a `prefers-reduced-motion` path that skips it.
- **Do** keep visible text at 16px or larger and tap targets at 44px or larger.

### Don't:
- **Don't** set any visible text below 16px.
- **Don't** use Inter or Roboto.
- **Don't** use purple or blue gradients; the violet and blue inks are flat denomination colours, never gradients.
- **Don't** use glass, backdrop blur or glow.
- **Don't** add eyebrow or kicker labels above headings.
- **Don't** build 3-column icon card grids, or any cards for list content.
- **Don't** draw illustrations with CSS shapes or as flat vector art; the guilloche and rosettes are the only vector ornament.
- **Don't** add ornament beyond the guilloche band and the medal rosettes.
- **Don't** use `tnum` on amounts.
- **Don't** add shadows beyond the sheet lift and the add-button lift.
- **Don't** animate with CSS keyframes, Framer Motion or hand-rolled timelines.
