"use client";
import { useEffect, useState } from "react";
import { trialDaysLeft, type Payment } from "@/lib/budget";
import { askPersistence, hasSavedBudget, useBudget } from "@/lib/store";
import { AddSheet } from "@/components/AddSheet";
import { BudgetScreen, MonthScreen, MoreScreen, PaymentsScreen, Welcome, type Ym } from "@/components/screens";
import { IconBudget, IconList, IconMonth, IconMore, IconPlus } from "@/components/ui";

type Tab = "luna" | "plati" | "buget" | "mai-mult";
const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "luna", label: "Luna", icon: <IconMonth /> },
  { id: "plati", label: "Plăți", icon: <IconList /> },
  { id: "buget", label: "Buget", icon: <IconBudget /> },
  { id: "mai-mult", label: "Mai mult", icon: <IconMore /> },
];

export default function App() {
  const b = useBudget();
  const [tab, setTab] = useState<Tab>("luna");
  const [sheet, setSheet] = useState<{ editing?: Payment } | null>(null);
  const [locked, setLocked] = useState(false);
  const [welcome, setWelcome] = useState<boolean | null>(null);
  const d = new Date();
  const now: Ym = { y: d.getFullYear(), m: d.getMonth() + 1 };
  const [ym, setYm] = useState<Ym>(now);

  useEffect(() => {
    setWelcome(!hasSavedBudget());
    askPersistence();
    if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  if (!b || welcome === null) return <main className="app" />;
  if (welcome) return <main className="app"><Welcome onDone={() => setWelcome(false)} /></main>;

  // shortcut: unlocking needs the payment page, which waits for the company (PFA/SRL); until then the trial end only blocks adding
  const trialOver = trialDaysLeft(b) === 0;

  return (
    <>
      <main className="app">
        {trialOver && locked && (
          <p className="callout warn" role="status">
            Luna gratuită s-a terminat. Deblocarea costă o singură dată, fără abonament, și pornește în curând. Tot ce ai scris rămâne aici și poți descărca oricând din <b>Mai mult</b>.
          </p>
        )}
        {tab === "luna" && <MonthScreen b={b} ym={ym} setYm={setYm} now={now} />}
        {tab === "plati" && <PaymentsScreen b={b} ym={ym} setYm={setYm} now={now} onEdit={(p) => setSheet({ editing: p })} />}
        {tab === "buget" && <BudgetScreen b={b} />}
        {tab === "mai-mult" && <MoreScreen b={b} />}
      </main>

      <nav className="tabs" aria-label="Meniu">
        <div className="tabs-inner">
          {TABS.slice(0, 2).map((t) => <TabButton key={t.id} t={t} tab={tab} setTab={setTab} />)}
          <button className="add" aria-label="Adaugă plată" onClick={() => (trialOver ? setLocked(true) : setSheet({}))}><IconPlus /></button>
          {TABS.slice(2).map((t) => <TabButton key={t.id} t={t} tab={tab} setTab={setTab} />)}
        </div>
      </nav>

      {sheet && <AddSheet budget={b} editing={sheet.editing} onClose={() => setSheet(null)} />}
    </>
  );
}

function TabButton({ t, tab, setTab }: { t: (typeof TABS)[number]; tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <button className="tab" aria-current={tab === t.id ? "page" : undefined} onClick={() => { setTab(t.id); window.scrollTo(0, 0); }}>
      {t.icon}
      <span>{t.label}</span>
    </button>
  );
}
