"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { trialDaysLeft, type Payment } from "@/lib/budget";
import { askPersistence, hasSavedBudget, useBudget } from "@/lib/store";
import { AddSheet } from "@/components/AddSheet";
import { BudgetScreen, MonthScreen, MoreScreen, PaymentsScreen, type Ym } from "@/components/screens";
import { Onboarding } from "@/components/Onboarding";
import { Paywall } from "@/components/Paywall";
import { update } from "@/lib/store";
import { IconBudget, IconList, IconMonth, IconMore, IconPlus, Reveal, calm, pop } from "@/components/ui";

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
  const [paywall, setPaywall] = useState(false);
  const [welcome, setWelcome] = useState<boolean | null>(null);
  const d = new Date();
  const now: Ym = { y: d.getFullYear(), m: d.getMonth() + 1 };
  const [ym, setYm] = useState<Ym>(now);
  const nav = useRef<HTMLElement>(null);

  // tab bar rises in once the app itself appears (after the first-run screen)
  useGSAP(() => {
    if (welcome === false && nav.current && !calm())
      gsap.from(nav.current, { yPercent: 110, duration: 0.6, ease: "expo.out", delay: 0.15 });
  }, { dependencies: [welcome] });

  useEffect(() => {
    setWelcome(!hasSavedBudget());
    askPersistence();
    if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  if (!b || welcome === null) return <main className="app" />;
  if (welcome) return <main className="app"><Onboarding onDone={() => setWelcome(false)} /></main>;

  // shortcut: unlocking needs the payment page, which waits for the company (PFA/SRL); until then the trial end only blocks adding
  const trialOver = trialDaysLeft(b) === 0;
  const openPlans = () => setPaywall(true);

  return (
    <>
      <main className="app">
        <Reveal key={tab + (tab === "luna" || tab === "plati" ? `${ym.y}-${ym.m}` : "")}>
          {tab === "luna" && <MonthScreen b={b} ym={ym} setYm={setYm} now={now} onPlans={openPlans} />}
          {tab === "plati" && <PaymentsScreen b={b} ym={ym} setYm={setYm} now={now} onEdit={(p) => setSheet({ editing: p })} />}
          {tab === "buget" && <BudgetScreen b={b} />}
          {tab === "mai-mult" && <MoreScreen b={b} onPlans={openPlans} />}
        </Reveal>
      </main>

      <nav ref={nav} className="tabs" aria-label="Meniu">
        <div className="tabs-inner">
          {TABS.slice(0, 2).map((t) => <TabButton key={t.id} t={t} tab={tab} setTab={setTab} />)}
          <button className="add" aria-label="Adaugă plată" onClick={(e) => { pop(e.currentTarget); if (trialOver) setPaywall(true); else setSheet({}); }}><IconPlus /></button>
          {TABS.slice(2).map((t) => <TabButton key={t.id} t={t} tab={tab} setTab={setTab} />)}
        </div>
      </nav>

      {paywall && (
        <Paywall mode={trialOver ? "ended" : "view"} goal={b.goal} plan={b.plan ?? "anual"}
          onPlan={(p) => update((x) => ({ ...x, plan: p }))} onClose={() => setPaywall(false)} />
      )}
      {sheet && <AddSheet budget={b} editing={sheet.editing} onClose={() => setSheet(null)} />}
    </>
  );
}

function TabButton({ t, tab, setTab }: { t: (typeof TABS)[number]; tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <button className="tab" aria-current={tab === t.id ? "page" : undefined} onClick={(e) => { pop(e.currentTarget.querySelector("svg")); if (t.id !== tab) { setTab(t.id); window.scrollTo(0, 0); } }}>
      {t.icon}
      <span>{t.label}</span>
    </button>
  );
}
