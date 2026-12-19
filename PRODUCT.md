# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js on Vercel (the user's UNTIMED stack; free hosting; server routes only for payment and unlock). Installable PWA, so no App Store or Play Store. All budget data lives on the device (IndexedDB), and there are no user accounts.

## Users

Romanian couples and families: two incomes, often children, bank or IFN loans, monthly bills (întreținere, curent, gaz, internet). They are trying to see where the money goes each month and to stop getting caught out by yearly costs (RCA, ITP, property tax, Christmas). They log spending on the phone, right after paying, often in a shop.

## Product Purpose

A family budget in lei: set a monthly budget per category, note each payment in seconds, and see what is left this month. It sets aside money for yearly costs and builds an emergency fund. Success means the family logs spending for a whole month and ends that month knowing what is left.

## Positioning

Built for Romania, unlike generic trackers such as Spendee, sBudget and Just Expenses. Categories, yearly costs (RCA, ITP, rovinietă, impozite), meal vouchers and child allowance are already there. It shows who paid, for couples. Data never leaves the phone, and buyers choose monthly, yearly or a one-time lifetime unlock.

## Operating Context

- Logging happens on a phone, one-handed, right after paying (card, cash, tichete de masă, transfer).
- Review happens at the end of the month or before payday, often together as a couple.
- Sold alongside, and consistent with, the Excel version: `Bugetul-familiei-in-lei.xlsx` (built by `build_buget.py`). Export to that format is expected.

## Capabilities and Constraints

- **Monetisation (user decision, 2026-12-19):** a 30-day free trial with no card, then an App-Store-style plan picker: 9,99 lei/month, 59 lei/year (recommended), 99 lei lifetime. Prices live in `PLANS` in `web/lib/budget.ts`. First run is a short questionnaire (household, names, income, monthly payments, goal) that shapes the budget, then the plan picker.
- **Data:** local-only, with no accounts and no server copy of budget data, so there is no GDPR processing of finances. The risk is that data is lost if the phone is lost, so export and backup are required.
- **Payments:** need the user's company (PFA or SRL) before going live. Until then, run a waitlist.
- **Language:** Romanian only; all amounts are in lei.
- **Name:** undecided. "Bugetul familiei" is the working name.

## Evidence on Hand

- No users, reviews or testimonials yet. Do not invent any.
- Market check (2026-12-19): no paid Romanian lei-budget template was found. English budget spreadsheets sell for $8–15 on Etsy.

## Product Principles

1. Logging a payment must take under 10 seconds on a phone.
2. "What's left this month" is always the first answer the app gives.
3. The money stays private: nothing leaves the device unless the user exports it.
4. Speak like a Romanian household, not a bank: lei, întreținere, rate, tichete.
5. No surprise charges: nothing is billed automatically, and data stays readable and exportable after the trial.

## Accessibility & Inclusion

Visible text is at least 16px. Users range from students to older parents, so use large tap targets, high contrast and plain words.
