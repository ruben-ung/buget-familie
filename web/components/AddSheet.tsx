"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { parseLei, today, type Budget, type Payment } from "@/lib/budget";
import { update, uid } from "@/lib/store";
import { Medal, calm, pop, shake } from "./ui";

const METHODS: Payment["method"][] = ["Card", "Cash", "Tichete", "Transfer"];

/** Bottom sheet for adding or editing one payment. The rest of the app dims behind it. */
export function AddSheet({ budget, editing, onClose }: { budget: Budget; editing?: Payment; onClose: () => void }) {
  const [amount, setAmount] = useState(editing ? String(editing.amount).replace(".", ",") : "");
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? "");
  const [who, setWho] = useState<0 | 1>(editing?.who ?? 0);
  const [method, setMethod] = useState<Payment["method"]>(editing?.method ?? "Card");
  const [date, setDate] = useState(editing?.date ?? today());
  const [note, setNote] = useState(editing?.note ?? "");
  const [tried, setTried] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);

  // most used categories first, so the usual ones sit under the thumb
  const cats = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of budget.payments) n.set(p.categoryId, (n.get(p.categoryId) ?? 0) + 1);
    return [...budget.categories].sort((a, b) => (n.get(b.id) ?? 0) - (n.get(a.id) ?? 0));
  }, [budget]);

  useGSAP(() => {
    if (calm()) return;
    gsap.from(".scrim", { opacity: 0, duration: 0.25, ease: "power2.out" });
    gsap.from(".sheet", { yPercent: 100, duration: 0.45, ease: "expo.out" });
    gsap.from(".sheet-inner > *", { y: 20, opacity: 0, duration: 0.45, ease: "power3.out", stagger: 0.04, delay: 0.12 });
  }, { scope: root });

  useEffect(() => {
    if (!editing) amountRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function close() {
    if (calm()) return onClose();
    gsap.to(root.current!.querySelector(".sheet"), { yPercent: 100, duration: 0.25, ease: "power2.in", onComplete: onClose });
    gsap.to(root.current!.querySelector(".scrim"), { opacity: 0, duration: 0.25 });
  }

  const value = parseLei(amount);
  const amountError = tried && value === null ? "Scrie suma, de exemplu 45 sau 45,50." : "";
  const catError = tried && !categoryId ? "Alege categoria." : "";

  function save(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (value === null || !categoryId || !date) {
      shake([value === null ? amountRef.current : null, !categoryId ? root.current!.querySelector(".catgrid") : null, !date ? document.getElementById("date") : null]);
      const first = value === null ? amountRef.current : !categoryId ? root.current!.querySelector<HTMLElement>(".catgrid") : document.getElementById("date");
      first?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
      if (first instanceof HTMLInputElement) first.focus({ preventScroll: true });
      return;
    }
    const p: Payment = { id: editing?.id ?? uid(), date, amount: value, categoryId, note: note.trim(), who, method };
    update((b) => ({
      ...b,
      payments: editing ? b.payments.map((x) => (x.id === p.id ? p : x)) : [...b.payments, p],
    }));
    close();
  }

  function strike() {
    if (!editing) return;
    update((b) => ({ ...b, payments: b.payments.map((x) => (x.id === editing.id ? { ...x, deletedAt: today() } : x)) }));
    close();
  }

  return (
    <div ref={root}>
      <div className="scrim" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <form className="sheet-inner" onSubmit={save} noValidate>
          <div className="grip" />
          <h2 id="sheet-title">{editing ? "Modifică plata" : "Adaugă plată"}</h2>

          <label className="field">
            <span>Cât ai plătit</span>
            <input
              id="amount" ref={amountRef} className="input money num" inputMode="decimal" autoComplete="off"
              placeholder="0 lei" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!!amountError}
            />
            {amountError && <p className="err">{amountError}</p>}
          </label>

          <fieldset className="field" style={{ border: 0, padding: 0, margin: "16px 0" }}>
            <legend style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Pe ce</legend>
            <div className="catgrid">
              {cats.map((c) => (
                <button type="button" key={c.id} className="catpick" aria-pressed={categoryId === c.id} onClick={(e) => { pop(e.currentTarget.querySelector(".medal")); setCategoryId(c.id); }}>
                  <Medal art={c.art} ink={c.ink} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
            {catError && <p className="err">{catError}</p>}
          </fieldset>

          {budget.people[1] && <div className="field">
            <span>Cine a plătit</span>
            <div className="chips">
              {budget.people.map((name, i) => (
                <button type="button" key={i} className="chip" aria-pressed={who === i} onClick={(e) => { pop(e.currentTarget); setWho(i as 0 | 1); }}>{name}</button>
              ))}
            </div>
          </div>}

          <div className="field">
            <span>Cum ai plătit</span>
            <div className="chips">
              {METHODS.map((m) => (
                <button type="button" key={m} className="chip" aria-pressed={method === m} onClick={(e) => { pop(e.currentTarget); setMethod(m); }}>
                  {m === "Tichete" ? "Tichete de masă" : m}
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Data</span>
            <input id="date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>

          <label className="field">
            <span>Ce ai cumpărat (dacă vrei)</span>
            <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="De exemplu: Lidl, cumpărături" />
          </label>

          <button className="btn primary" type="submit">{editing ? "Salvează" : "Adaugă plata"}</button>
          <div className="btnrow">
            <button type="button" className="btn" onClick={close}>Renunță</button>
            {editing && <button type="button" className="btn danger" onClick={strike}>Șterge plata</button>}
          </div>
          {editing && <p className="note">O plată ștearsă rămâne în listă, tăiată, ca să vadă amândoi ce s-a schimbat. Nu mai intră la socoteală.</p>}
        </form>
      </div>
    </div>
  );
}
