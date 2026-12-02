import { describe, expect, it } from "vitest";
import { acknowledge, initialState, restore, retry, setRoute, start, tick, MAX_ATTEMPTS } from "@/lib/guardian-resilience-demo";
const id = "12345678-1234-4234-8234-123456789abc";
describe("isolated synthetic Guardian resilience model", () => {
  it("queues before any transmission and prevents duplicate starts", () => {
    const s = start(initialState(), id, 1000);
    expect(s.record?.receipt).toBe("queued");
    expect(s.record?.attempts).toBe(0);
    expect(start(s, "another", 1001)).toBe(s);
  });
  it("persists an undelivered event and never implies human receipt", () => {
    const s = tick(start(initialState(), id, 1000), 1000);
    expect(restore(JSON.stringify(s))).toEqual(s);
    expect(s.record?.receipt).toBe("queued");
    expect(acknowledge(s)).toBe(s);
  });
  it("uses LTE first, then SMS when LTE is absent", () => {
    const both = setRoute(setRoute(initialState(), "lte", true, 1000), "sms", true, 1000);
    expect(tick(start(both, id, 1000), 1000).record?.channel).toBe("LTE");
    const sms = setRoute(both, "lte", false, 1000);
    expect(tick(start(sms, id, 1000), 1000).record?.channel).toBe("SMS");
  });
  it("records local LoRa receipt without cloud backhaul", () => {
    const offline = tick(start(setRoute(initialState(), "lora", true, 1000), id, 1000), 1000);
    expect(offline.record?.receipt).toBe("local");
    expect(offline.record?.acknowledged).toBe(false);
    const localAck = acknowledge(offline);
    const cloud = tick(setRoute(localAck, "backhaul", true, 2000), 2000);
    expect(cloud.record?.receipt).toBe("cloud");
    expect(cloud.record?.id).toBe(id);
    expect(cloud.record?.acknowledged).toBe(true);
  });
  it("does not mistake backhaul for a device route", () => {
    const s = tick(start(setRoute(initialState(), "backhaul", true, 1000), id, 1000), 1000);
    expect(s.record?.receipt).toBe("queued");
  });
  it("retries only after delay and stops at its budget", () => {
    let s = tick(start(initialState(), id, 1000), 1000);
    expect(tick(s, 3999)).toBe(s);
    while (s.record?.nextRetryAt != null) s = tick(s, s.record.nextRetryAt);
    expect(s.record?.attempts).toBe(MAX_ATTEMPTS);
    expect(s.record?.nextRetryAt).toBeNull();
    expect(tick(s, 999999)).toBe(s);
    const online = setRoute(s, "lte", true, 1000000);
    expect(tick(online, 1000000)).toBe(online);
    const sent = tick(retry(online, 1000000), 1000000);
    expect(sent.record?.receipt).toBe("cloud");
    expect(sent.record?.id).toBe(id);
  });
  it("prompts retry on connectivity restoration with budget remaining", () => {
    const pending = tick(start(initialState(), id, 1000), 1000);
    const sent = tick(setRoute(pending, "lora", true, 1500), 1500);
    expect(sent.record?.receipt).toBe("local");
    expect(sent.record?.attempts).toBe(2);
  });
  it("rejects malformed or inconsistent local state", () => {
    expect(restore("not JSON")).toEqual(initialState());
    const s = start(initialState(), id, 1000);
    expect(restore(JSON.stringify({ ...s, record: { ...s.record, acknowledged: true } }))).toEqual(initialState());
  });
});
