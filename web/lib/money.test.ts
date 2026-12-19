// Run: npm test  (node strips the types; no test framework needed)
import assert from "node:assert/strict";
import { newBudget, monthView, parseLei, trialDaysLeft, yearlyPerMonth, toCsv, type Payment } from "./budget.ts";

const b = newBudget(new Date(2027, 0, 1));
b.income = [5000, 4000];
const pay = (id: string, date: string, amount: number, categoryId: string, extra: Partial<Payment> = {}): Payment =>
  ({ id, date, amount, categoryId, note: "x", who: 0, method: "Card", ...extra });
b.payments = [
  pay("1", "2027-01-03", 312, "mancare"),
  pay("2", "2027-01-15", 188, "mancare"),
  pay("3", "2027-01-20", 210, "curent"),
  pay("4", "2027-02-02", 190, "curent"),
  pay("5", "2026-12-31", 999, "curent"),
  pay("6", "2027-01-31", 50, "sters-din-setari"),
  pay("7", "2027-01-10", 400, "mancare", { deletedAt: "2027-01-11" }),
];

const v = monthView(b, 2027, 1);
assert.equal(v.income, 9000);
assert.equal(v.spent, 760); // the deleted payment and other months are left out
assert.equal(v.left, 8240);
assert.equal(v.uncategorized, 50);
const food = v.byCategory.find((x) => x.cat.id === "mancare")!;
assert.equal(food.spent, 500);
const power = v.byCategory.find((x) => x.cat.id === "curent")!;
assert.equal(power.used, 1.05);
assert.equal(v.byCategory.find((x) => x.cat.id === "rate")!.used, 0); // 0 budget, 0 spent

assert.equal(parseLei("12,50"), 12.5);
assert.equal(parseLei("1.250"), 1250);
assert.equal(parseLei("1.250,75 lei"), 1250.75);
assert.equal(parseLei("7.5"), 7.5);
assert.equal(parseLei("0"), null);
assert.equal(parseLei("abc"), null);

assert.equal(yearlyPerMonth(b), 757.5);
assert.equal(trialDaysLeft(b, new Date(2027, 0, 1)), 30);
assert.equal(trialDaysLeft(b, new Date(2027, 0, 31)), 0);
assert.equal(trialDaysLeft(b, new Date(2027, 1, 20)), 0);

const csv = toCsv(b);
assert.ok(csv.includes('"03.01.2027"') && !csv.includes("400"));

console.log("budget tests ok");

// questionnaire: a single person with no car and no kids
{
  const { fromAnswers, newBudget: nb, incomeTotal } = await import("./budget.ts");
  const solo = fromAnswers(nb(), { who: "eu", names: ["Ana ", "Ion"], income: [4000, 3000], extra: 0, pays: ["chirie"], goal: "unde", plan: "anual" });
  assert.deepEqual(solo.people, ["Ana", ""]);
  assert.deepEqual(solo.income, [4000, 0]);
  assert.ok(!solo.categories.some((c) => ["benzina", "scoala", "copii", "intretinere"].includes(c.id)));
  assert.ok(solo.categories.some((c) => c.id === "chirie"));
  assert.ok(!solo.yearly.some((y) => ["rca", "rechizite"].includes(y.id)));
  assert.ok(solo.categories.reduce((s, c) => s + c.budget, 0) <= incomeTotal(solo), "budgets fit the income");
  const fam = fromAnswers(nb(), { who: "copii", names: ["A", "B"], income: [9000, 8000], extra: 300, pays: ["masina"], goal: "minus", plan: "viata" });
  assert.ok(fam.categories.some((c) => c.id === "scoala") && fam.yearly.some((y) => y.id === "rca"));
  assert.equal(incomeTotal(fam), 17300);
  console.log("questionnaire tests ok");
}
