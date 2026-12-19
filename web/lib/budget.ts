// Pure budget model: types, starting data and the sums every screen reads. No React, no storage.

export type Ink = "verde" | "violet" | "rosu" | "ocru" | "albastru" | "turcoaz";

export type Category = {
  id: string;
  name: string;
  art: string; // file in /public/ilustratii, without .png
  ink: Ink;
  budget: number; // lei per month
  essential: boolean;
};

export type Payment = {
  id: string;
  date: string; // YYYY-MM-DD, the device's local day
  amount: number; // lei
  categoryId: string;
  note: string;
  who: 0 | 1;
  method: "Card" | "Cash" | "Tichete" | "Transfer";
  deletedAt?: string; // struck through, never removed
};

export type Yearly = { id: string; name: string; amount: number; month: number };

export type Budget = {
  version: 1;
  people: [string, string];
  income: number[]; // monthly net income per person
  extraIncome: { name: string; amount: number }[];
  categories: Category[];
  payments: Payment[];
  yearly: Yearly[];
  emergency: { months: number; saved: number };
  firstOpen: string; // ISO date, starts the free month
  plan?: PlanId; // chosen on the paywall; nothing is charged until payments go live
  goal?: Goal;
};

export type PlanId = "lunar" | "anual" | "viata";
export type Goal = "unde" | "economii" | "minus";

// shortcut: prices live here only; when payments go live (needs PFA/SRL) the checkout must read the same table
export const PLANS: { id: PlanId; name: string; price: string; detail: string }[] = [
  { id: "anual", name: "Anual", price: "59 lei pe an", detail: "4,92 lei pe lună" },
  { id: "lunar", name: "Lunar", price: "9,99 lei pe lună", detail: "Te oprești când vrei" },
  { id: "viata", name: "Pe viață", price: "99 lei o singură dată", detail: "Fără abonament" },
];

export const ART = [
  "bloc", "cheie", "aragaz", "radiator", "bec", "robinet", "router", "cos", "livrare", "masina", "autobuz", "ghiozdan",
  "ursulet", "medicamente", "card", "haine", "foarfeca", "casti", "curatenie", "chitara", "cadou",
  "borcan", "plic", "caiet", "portofel", "adidasi",
] as const;

const c = (id: string, name: string, art: string, ink: Ink, budget: number, essential = false): Category =>
  ({ id, name, art, ink, budget, essential });

// Same categories as the Excel version (Bugetul-familiei-in-lei.xlsx), so both products tell one story.
export const DEFAULT_CATEGORIES: Category[] = [
  c("chirie", "Chirie sau rată la casă", "cheie", "rosu", 2000, true),
  c("intretinere", "Întreținere", "bloc", "rosu", 350, true),
  c("curent", "Curent", "bec", "ocru", 200, true),
  c("gaz", "Gaz și căldură", "aragaz", "violet", 300, true),
  c("apa", "Apă", "robinet", "albastru", 80, true),
  c("internet", "Internet, TV, telefon", "router", "turcoaz", 120, true),
  c("mancare", "Cumpărături de mâncare", "cos", "verde", 1800, true),
  c("oras", "Mâncat în oraș și livrări", "livrare", "turcoaz", 300),
  c("benzina", "Benzină sau motorină", "masina", "albastru", 600, true),
  c("transport", "Transport în comun, taxi", "autobuz", "rosu", 100),
  c("scoala", "Grădiniță, școală, meditații", "ghiozdan", "turcoaz", 400, true),
  c("copii", "Haine și jucării pentru copii", "ursulet", "ocru", 200),
  c("sanatate", "Medicamente și doctor", "medicamente", "violet", 150, true),
  c("rate", "Rate la bancă sau IFN", "card", "albastru", 0, true),
  c("haine", "Haine și încălțăminte", "haine", "rosu", 200),
  c("ingrijire", "Frizer și cosmetice", "foarfeca", "violet", 150),
  c("abonamente", "Abonamente (Netflix, Spotify, sală)", "casti", "turcoaz", 100),
  c("casa", "Produse pentru casă", "curatenie", "verde", 200),
  c("iesiri", "Ieșiri și hobby-uri", "chitara", "ocru", 300),
  c("cadouri", "Cadouri, nunți, botezuri", "cadou", "rosu", 150),
  c("urgenta", "Fond de urgență", "borcan", "verde", 500),
  c("altele", "Altele", "caiet", "turcoaz", 200),
];

export const DEFAULT_YEARLY: Yearly[] = [
  { id: "rca", name: "RCA", amount: 1500, month: 3 },
  { id: "itp", name: "ITP", amount: 200, month: 3 },
  { id: "rovinieta", name: "Rovinietă", amount: 140, month: 1 },
  { id: "impozit-casa", name: "Impozit pe casă", amount: 400, month: 3 },
  { id: "impozit-masina", name: "Impozit pe mașină", amount: 300, month: 3 },
  { id: "pad", name: "Asigurarea locuinței", amount: 250, month: 6 },
  { id: "craciun", name: "Cadouri de Crăciun", amount: 1200, month: 12 },
  { id: "paste", name: "Paște", amount: 500, month: 4 },
  { id: "vacanta", name: "Vacanța de vară", amount: 4000, month: 7 },
  { id: "rechizite", name: "Început de școală", amount: 600, month: 9 },
];

export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function newBudget(now = new Date()): Budget {
  return {
    version: 1,
    people: ["Eu", "Partenerul"],
    income: [0, 0],
    extraIncome: [],
    categories: DEFAULT_CATEGORIES.map((x) => ({ ...x })),
    payments: [],
    yearly: DEFAULT_YEARLY.map((x) => ({ ...x })),
    emergency: { months: 6, saved: 0 },
    firstOpen: today(now),
  };
}

/** "2027-01" style key for a month. */
export const monthKey = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`;

export const live = (p: Payment) => !p.deletedAt;

export function paymentsIn(b: Budget, y: number, m: number): Payment[] {
  const k = monthKey(y, m);
  return b.payments.filter((p) => p.date.startsWith(k));
}

export function incomeTotal(b: Budget): number {
  return b.income.reduce((s, x) => s + (x || 0), 0) + b.extraIncome.reduce((s, x) => s + (x.amount || 0), 0);
}

export function yearlyPerMonth(b: Budget): number {
  return b.yearly.reduce((s, x) => s + (x.amount || 0), 0) / 12;
}

export type MonthView = {
  income: number;
  spent: number;
  left: number;
  planned: number;
  byCategory: { cat: Category; spent: number; left: number; used: number }[];
  uncategorized: number;
};

export function monthView(b: Budget, y: number, m: number): MonthView {
  const ps = paymentsIn(b, y, m).filter(live);
  const spentBy = new Map<string, number>();
  for (const p of ps) spentBy.set(p.categoryId, (spentBy.get(p.categoryId) ?? 0) + p.amount);
  const byCategory = b.categories.map((cat) => {
    const spent = round(spentBy.get(cat.id) ?? 0);
    return { cat, spent, left: round(cat.budget - spent), used: cat.budget > 0 ? spent / cat.budget : spent > 0 ? Infinity : 0 };
  });
  const known = new Set(b.categories.map((x) => x.id));
  const uncategorized = round(ps.filter((p) => !known.has(p.categoryId)).reduce((s, p) => s + p.amount, 0));
  const spent = round(ps.reduce((s, p) => s + p.amount, 0));
  const income = round(incomeTotal(b));
  return {
    income,
    spent,
    left: round(income - spent),
    planned: round(b.categories.reduce((s, x) => s + x.budget, 0)),
    byCategory,
    uncategorized,
  };
}

export function essentialPerMonth(b: Budget): number {
  return b.categories.filter((x) => x.essential).reduce((s, x) => s + x.budget, 0);
}

export const TRIAL_DAYS = 30;

export function trialDaysLeft(b: Budget, now = new Date()): number {
  const start = new Date(b.firstOpen + "T00:00:00");
  const used = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
  return Math.max(0, TRIAL_DAYS - used);
}

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}

const whole = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt = (n: number) => `${(Number.isInteger(round(n)) ? whole : cents).format(n)} lei`;

/** Reads "12,50" or "12.50" or "1.250" as typed on a Romanian keyboard. */
export function parseLei(s: string): number | null {
  const t = s.trim().replace(/\s|lei/gi, "");
  if (!t) return null;
  // a single comma is the decimal mark; dots are thousands unless they look like decimals
  let n: string;
  if (t.includes(",")) n = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) n = t.replace(/\./g, "");
  else n = t;
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? round(v) : null;
}

export const MONTHS = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];

export function toCsv(b: Budget): string {
  const cat = new Map(b.categories.map((x) => [x.id, x.name]));
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["Data", "Ce ai cumpărat", "Categorie", "Sumă", "Cine a plătit", "Cum ai plătit"].map(q).join(";")];
  for (const p of b.payments.filter(live).sort((a, c2) => a.date.localeCompare(c2.date))) {
    const [y, m, d] = p.date.split("-");
    rows.push([q(`${d}.${m}.${y}`), q(p.note), q(cat.get(p.categoryId) ?? "Fără categorie"), String(p.amount).replace(".", ","), q(b.people[p.who]), q(p.method)].join(";"));
  }
  return "﻿" + rows.join("\r\n"); // BOM + semicolons: Excel in Romanian opens it with diacritics and columns intact
}

/* ---------- first-run questionnaire ---------- */

export type Household = "eu" | "doi" | "copii";
export type Answers = {
  who: Household;
  names: [string, string];
  income: [number, number];
  extra: number; // alocație, tichete, chirie primită
  pays: string[]; // ids from PAYS
  goal: Goal;
  plan: PlanId;
};

/** What the household pays for; anything left unticked drops its categories and yearly costs. */
export const PAYS: { id: string; label: string; art: string; cats: string[]; yearly?: string[] }[] = [
  { id: "chirie", label: "Chirie sau rată la casă", art: "cheie", cats: ["chirie"] },
  { id: "bloc", label: "Întreținere la bloc", art: "bloc", cats: ["intretinere"] },
  { id: "masina", label: "Mașină", art: "masina", cats: ["benzina"], yearly: ["rca", "itp", "rovinieta", "impozit-masina"] },
  { id: "credit", label: "Credit la bancă sau IFN", art: "card", cats: ["rate"] },
  { id: "transport", label: "Transport în comun, taxi", art: "autobuz", cats: ["transport"] },
  { id: "abonamente", label: "Abonamente (Netflix, sală)", art: "casti", cats: ["abonamente"] },
];

export function fromAnswers(x: Budget, a: Answers, now = new Date()): Budget {
  const couple = a.who !== "eu";
  const dropCats = new Set<string>();
  const dropYearly = new Set<string>();
  for (const p of PAYS) if (!a.pays.includes(p.id)) { p.cats.forEach((id) => dropCats.add(id)); p.yearly?.forEach((id) => dropYearly.add(id)); }
  if (a.who !== "copii") { dropCats.add("scoala"); dropCats.add("copii"); dropYearly.add("rechizite"); }

  const income = [a.income[0], couple ? a.income[1] : 0];
  const total = income[0] + income[1] + a.extra;
  const kept = x.categories.filter((c) => !dropCats.has(c.id));
  const planned = kept.reduce((s, c) => s + c.budget, 0);
  // the starter budgets assume two incomes; shrink them to fit what this household earns
  const k = total > 0 && planned > total ? total / planned : 1;
  return {
    ...x,
    people: [a.names[0].trim(), couple ? a.names[1].trim() : ""],
    income,
    extraIncome: a.extra > 0 ? [{ name: "Alte venituri", amount: a.extra }] : [],
    categories: kept.map((c) => ({ ...c, budget: Math.floor((c.budget * k) / 10) * 10 })),
    yearly: x.yearly.filter((y) => !dropYearly.has(y.id)),
    firstOpen: today(now),
    plan: a.plan,
    goal: a.goal,
  };
}
