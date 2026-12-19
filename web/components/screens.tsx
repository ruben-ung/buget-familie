"use client";
import { useRef, useState } from "react";
import {
  ART, MONTHS, essentialPerMonth, fmt, incomeTotal, monthKey, monthView, parseLei, round, toCsv, trialDaysLeft,
  yearlyPerMonth, type Budget, type Category, type Ink, type Payment,
} from "@/lib/budget";
import { replaceAll, storageProblem, uid, update } from "@/lib/store";
import { Counter, Guilloche, IconCheck, IconNext, IconPrev, Medal, inkVar } from "./ui";

export type Ym = { y: number; m: number };

/* ---------------- shared bits ---------------- */

function MonthBar({ ym, setYm, now }: { ym: Ym; setYm: (v: Ym) => void; now: Ym }) {
  const step = (d: number) => {
    const t = ym.y * 12 + (ym.m - 1) + d;
    setYm({ y: Math.floor(t / 12), m: (t % 12) + 1 });
  };
  const atNow = ym.y === now.y && ym.m === now.m;
  return (
    <div className="monthbar">
      <button className="iconbtn" onClick={() => step(-1)} aria-label="Luna trecută"><IconPrev /></button>
      <h1>{MONTHS[ym.m - 1]} {ym.y}</h1>
      <button className="iconbtn" onClick={() => step(1)} disabled={atNow} aria-label="Luna următoare"><IconNext /></button>
    </div>
  );
}

/** Lei input that keeps what the person typed until they leave the field. */
function MoneyField({ id, value, onCommit, label }: { id: string; value: number; onCommit: (n: number) => void; label: string }) {
  const [text, setText] = useState(value ? String(value).replace(".", ",") : "");
  const [bad, setBad] = useState(false);
  return (
    <>
      <input
        id={id} aria-label={label} className="input small num" inputMode="decimal" value={text} placeholder="0"
        aria-invalid={bad}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text.trim() === "" || text.trim() === "0") { setBad(false); return onCommit(0); }
          const n = parseLei(text);
          setBad(n === null);
          if (n !== null) onCommit(n);
        }}
      />
      {bad && <span className="err">Scrie un număr, de exemplu 350.</span>}
    </>
  );
}

const usedState = (used: number) => (used > 1 ? "over" : used >= 0.85 ? "near" : "");

/* ---------------- Luna ---------------- */

export function MonthScreen({ b, ym, setYm, now }: { b: Budget; ym: Ym; setYm: (v: Ym) => void; now: Ym }) {
  const v = monthView(b, ym.y, ym.m);
  const isNow = ym.y === now.y && ym.m === now.m;
  const rows = v.byCategory
    .filter((r) => r.spent > 0 || r.cat.budget > 0)
    .sort((a, c) => c.spent - a.spent || c.cat.budget - a.cat.budget);
  const anyPayment = v.spent > 0 || b.payments.some((p) => p.date.startsWith(monthKey(ym.y, ym.m)));
  const upcoming = b.yearly.filter((x) => x.amount > 0 && [ym.m % 12 + 1, (ym.m + 1) % 12 + 1].includes(x.month));
  const target = essentialPerMonth(b) * b.emergency.months;
  const fill = v.income > 0 ? Math.min(v.spent / v.income, 1) : 0;

  return (
    <>
      <header className="head">
        <Guilloche />
        <MonthBar ym={ym} setYm={setYm} now={now} />
        <p className="left-label">{isNow ? "Rămas luna asta" : `Rămas în ${MONTHS[ym.m - 1].toLowerCase()}`}</p>
        <p className={`left-figure${v.left < 0 ? " neg" : ""}`}>
          <Counter value={v.left} /><span className="unit">lei</span>
        </p>
        <p className="left-sub num">Venit {fmt(v.income)} · cheltuit {fmt(v.spent)}</p>
        <div className={`meter${v.spent > v.income && v.income > 0 ? " over" : ""}`} role="img" aria-label={`Ai cheltuit ${Math.round(fill * 100)}% din venit`}>
          <span style={{ transform: `scaleX(${fill})` }} />
        </div>
      </header>

      {storageProblem() && <p className="callout warn">Telefonul nu lasă aplicația să salveze. Ieși din modul privat al browserului, altfel plățile se pierd la închidere.</p>}
      {v.income === 0 && <p className="callout">Scrie venitul vostru în <b>Buget</b> ca să vezi cât rămâne.</p>}

      {!anyPayment && (
        <div className="empty">
          <Medal art="caiet" size="big" />
          <p>Nicio plată în {MONTHS[ym.m - 1].toLowerCase()}. Apasă butonul negru de jos imediat după ce plătești ceva.</p>
        </div>
      )}

      <h2>Pe categorii</h2>
      <ul className="list">
        {rows.map(({ cat, spent, left, used }) => (
          <li key={cat.id} className="row cat">
            <Medal art={cat.art} ink={cat.ink} />
            <div>
              <div className="line">
                <div className="name">{cat.name}</div>
                <div className="amount num">
                  {left < 0 ? <span className="over-text">peste cu {fmt(-left)}</span> : <>rămân {fmt(left)}</>}
                  <span className={`mark ${usedState(used)}`} aria-label={used > 1 ? "peste buget" : used >= 0.85 ? "aproape de buget" : undefined} />
                </div>
              </div>
              <div className="meta num">{fmt(spent)} din {fmt(cat.budget)}</div>
              <div className="bar"><span style={{ width: `${Math.min(used, 1) * 100}%`, background: used > 1 ? "var(--over)" : inkVar(cat) }} /></div>
            </div>
          </li>
        ))}
        {v.uncategorized > 0 && (
          <li className="row">
            <Medal art="plic" />
            <div><div className="name">Fără categorie</div><div className="meta">Plăți dintr-o categorie care nu mai există</div></div>
            <div className="amount num">{fmt(v.uncategorized)}</div>
          </li>
        )}
      </ul>

      <h2>Costurile de peste an</h2>
      <p className="note num">Pune deoparte <b>{fmt(Math.round(yearlyPerMonth(b)))}</b> pe lună și nu te mai prinde nepregătit RCA-ul sau Crăciunul.</p>
      {upcoming.length > 0 && (
        <ul className="list">
          {upcoming.map((x) => (
            <li key={x.id} className="row">
              <Medal art="plic" />
              <div><div className="name">{x.name}</div><div className="meta">în {MONTHS[x.month - 1].toLowerCase()}</div></div>
              <div className="amount num">{fmt(x.amount)}</div>
            </li>
          ))}
        </ul>
      )}

      <h2>Fondul de urgență</h2>
      <div className="row" style={{ borderTop: "1px solid var(--rule)" }}>
        <Medal art="borcan" />
        <div>
          <div className="name num">{fmt(b.emergency.saved)} din {fmt(target)}</div>
          <div className="meta">{b.emergency.months} luni de cheltuieli esențiale</div>
          <div className="bar"><span style={{ width: `${target ? Math.min(b.emergency.saved / target, 1) * 100 : 0}%`, background: "var(--verde)" }} /></div>
        </div>
        <div className="amount num">{target ? Math.round((b.emergency.saved / target) * 100) : 0}%</div>
      </div>
    </>
  );
}

/* ---------------- Plăți ---------------- */

export function PaymentsScreen({ b, ym, setYm, now, onEdit }: { b: Budget; ym: Ym; setYm: (v: Ym) => void; now: Ym; onEdit: (p: Payment) => void }) {
  const cats = new Map(b.categories.map((c) => [c.id, c]));
  const list = b.payments.filter((p) => p.date.startsWith(monthKey(ym.y, ym.m))).sort((a, c) => c.date.localeCompare(a.date));
  const days = [...new Set(list.map((p) => p.date))];
  const dayLabel = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
      <header className="head"><MonthBar ym={ym} setYm={setYm} now={now} /></header>
      {list.length === 0 && (
        <div className="empty"><Medal art="portofel" size="big" /><p>Nicio plată în luna asta.</p></div>
      )}
      {days.map((d) => (
        <section key={d}>
          <h2 className="day">{dayLabel(d)}</h2>
          <ul className="list">
            {list.filter((p) => p.date === d).map((p) => {
              const c = cats.get(p.categoryId);
              return (
                <li key={p.id} className={`row tap${p.deletedAt ? " struck" : ""}`} onClick={() => !p.deletedAt && onEdit(p)}
                  role={p.deletedAt ? undefined : "button"} tabIndex={p.deletedAt ? undefined : 0}
                  onKeyDown={(e) => e.key === "Enter" && !p.deletedAt && onEdit(p)}>
                  <Medal art={c?.art ?? "plic"} ink={c?.ink} />
                  <div>
                    <div className="name">{p.note || c?.name || "Fără categorie"}</div>
                    <div className="meta">
                      {p.note ? (c?.name ?? "Fără categorie") + " · " : ""}{b.people[p.who]} · {p.method === "Tichete" ? "tichete de masă" : p.method.toLowerCase()}
                      {p.deletedAt && " · ștearsă"}
                    </div>
                  </div>
                  <div className="amount num">{fmt(p.amount)}</div>
                </li>
              );
            })}
          </ul>
          {list.some((p) => p.date === d && p.deletedAt) && (
            <div className="btnrow">
              {list.filter((p) => p.date === d && p.deletedAt).map((p) => (
                <button key={p.id} className="btn" onClick={() => update((x) => ({ ...x, payments: x.payments.map((q) => (q.id === p.id ? { ...q, deletedAt: undefined } : q)) }))}>
                  Pune înapoi {fmt(p.amount)}
                </button>
              ))}
            </div>
          )}
        </section>
      ))}
    </>
  );
}

/* ---------------- Buget ---------------- */

const INKS: Ink[] = ["verde", "violet", "rosu", "ocru", "albastru", "turcoaz"];

export function BudgetScreen({ b }: { b: Budget }) {
  const setCat = (id: string, patch: Partial<Category>) =>
    update((x) => ({ ...x, categories: x.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const planned = b.categories.reduce((s, c) => s + c.budget, 0);
  const income = incomeTotal(b);
  const [newName, setNewName] = useState("");
  const [newArt, setNewArt] = useState<string>("caiet");

  return (
    <>
      <header className="head"><h1 style={{ fontSize: 28, margin: 0 }}>Buget</h1></header>

      <h2>Venitul pe lună</h2>
      <ul className="list">
        {b.people.map((name, i) => (
          <li key={i} className="row">
            <Medal art="portofel" />
            <div><div className="name">{name}</div><div className="meta">salariu net</div></div>
            <MoneyField id={`income-${i}`} label={`Venitul lui ${name}`} value={b.income[i] ?? 0}
              onCommit={(n) => update((x) => { const inc = [...x.income]; inc[i] = n; return { ...x, income: inc }; })} />
          </li>
        ))}
        {b.extraIncome.map((e, i) => (
          <li key={i} className="row">
            <Medal art="borcan" />
            <div>
              <input id={`extra-name-${i}`} aria-label="Numele venitului" className="input" value={e.name}
                onChange={(ev) => update((x) => ({ ...x, extraIncome: x.extraIncome.map((y, j) => (j === i ? { ...y, name: ev.target.value } : y)) }))} />
            </div>
            <MoneyField id={`extra-${i}`} label={e.name} value={e.amount}
              onCommit={(n) => update((x) => ({ ...x, extraIncome: x.extraIncome.map((y, j) => (j === i ? { ...y, amount: n } : y)) }))} />
          </li>
        ))}
      </ul>
      <div className="btnrow">
        <button className="btn" onClick={() => update((x) => ({ ...x, extraIncome: [...x.extraIncome, { name: "Alocația copiilor", amount: 0 }] }))}>
          Adaugă alt venit (alocație, tichete, chirie primită)
        </button>
      </div>

      <h2>Cât vrei să cheltui pe lună</h2>
      <p className={`note num${planned > income && income > 0 ? " over-text" : ""}`}>
        Ai împărțit {fmt(round(planned))} din {fmt(income)}.
        {income > 0 && planned > income ? ` Ai plănuit cu ${fmt(round(planned - income))} mai mult decât intră.` : ""}
        {income > 0 && planned < income ? ` Îți mai rămân ${fmt(round(income - planned))} neîmpărțiți.` : ""}
      </p>
      <ul className="list">
        {b.categories.map((c) => (
          <li key={c.id} className="row">
            <Medal art={c.art} ink={c.ink} />
            <div>
              <div className="name">{c.name}</div>
              <button className="chip" style={{ marginTop: 8 }} aria-pressed={c.essential} onClick={() => setCat(c.id, { essential: !c.essential })}>
                {c.essential ? <><IconCheck />Esențial</> : "Nu e esențial"}
              </button>
            </div>
            <MoneyField id={`budget-${c.id}`} label={`Buget pentru ${c.name}`} value={c.budget} onCommit={(n) => setCat(c.id, { budget: n })} />
          </li>
        ))}
      </ul>
      <p className="note">Esențial înseamnă ce trebuie plătit oricum: chirie, facturi, mâncare. Din ele se calculează fondul de urgență.</p>

      <h2>Categorie nouă</h2>
      <label className="field"><span>Nume</span>
        <input id="new-cat" className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="De exemplu: Animalul de companie" />
      </label>
      <div className="catgrid" role="group" aria-label="Alege desenul">
        {ART.map((a) => (
          <button key={a} type="button" className="catpick" aria-pressed={newArt === a} onClick={() => setNewArt(a)} aria-label={a}>
            <Medal art={a} />
          </button>
        ))}
      </div>
      <div className="btnrow">
        <button className="btn primary" disabled={!newName.trim()} onClick={() => {
          update((x) => ({ ...x, categories: [...x.categories, { id: uid(), name: newName.trim(), art: newArt, ink: INKS[x.categories.length % INKS.length], budget: 0, essential: false }] }));
          setNewName("");
        }}>Adaugă categoria</button>
      </div>
    </>
  );
}

/* ---------------- Mai mult ---------------- */

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MoreScreen({ b }: { b: Budget }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const days = trialDaysLeft(b);
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <>
      <header className="head"><h1 style={{ fontSize: 28, margin: 0 }}>Mai mult</h1></header>

      <h2>Cine sunteți</h2>
      {b.people.map((name, i) => (
        <label key={i} className="field"><span>{i === 0 ? "Tu" : "Partenerul"}</span>
          <input id={`person-${i}`} className="input" value={name}
            onChange={(e) => update((x) => { const p = [...x.people] as [string, string]; p[i] = e.target.value; return { ...x, people: p }; })} />
        </label>
      ))}

      <h2>Costuri o dată pe an</h2>
      <p className="note num">Totalul pe an împărțit la 12: <b>{fmt(Math.round(yearlyPerMonth(b)))}</b> de pus deoparte în fiecare lună.</p>
      <ul className="list">
        {b.yearly.map((y) => (
          <li key={y.id} className="row" style={{ gridTemplateColumns: "1fr auto" }}>
            <div style={{ display: "grid", gap: 8 }}>
              <input id={`y-name-${y.id}`} aria-label="Ce plătești" className="input" value={y.name}
                onChange={(e) => update((x) => ({ ...x, yearly: x.yearly.map((z) => (z.id === y.id ? { ...z, name: e.target.value } : z)) }))} />
              <select id={`y-month-${y.id}`} aria-label="În ce lună" className="input" value={y.month}
                onChange={(e) => update((x) => ({ ...x, yearly: x.yearly.map((z) => (z.id === y.id ? { ...z, month: Number(e.target.value) } : z)) }))}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>în {m.toLowerCase()}</option>)}
              </select>
            </div>
            <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
              <MoneyField id={`y-amount-${y.id}`} label={`Suma pentru ${y.name}`} value={y.amount}
                onCommit={(n) => update((x) => ({ ...x, yearly: x.yearly.map((z) => (z.id === y.id ? { ...z, amount: n } : z)) }))} />
              <button className="btn" style={{ minHeight: 44 }} onClick={() => update((x) => ({ ...x, yearly: x.yearly.filter((z) => z.id !== y.id) }))}>Scoate</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="btnrow">
        <button className="btn" onClick={() => update((x) => ({ ...x, yearly: [...x.yearly, { id: uid(), name: "Cost nou", amount: 0, month: 1 }] }))}>Adaugă un cost anual</button>
      </div>

      <h2>Fondul de urgență</h2>
      <div className="row" style={{ gridTemplateColumns: "1fr auto", borderTop: "1px solid var(--rule)" }}>
        <div><div className="name">Cât ai strâns până acum</div></div>
        <MoneyField id="emergency-saved" label="Cât ai strâns" value={b.emergency.saved} onCommit={(n) => update((x) => ({ ...x, emergency: { ...x.emergency, saved: n } }))} />
      </div>
      <div className="row" style={{ gridTemplateColumns: "1fr auto" }}>
        <div><div className="name">Câte luni să acopere</div><div className="meta">De obicei 3 până la 6</div></div>
        <select id="emergency-months" className="input small" value={b.emergency.months}
          onChange={(e) => update((x) => ({ ...x, emergency: { ...x.emergency, months: Number(e.target.value) } }))}>
          {[3, 4, 5, 6, 9, 12].map((n) => <option key={n} value={n}>{n} luni</option>)}
        </select>
      </div>

      <h2>Datele tale</h2>
      <p className="note">Tot ce scrii rămâne doar pe telefonul ăsta. Nu există cont și nimeni altcineva nu vede. Fă o copie din când în când, ca să nu pierzi nimic dacă schimbi telefonul.</p>
      <div className="btnrow">
        <button className="btn" onClick={() => download(`plati-${stamp}.csv`, toCsv(b), "text/csv;charset=utf-8")}>Descarcă plățile pentru Excel</button>
        <button className="btn" onClick={() => download(`buget-copie-${stamp}.json`, JSON.stringify(b), "application/json")}>Fă o copie de siguranță</button>
        <button className="btn" onClick={() => file.current?.click()}>Pune înapoi dintr-o copie</button>
      </div>
      <input ref={file} id="restore" type="file" accept="application/json,.json" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const data = JSON.parse(await f.text()) as Budget;
          if (data.version !== 1 || !Array.isArray(data.payments) || !Array.isArray(data.categories)) throw new Error();
          replaceAll(data);
          setMsg(`Am pus înapoi copia: ${data.payments.length} plăți.`);
        } catch {
          setMsg("Fișierul nu e o copie a bugetului. Alege fișierul care începe cu „buget-copie”.");
        }
        e.target.value = "";
      }} />
      {msg && <p className="note" role="status">{msg}</p>}

      <h2>Aplicația</h2>
      <p className="note">
        {days > 0
          ? `Mai ai ${days} ${days === 1 ? "zi" : "zile"} gratuite. După aceea, aplicația se deblochează cu o singură plată, fără abonament.`
          : "Perioada gratuită s-a terminat. Poți vedea și descărca tot ce ai scris."}
      </p>
      <p className="note">Ca să o ai ca pe o aplicație: în browser, alege „Adaugă pe ecranul principal”.</p>
    </>
  );
}

/* ---------------- first run ---------------- */

export function Welcome({ onDone }: { onDone: () => void }) {
  const [names, setNames] = useState<[string, string]>(["", ""]);
  const [inc, setInc] = useState(["", ""]);
  return (
    <div style={{ paddingTop: "calc(16px + env(safe-area-inset-top))" }}>
      <div className="hero-art">
        <Medal art="bloc" /><Medal art="cos" /><Medal art="borcan" />
      </div>
      <h1 className="title">Bugetul familiei, în lei</h1>
      <p className="lead">Vezi în fiecare zi cât v-a rămas luna asta. Notezi o plată în câteva secunde, iar datele rămân doar pe telefonul tău.</p>
      <form onSubmit={(e) => {
        e.preventDefault();
        update((x) => ({
          ...x,
          people: [names[0].trim() || "Eu", names[1].trim() || "Partenerul"],
          income: inc.map((s) => parseLei(s) ?? 0),
        }));
        onDone();
      }}>
        {[0, 1].map((i) => (
          <div key={i} className="row" style={{ gridTemplateColumns: "1fr 1fr", alignItems: "end", borderTop: i === 0 ? "1px solid var(--rule)" : undefined }}>
            <label className="field" style={{ margin: 0 }}><span>{i === 0 ? "Numele tău" : "Partenerul"}</span>
              <input id={`w-name-${i}`} className="input" value={names[i]} autoComplete={i === 0 ? "given-name" : "off"}
                onChange={(e) => setNames((n) => { const c = [...n] as [string, string]; c[i] = e.target.value; return c; })} />
            </label>
            <label className="field" style={{ margin: 0 }}><span>Salariu net (lei)</span>
              <input id={`w-inc-${i}`} className="input num" inputMode="decimal" value={inc[i]} placeholder="0"
                onChange={(e) => setInc((n) => { const c = [...n]; c[i] = e.target.value; return c; })} />
            </label>
          </div>
        ))}
        <p className="note">Dacă ții bugetul singur, lasă partenerul gol. Categoriile sunt deja puse: întreținere, curent, gaz, mâncare, rate și altele. Le poți schimba oricând în Buget.</p>
        <button className="btn primary" type="submit">Începe</button>
      </form>
    </div>
  );
}
