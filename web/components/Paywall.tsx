"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PLANS, TRIAL_DAYS, type Goal, type PlanId } from "@/lib/budget";
import { Guilloche, Medal, calm, pop } from "./ui";

const HEADLINE: Record<Goal, string> = {
  unde: "Vezi unde se duc banii, în fiecare zi.",
  economii: "Pune bani deoparte fără să te mai gândești.",
  minus: "Ajungi la final de lună cu bani rămași.",
};

const PERKS = [
  { art: "portofel", text: "Știi oricând cât v-a rămas luna asta." },
  { art: "plic", text: "RCA-ul, impozitele și Crăciunul nu te mai prind nepregătit." },
  { art: "cheie", text: "Datele rămân doar pe telefonul tău. Fără cont, fără reclame." },
];

/**
 * App-store style plan picker.
 * trial: end of the questionnaire, starts the free month.
 * ended: the free month is over; payments are not live yet, so the choice is only remembered.
 * view: opened from Mai mult during the trial.
 */
export function Paywall({ mode, goal = "unde", plan, onPlan, onStart, onClose }: {
  mode: "trial" | "ended" | "view";
  goal?: Goal;
  plan: PlanId;
  onPlan: (p: PlanId) => void;
  onStart?: () => void;
  onClose?: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onClose) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden"; // the page under the overlay must not scroll with it
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [onClose]);

  useGSAP(() => {
    if (calm()) return;
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".band path", { drawSVG: 0, duration: 1.8, ease: "power2.inOut", stagger: 0.18 }, 0)
      .from(".pw-title", { y: 24, opacity: 0, filter: "blur(6px)", duration: 0.6, clearProps: "filter" }, 0.1)
      .from(".pw-perks .row", { x: -16, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.3)
      .from(".timeline li", { y: 12, opacity: 0, duration: 0.45, stagger: 0.1 }, 0.5)
      .from(".timeline .dot", { scale: 0, duration: 0.4, ease: "back.out(3)", stagger: 0.1 }, 0.6)
      .from(".plans .plan", { y: 16, opacity: 0, duration: 0.5, stagger: 0.07 }, 0.6)
      .from(".pw-foot > *", { y: 12, opacity: 0, duration: 0.45, stagger: 0.06 }, 0.8);
  }, { scope: root });

  return (
    <div ref={root} className={mode === "trial" ? "pw" : "pw overlay"} role={mode === "trial" ? undefined : "dialog"} aria-modal={mode === "trial" ? undefined : true} aria-labelledby="pw-title">
      <header className="head pw-head">
        <Guilloche />
        {onClose && (
          <button className="iconbtn pw-close" onClick={onClose} aria-label="Închide">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        )}
        <h1 id="pw-title" className="title pw-title">
          {mode === "ended" ? "Luna gratuită s-a terminat." : HEADLINE[goal]}
        </h1>
      </header>

      <ul className="list pw-perks">
        {PERKS.map((p) => (
          <li key={p.art} className="row" style={{ gridTemplateColumns: "56px 1fr" }}>
            <Medal art={p.art} />
            <div className="name">{p.text}</div>
          </li>
        ))}
      </ul>

      {mode !== "ended" && (
        <>
          <h2>Cum merge</h2>
          <ol className="timeline">
            <li><span className="dot" /><div><b>Azi</b><p>Ai acces la tot, gratuit, {TRIAL_DAYS} de zile.</p></div></li>
            <li><span className="dot" /><div><b>Ziua {TRIAL_DAYS - 5}</b><p>Îți arătăm în aplicație că se apropie finalul.</p></div></li>
            <li><span className="dot" /><div><b>Ziua {TRIAL_DAYS}</b><p>Alegi un plan. Dacă nu, tot ce ai scris rămâne la tine și îl poți descărca.</p></div></li>
          </ol>
        </>
      )}

      <h2 id="plans-label">Alege planul</h2>
      <div className="plans" role="radiogroup" aria-labelledby="plans-label">
        {PLANS.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={plan === p.id} className="plan"
            onClick={(e) => { pop(e.currentTarget.querySelector(".radio")); onPlan(p.id); }}>
            <span className="radio" aria-hidden="true" />
            <span className="plan-text">
              <span className="name">{p.name}{p.id === "anual" && <span className="tag">Recomandat</span>}</span>
              <span className="meta">{p.detail}</span>
            </span>
            <span className="amount num">{p.price}</span>
          </button>
        ))}
      </div>

      <div className="pw-foot">
        {mode === "trial" && <button className="btn primary" onClick={onStart}>Începe {TRIAL_DAYS} de zile gratuit</button>}
        {mode === "view" && <button className="btn primary" onClick={onClose}>Păstrează planul ales</button>}
        {mode === "ended" && <button className="btn primary" disabled>Plata online pornește în curând</button>}
        <p className="note">
          {mode === "ended"
            ? "Am ținut minte planul ales. Până atunci poți vedea și descărca tot ce ai scris, din Mai mult."
            : "Nu îți cerem cardul. Nu se plătește nimic automat."}
        </p>
      </div>
    </div>
  );
}
