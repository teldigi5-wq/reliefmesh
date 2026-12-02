"use client";

import { useEffect, useState, useCallback } from "react";
import { acknowledge, initialState, restore, retry, setRoute, start, tick, STORAGE_KEY, MAX_ATTEMPTS, type LabState, type RouteKey } from "@/lib/guardian-resilience-demo";

const channels: { key: RouteKey; label: string; detail: string }[] = [
  { key: "lte", label: "LTE data", detail: "Primary internet route" },
  { key: "sms", label: "SMS receiver", detail: "Requires working cellular service and receiver" },
  { key: "lora", label: "LoRa gateway", detail: "Requires deployed compatible local gateway" },
  { key: "backhaul", label: "Gateway backhaul", detail: "Synchronizes local receipt to cloud" },
];

export function ResilienceLab() {
  const [state, setState] = useState<LabState | null>(null);
  const [error, setError] = useState("");
  const commit = useCallback((next: LabState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setState(next);
      setError("");
    } catch {
      setError("Browser storage unavailable. Simulation paused; no durable storage or delivery is claimed.");
      setState(null);
    }
  }, []);
  useEffect(() => {
    try { commit(restore(localStorage.getItem(STORAGE_KEY))); }
    catch { setError("Browser storage unavailable. Simulation cannot start."); }
  }, [commit]);
  useEffect(() => {
    if (!state) return;
    const timer = window.setInterval(() => {
      const next = tick(state, Date.now());
      if (next !== state) commit(next);
    }, 500);
    return () => window.clearInterval(timer);
  }, [state, commit]);
  const r = state?.record;
  return (
    <section className="mx-auto max-w-5xl space-y-5 p-5 sm:p-8" aria-labelledby="lab-title">
      <header>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Competition demonstration • isolated simulation</p>
        <h1 id="lab-title" className="mt-2 text-3xl font-bold">Guardian resilience lab</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Synthetic flood SOS only. All radio links, receipts and operator actions below are simulated. No API calls, actual GPS, real incidents or emergency dispatch.</p>
      </header>
      {error && <p role="alert" className="rounded-xl border border-red-400 p-4">{error}</p>}
      {state && <>
        <div className="grid gap-3 sm:grid-cols-2">
          {channels.map(({ key, label, detail }) => (
            <button key={key} type="button" aria-pressed={state.routes[key]} onClick={() => commit(setRoute(state, key, !state.routes[key], Date.now()))}
              className={"rounded-xl border p-4 text-left " + (state.routes[key] ? "border-emerald-500 bg-emerald-500/10" : "border-slate-400")}>
              <span className="block font-bold">{label}: {state.routes[key] ? "Available" : "Unavailable"}</span>
              <span className="block text-xs">{detail}</span>
            </button>
          ))}
        </div>
        <div className="rounded-2xl border border-slate-400 p-5">
          <h2 className="text-lg font-bold">Synthetic incident</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={!!r} onClick={() => commit(start(state, crypto.randomUUID(), Date.now()))} className="rounded-xl bg-red-700 px-5 py-3 font-bold text-white disabled:opacity-40">Create test SOS</button>
            <button type="button" disabled={r?.receipt !== "queued"} onClick={() => commit(retry(state, Date.now()))} className="rounded-xl border px-4 py-3 disabled:opacity-40">Retry now</button>
            <button type="button" disabled={!r || r.receipt === "queued" || r.acknowledged} onClick={() => commit(acknowledge(state))} className="rounded-xl border px-4 py-3 disabled:opacity-40">Simulate human acknowledgement</button>
            <button type="button" onClick={() => commit(initialState())} className="rounded-xl border px-4 py-3">Reset lab</button>
          </div>
          <div role="status" className="mt-5 space-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
            {!r ? <p>No synthetic SOS queued.</p> : <>
              <p className="font-mono text-xs">Test ID: {r.id}</p>
              <p>Local browser record: saved</p>
              <p data-testid="receipt-state" className="font-bold">{r.receipt === "queued" ? "Pending — not delivered" : r.receipt === "local" ? "Simulated local gateway receipt — cloud pending" : "Simulated cloud receipt"}</p>
              <p>Route: {r.channel ?? "None"}</p>
              <p>Attempts in current retry cycle: {r.attempts}/{MAX_ATTEMPTS}</p>
              {r.receipt === "queued" && <p>{r.nextRetryAt === null ? "Automatic retry budget exhausted. Manual retry required." : "Automatic retry scheduled while this page is open."}</p>}
              <p data-testid="human-state">{r.acknowledged ? "Simulated human acknowledgement recorded" : "No human acknowledgement"}</p>
            </>}
          </div>
        </div>
        <p className="text-sm">Try: leave all routes off, create SOS, reload the page, enable LoRa, then enable gateway backhaul and simulate human acknowledgement. The same synthetic event persists across reloads if browser storage remains available. This is not an offline app installation or tested radio link. Never rely on this lab for a real emergency.</p>
      </>}
    </section>
  );
}
