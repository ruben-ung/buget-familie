---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# App shell: Bugetul familiei (PWA)

Mode: Operate. Phone-first, one-handed, Romanian, all amounts in lei. Build path: code-led (Operate surface).

Jobs: (1) see what is left this month, (2) log a payment in under 10 seconds, (3) check categories and budgets, (4) prepare yearly costs and the emergency fund, (5) export or back up. States: first run or empty month, over budget, trial days left, trial ended (paywall shown as a waitlist until the company exists), deleted payment (struck, not removed).

## Direction contract
THESIS: The household budget reads like Romanian money: each category is a banknote-engraved object in its denomination colour. It refuses the fintech default of blue-white cards with donut charts.
OWN-WORLD: Bone-white security paper; near-black ink. Category inks taken from the leu (1 leu green, 5 lei violet, 10 lei rose-red, 50 lei ochre-yellow, 100 lei blue, plus teal). Each category carries an intaglio-hatched illustration on a faint guilloche rosette. Rules are 1px, the guilloche band is the only ornament, and the components are standard web controls.
STORY: Open the app and see "Rămas luna asta", then tap Adaugă plată, pick an illustrated category, type the amount and save. The counter rolls down.
FIRST VIEWPORT: Top: the month name and a large "Rămas" figure in tabular numerals over a guilloche band. Below that, a horizontal bar of spent versus budget. Then the category list: an illustration, name, spent/budget and a thin bar in that category's ink. A bottom tab bar holds Luna, Plăți, Buget and Mai mult, with a central Adaugă plată button in the thumb zone.
FORM: The Romanian banknotes world (my top-ranked grounded candidate, chosen by the user as the illustrated direction), with the rolling-counter signature move kept from the assigned direction. Raises: state is a mark in a fixed cell (timetable rack); nothing disappears, it is struck through (ticket wallet); hierarchy by scale contrast (type specimen); the rest dims while the add sheet is open (title wall); 1px rules only (centre rail). seed:efb5235130cc9b0c
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
