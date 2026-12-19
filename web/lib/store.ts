"use client";
// The whole budget lives in this browser only. One JSON blob in localStorage is enough:
// a year of a family's payments is well under 1 MB.
import { useSyncExternalStore } from "react";
import { newBudget, type Budget } from "./budget";

const KEY = "buget-familie:v1";
let current: Budget | null = null;
let storageFailed = false;
const listeners = new Set<() => void>();

function read(): Budget | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Budget) : null;
  } catch {
    return null;
  }
}

function load(): Budget {
  if (!current) current = read() ?? newBudget();
  return current;
}

export function update(fn: (b: Budget) => Budget) {
  current = fn(load());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
    storageFailed = false;
  } catch {
    storageFailed = true; // private mode or a full disk: keep working in memory and warn on screen
  }
  listeners.forEach((l) => l());
}

export function replaceAll(b: Budget) {
  update(() => b);
}

export const hasSavedBudget = () => read() !== null;
export const storageProblem = () => storageFailed;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useBudget(): Budget | null {
  // null on the server render; the real data appears on the first client paint
  return useSyncExternalStore(subscribe, load, () => null);
}

/** Ask the browser not to evict our data. Installed home-screen apps usually get it. */
export function askPersistence() {
  try {
    navigator.storage?.persist?.();
  } catch {}
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
