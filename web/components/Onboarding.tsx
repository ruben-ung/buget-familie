"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  PAYS, fmt, fromAnswers, incomeTotal, newBudget, parseLei, yearlyPerMonth, essentialPerMonth,
  type Answers, type Goal, type Household, type PlanId,
} from "@/lib/budget";
import { update } from "@/lib/store";
import { Paywall } from "./Paywall";
import { Fill, IconCheck, IconPrev, Medal, calm, pop, shake } from "./ui";

const WHO: { id: Household; label: string; art: string }[] = [
  { id: "eu", label: "Doar eu", art: "portofel" },
  { id: "doi", label: "Noi doi", art: "cheie" },
  { id: "copii", label: "Noi doi și copiii", art: "ursulet" },
];
const GOALS: { id: Goal; label: string; art: string }[] = [
  { id: "unde", label: "Să știu unde se duc banii", art: "caiet" },
  { id: "economii", label: "Să pun bani deoparte", art: "borcan" },
  { id: "minus", label: "Să nu mai rămân pe minus la final de lună", art: "card" },
];
const STEPS = ["intro", "cine", "nume", "venit", "plati", "scop", "gata", "plan"] as const;

/** First run: a short questionnaire that shapes the budget, then the plan picker. Nothing is saved until the last tap. */
export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [who, setWho] = useState<Household | null>(null);
  const [names, setNames] = useState<[string, string]>(["", ""]);
  const [inc, setInc] = useState<[string, string, string]>(["", "", ""]);
  const [pays, setPays] = useState<string[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [plan, setPlan] = useState<PlanId>("anual");
  const [tried, setTried] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const couple = who !== null && who !== "eu";

  const errs: Record<string, string> = {
    cine: !who ? "Alege una dintre variante." : "",
    "ob-name-0": !names[0].trim() ? "Scrie-ți numele." : "",
    "ob-name-1": couple && !names[1].trim() ? "Scrie numele partenerului." : "",
    "ob-inc-0": parseLei(inc[0]) === null ? "Scrie salariul tău net pe lună, de exemplu 4500." : "",
    "ob-inc-1": couple && inc[1].trim() && parseLei(inc[1]) === null ? "Scrie un număr, de exemplu 3800, sau lasă gol." : "",
    "ob-extra": inc[2].trim() && parseLei(inc[2]) === null ? "Scrie un număr, de exemplu 300, sau lasă gol." : "",
    scop: !goal ? "Alege ce contează cel mai mult." : "",
  };
  const fieldsOf: Record<string, string[]> = {
    cine: ["cine"], nume: ["ob-name-0", "ob-name-1"], venit: ["ob-inc-0", "ob-inc-1", "ob-extra"], scop: ["scop"],
  };
  const err = (id: string) => (tried ? errs[id] : "");

  const answers = (): Answers => ({
    who: who ?? "eu", names, goal: goal ?? "unde", plan, pays,
    income: [parseLei(inc[0]) ?? 0, parseLei(inc[1]) ?? 0], extra: parseLei(inc[2]) ?? 0,
  });

  function go(d: number) {
    const name = STEPS[step];
    if (d > 0) {
      const bad = (fieldsOf[name] ?? []).filter((id) => errs[id]);
      if (bad.length) {
        setTried(true);
        const nodes = bad.map((id) => document.getElementById(id));
        shake(nodes);
        (nodes[0] as HTMLElement | null)?.focus();
        return;
      }
    }
    setTried(false);
    setDir(d);
    setStep((s) => Math.min(STEPS.length - 1, Math.max(0, s + d)));
    window.scrollTo(0, 0);
  }

  function start() {
    update((x) => fromAnswers(x, answers()));
    const done = () => { window.scrollTo(0, 0); onDone(); };
    if (calm()) return done();
    gsap.to(root.current, { opacity: 0, y: -16, filter: "blur(8px)", duration: 0.4, ease: "power2.in", onComplete: done });
  }

  const name = STEPS[step];
  if (name === "plan")
    return (
      <div ref={root}>
        <BackBar step={step} onBack={() => go(-1)} />
        <Paywall mode="trial" goal={goal ?? "unde"} plan={plan} onPlan={setPlan} onStart={start} />
      </div>
    );

  return (
    <div ref={root} className="ob">
      {step > 0 && <BackBar step={step} onBack={() => go(-1)} />}
      <Step key={step} dir={dir}>
        {name === "intro" && (
          <>
            <div className="hero-art"><Medal art="bloc" /><Medal art="cos" /><Medal art="borcan" /></div>
            <h1 className="title">Bugetul familiei, în lei</h1>
            <p className="lead">Vezi în fiecare zi cât v-a rămas luna asta. Răspunzi la câteva întrebări și bugetul se face singur, pe măsura voastră.</p>
            <p className="note">Durează cam un minut. Datele rămân doar pe telefonul tău.</p>
          </>
        )}

        {name === "cine" && (
          <>
            <h1 className="title">Cine ține bugetul?</h1>
            <p className="lead">Așa știm ce categorii să pregătim.</p>
            <Choices id="cine" items={WHO} isOn={(id) => who === id} onPick={(id) => setWho(id as Household)} error={err("cine")} />
          </>
        )}

        {name === "nume" && (
          <>
            <h1 className="title">Cum vă numiți?</h1>
            <p className="lead">{couple ? "La fiecare plată se vede cine a plătit." : "Doar ca să-ți vorbim pe nume."}</p>
            <Field id="ob-name-0" label="Numele tău" value={names[0]} error={err("ob-name-0")} auto="given-name"
              onChange={(v) => setNames([v, names[1]])} />
            {couple && (
              <Field id="ob-name-1" label="Numele partenerului" value={names[1]} error={err("ob-name-1")}
                onChange={(v) => setNames([names[0], v])} />
            )}
          </>
        )}

        {name === "venit" && (
          <>
            <h1 className="title">Cât intră pe lună?</h1>
            <p className="lead">Banii primiți în mână, după taxe. Din ei calculăm cât rămâne.</p>
            <Field id="ob-inc-0" label={couple ? `Salariul lui ${names[0].trim()}` : "Salariul tău net"} money value={inc[0]} placeholder="4500"
              error={err("ob-inc-0")} onChange={(v) => setInc([v, inc[1], inc[2]])} />
            {couple && (
              <Field id="ob-inc-1" label={`Salariul lui ${names[1].trim()} (dacă are)`} money value={inc[1]} placeholder="0"
                error={err("ob-inc-1")} onChange={(v) => setInc([inc[0], v, inc[2]])} />
            )}
            <Field id="ob-extra" label="Alte venituri (alocație, tichete, chirie primită)" money value={inc[2]} placeholder="0"
              error={err("ob-extra")} onChange={(v) => setInc([inc[0], inc[1], v])} />
          </>
        )}

        {name === "plati" && (
          <>
            <h1 className="title">Ce plătiți în fiecare lună?</h1>
            <p className="lead">Bifează tot ce se potrivește. Mâncarea, facturile și sănătatea sunt deja puse.</p>
            <Choices id="plati" multi items={PAYS} isOn={(id) => pays.includes(id)}
              onPick={(id) => setPays((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} />
          </>
        )}

        {name === "scop" && (
          <>
            <h1 className="title">Ce vrei să schimbi?</h1>
            <p className="lead">Alege ce contează cel mai mult acum.</p>
            <Choices id="scop" items={GOALS} isOn={(id) => goal === id} onPick={(id) => setGoal(id as Goal)} error={err("scop")} />
          </>
        )}

        {name === "gata" && <Summary a={answers()} />}
      </Step>

      <div className="ob-foot">
        <button className="btn primary" onClick={() => go(1)}>
          {name === "intro" ? "Hai să începem" : name === "gata" ? "Continuă" : "Mai departe"}
        </button>
      </div>
    </div>
  );
}

function BackBar({ step, onBack }: { step: number; onBack: () => void }) {
  return (
    <div className="ob-bar">
      <button className="iconbtn" onClick={onBack} aria-label="Înapoi"><IconPrev /></button>
      <div className="meter" role="progressbar" aria-label="Cât ai completat" aria-valuemin={0} aria-valuemax={STEPS.length - 1} aria-valuenow={step}>
        <Fill value={step / (STEPS.length - 1)} />
      </div>
    </div>
  );
}

/** One question slides in from the side it was reached from. */
function Step({ dir, children }: { dir: number; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(el.current, { x: 48 * dir, opacity: 0, filter: "blur(6px)", duration: 0.45, clearProps: "filter" })
      .from(el.current!.querySelectorAll(".title, .lead, .note, .field, .choice"), { y: 14, opacity: 0, duration: 0.45, stagger: 0.05 }, 0.08)
      .from(el.current!.querySelectorAll(".hero-art .medal"), { scale: 0.5, rotation: -25, opacity: 0, duration: 0.8, ease: "back.out(1.8)", stagger: 0.12 }, 0);
    gsap.to(el.current!.querySelectorAll(".hero-art .medal img"), { y: -4, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.4, delay: 1.2 });
  }, { scope: el });
  return <div ref={el} className="ob-step">{children}</div>;
}

function Field({ id, label, value, onChange, error, money, placeholder, auto }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error: string; money?: boolean; placeholder?: string; auto?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input id={id} className={money ? "input money num" : "input"} inputMode={money ? "decimal" : undefined} value={value}
        placeholder={placeholder} autoComplete={auto ?? "off"} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)} />
      {error && <span id={`${id}-err`} className="err" role="alert">{error}</span>}
    </label>
  );
}

function Choices({ id, items, isOn, onPick, multi, error }: {
  id: string; items: { id: string; label: string; art: string }[]; isOn: (id: string) => boolean; onPick: (id: string) => void; multi?: boolean; error?: string;
}) {
  return (
    <>
      <div id={id} tabIndex={-1} role={multi ? "group" : "radiogroup"} aria-label="Variante" className="choices">
        {items.map((it) => (
          <button key={it.id} type="button" className="choice" role={multi ? undefined : "radio"}
            aria-pressed={multi ? isOn(it.id) : undefined} aria-checked={multi ? undefined : isOn(it.id)}
            onClick={(e) => { pop(e.currentTarget.querySelector(".tick")); onPick(it.id); }}>
            <Medal art={it.art} />
            <span className="name">{it.label}</span>
            <span className={multi ? "tick box" : "tick"} aria-hidden="true">{isOn(it.id) && <IconCheck />}</span>
          </button>
        ))}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
    </>
  );
}

/** "Planul vostru e gata": a short build-up, then the numbers the questionnaire produced. */
function Summary({ a }: { a: Answers }) {
  const el = useRef<HTMLDivElement>(null);
  const b = fromAnswers(newBudget(), a);
  const income = incomeTotal(b);
  const planned = b.categories.reduce((s, c) => s + c.budget, 0);
  const rows = [
    { art: "portofel", name: "Intră pe lună", value: fmt(income) },
    { art: "cos", name: `Împărțit pe ${b.categories.length} categorii`, value: fmt(planned) },
    { art: "bloc", name: "Din care cheltuieli esențiale", value: fmt(essentialPerMonth(b)) },
    { art: "plic", name: "De pus deoparte pentru costurile anuale", value: `${fmt(Math.round(yearlyPerMonth(b)))} pe lună` },
  ];
  useGSAP(() => {
    if (calm()) return;
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".build li", { opacity: 0, x: -12, duration: 0.35, stagger: 0.45 })
      .from(".build .check", { scale: 0, duration: 0.35, ease: "back.out(3)", stagger: 0.45 }, 0.25)
      .from(".sum .row", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, ">-0.1")
      .from(".sum-foot", { opacity: 0, duration: 0.4 }, ">-0.2");
  }, { scope: el });
  return (
    <div ref={el}>
      <h1 className="title">Bugetul vostru e gata</h1>
      <ul className="build">
        {["Am pus categoriile potrivite", "Am potrivit sumele pe venitul vostru", "Am adăugat costurile de peste an"].map((t) => (
          <li key={t}><span className="check"><IconCheck /></span>{t}</li>
        ))}
      </ul>
      <ul className="list sum">
        {rows.map((r) => (
          <li key={r.name} className="row">
            <Medal art={r.art} />
            <div className="name">{r.name}</div>
            <div className="amount num">{r.value}</div>
          </li>
        ))}
      </ul>
      <p className="note sum-foot">Sumele sunt un punct de plecare. Le schimbi oricând în Buget.</p>
    </div>
  );
}
