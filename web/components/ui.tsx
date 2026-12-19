"use client";
import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { fmt, type Category } from "@/lib/budget";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Screen entrance: blur-in crossfade, then the rows settle in one after another, the guilloche draws itself. */
export function Reveal({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (calm()) return;
    const q = gsap.utils.selector(el);
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(el.current, { opacity: 0, filter: "blur(6px)", duration: 0.35, clearProps: "filter" })
      .from(q(".head > :not(.band), h2, .row, .note, .callout, .empty, .btnrow, .field, .catgrid"),
        { y: 16, opacity: 0, duration: 0.55, stagger: { amount: 0.45 } }, 0.05)
      .from(q(".band path"), { drawSVG: 0, duration: 1.8, ease: "power2.inOut", stagger: 0.18 }, 0);
  }, { scope: el });
  return <div ref={el}>{children}</div>;
}

/** Progress fill: grows from empty on first paint and glides to each new value. */
export function Fill({ value, color }: { value: number; color?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useGSAP(() => {
    gsap.to(el.current, { scaleX: value, duration: calm() ? 0 : 0.9, ease: "expo.out", delay: first.current ? 0.25 : 0 });
    first.current = false;
  }, { dependencies: [value] });
  return <span ref={el} style={{ background: color, transform: "scaleX(0)", transformOrigin: "left" }} />;
}

/** Small springy confirmation on the thing just pressed. */
export function pop(node: Element | null) {
  if (node && !calm()) gsap.fromTo(node, { scale: 0.86 }, { scale: 1, duration: 0.45, ease: "back.out(3)", overwrite: true });
}

/** Side-to-side nudge on a field that needs fixing. */
export function shake(nodes: (Element | null)[]) {
  const t = nodes.filter(Boolean) as Element[];
  if (t.length && !calm()) gsap.fromTo(t, { x: 0 }, { keyframes: { x: [-8, 8, -5, 5, 0] }, duration: 0.4, ease: "power1.inOut" });
}

/** The banknote-engraved illustration on its paper disc, over a small rosette in the category's ink. */
export function Medal({ art, size, alt = "", ink }: { art: string; size?: "big"; alt?: string; ink?: Category["ink"] }) {
  return (
    <span className={`medal${size ? " " + size : ""}`}>
      {ink && (
        <svg className="rosette" viewBox="0 0 100 100" aria-hidden="true">
          <path d={ROSETTE} fill="none" stroke={`var(--${ink})`} strokeWidth=".6" opacity=".35" />
        </svg>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, small local PNGs */}
      <img src={`/ilustratii/${art}.png`} alt={alt} width={256} height={256} decoding="async" />
    </span>
  );
}

export const inkVar = (c: Pick<Category, "ink">) => `var(--${c.ink})`;

/** Hypotrochoid: the curve family behind the guilloche printed on every leu note. */
function curve(R: number, r: number, d: number, cx: number, cy: number, sx = 1, scale = 1) {
  let s = "";
  for (let i = 0; i <= 1440; i++) {
    const t = (i / 1440) * Math.PI * 2 * (r / gcd(R, r));
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    s += `${i ? "L" : "M"}${(cx + x * sx * scale).toFixed(1)} ${(cy + y * scale).toFixed(1)}`;
  }
  return s;
}
const ROSETTE = curve(96, 36, 60, 50, 50, 1, 0.42);

/** Guilloche band behind the month figure. */
export function Guilloche() {
  const paths = useMemo(() => {
    return [
      { d: curve(96, 36, 60, 290, 120, 1.9), c: "var(--verde)" },
      { d: curve(88, 28, 54, 300, 120, 1.7), c: "var(--violet)" },
      { d: curve(100, 44, 30, 310, 118, 1.5), c: "var(--albastru)" },
    ];
  }, []);
  return (
    <svg className="band" viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="none" stroke={p.c} strokeWidth=".55" opacity=".5" />
      ))}
    </svg>
  );
}

/** "Rămas" figure: rolls to the new value like a fuel-pump counter. */
export function Counter({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useGSAP(() => {
    const node = el.current;
    if (!node) return;
    const state = { v: shown.current };
    const write = () => (node.textContent = fmt(Math.round(state.v)).replace(" lei", ""));
    if (calm() || state.v === value) {
      state.v = value;
      write();
    } else {
      gsap.to(state, { v: value, duration: 0.9, ease: "expo.out", onUpdate: write });
    }
    shown.current = value;
  }, { dependencies: [value] });
  return <span ref={el} className="num">{fmt(Math.round(value)).replace(" lei", "")}</span>;
}

/* Icons: one 24px grid, 1.75 stroke, round joins. */
const I = ({ children }: { children: React.ReactNode }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
export const IconMonth = () => <I><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></I>;
export const IconList = () => <I><path d="M8 7h12M8 12h12M8 17h12" /><circle cx="4" cy="7" r=".6" /><circle cx="4" cy="12" r=".6" /><circle cx="4" cy="17" r=".6" /></I>;
export const IconPlus = () => <I><path d="M12 5v14M5 12h14" /></I>;
export const IconBudget = () => <I><path d="M4 19V9M10 19V5M16 19v-7M21 19H3" /></I>;
export const IconMore = () => <I><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></I>;
export const IconPrev = () => <I><path d="M15 5l-7 7 7 7" /></I>;
export const IconNext = () => <I><path d="M9 5l7 7-7 7" /></I>;
