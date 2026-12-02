import { z } from "zod";

export const STORAGE_KEY = "reliefmesh-resilience-lab-v1";
export const MAX_ATTEMPTS = 5;
const routesSchema = z.object({
  lte: z.boolean(), sms: z.boolean(), lora: z.boolean(), backhaul: z.boolean(),
});
const receiptSchema = z.enum(["queued", "local", "cloud"]);
const channelSchema = z.enum(["LTE", "SMS", "LoRa"]);
const recordSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.number().int().nonnegative(),
  attempts: z.number().int().min(0).max(MAX_ATTEMPTS),
  receipt: receiptSchema,
  channel: channelSchema.nullable(),
  nextRetryAt: z.number().int().nonnegative().nullable(),
  acknowledged: z.boolean(),
});
const stateSchema = z.object({
  version: z.literal(1), routes: routesSchema, record: recordSchema.nullable(),
});
export type LabState = z.infer<typeof stateSchema>;
export type RouteKey = keyof LabState["routes"];
export function initialState(): LabState {
  return { version: 1, routes: { lte: false, sms: false, lora: false, backhaul: false }, record: null };
}
export function restore(raw: string | null): LabState {
  try {
    const parsed = stateSchema.safeParse(JSON.parse(raw ?? "null"));
    if (!parsed.success) return initialState();
    const r = parsed.data.record;
    // Fail closed on inconsistent persisted receipt states.
    if (r && ((r.receipt === "queued" && (r.channel !== null || r.acknowledged)) ||
      (r.receipt !== "queued" && (r.channel === null || r.nextRetryAt !== null || r.attempts === 0)) ||
      (r.receipt === "local" && r.channel !== "LoRa") ||
      (r.receipt === "queued" && ((r.attempts < MAX_ATTEMPTS) !== (r.nextRetryAt !== null))))) return initialState();
    return parsed.data;
  } catch { return initialState(); }
}
export function start(state: LabState, id: string, now: number): LabState {
  if (state.record) return state;
  // Persist the synthetic event before any simulated transmission.
  return { ...state, record: { id, createdAt: now, attempts: 0, receipt: "queued",
    channel: null, nextRetryAt: now, acknowledged: false } };
}
export function tick(state: LabState, now: number): LabState {
  const r = state.record;
  if (!r) return state;
  if (r.receipt === "local" && state.routes.backhaul)
    return { ...state, record: { ...r, receipt: "cloud" } };
  if (r.receipt !== "queued" || r.nextRetryAt === null || now < r.nextRetryAt) return state;
  const attempts = r.attempts + 1;
  const channel = state.routes.lte ? "LTE" : state.routes.sms ? "SMS" : state.routes.lora ? "LoRa" : null;
  if (channel) return { ...state, record: { ...r, attempts, channel,
    receipt: channel === "LoRa" && !state.routes.backhaul ? "local" : "cloud", nextRetryAt: null } };
  return { ...state, record: { ...r, attempts,
    nextRetryAt: attempts >= MAX_ATTEMPTS ? null : now + Math.min(30_000, 3000 * 2 ** (attempts - 1)) } };
}
export function setRoute(state: LabState, key: RouteKey, available: boolean, now: number): LabState {
  const next = { ...state, routes: { ...state.routes, [key]: available } };
  const r = next.record;
  // Prompt retry on route restoration only while the automatic budget remains.
  if (available && r?.receipt === "queued" && r.nextRetryAt !== null)
    return { ...next, record: { ...r, nextRetryAt: now } };
  return next;
}
export function retry(state: LabState, now: number): LabState {
  const r = state.record;
  if (!r || r.receipt !== "queued") return state;
  return { ...state, record: { ...r, attempts: r.attempts >= MAX_ATTEMPTS ? 0 : r.attempts, nextRetryAt: now } };
}
export function acknowledge(state: LabState): LabState {
  const r = state.record;
  if (!r || r.receipt === "queued" || r.acknowledged) return state;
  return { ...state, record: { ...r, acknowledged: true } };
}
