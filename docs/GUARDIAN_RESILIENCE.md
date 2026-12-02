# Guardian resilience engineering plan — competition edition

Status: engineering proposal, not deployed, certified or validated hardware. Baseline software verification: 27 unit tests and 5 browser tests passed on 4fbb0b93a3d95d71375464feaea68c67a8a553e2. Those tests do not test radio delivery or battery life.

## Scope

Start with Guardian Remote for households lacking smartphones. Ring Lite and Button remain phone-dependent concepts. Do not claim nationwide coverage, guaranteed rescue, medical certification or working offline radio. ReliefMesh supplements, never replaces, official emergency channels.

## Power budget (illustrative, not measured)

Use a battery-protected rechargeable cell, low-quiescent-current regulator, GPIO wake, a switched GNSS supply and modem power management. Check modem peak current, regulator efficiency, voltage drop, antenna performance, temperature, battery ageing and safe charging. A chip's deep-sleep current is not a complete device's sleep current.

Example 1,000 mAh rated battery; usable capacity assumption 80% = 800 mAh. Currents are assumed battery-equivalent values, not component specifications. Four 30-second heartbeats at 120 mA/day. Each SOS session 120 seconds at 180 mA (includes wake, acquisition and communications); remaining time at assumed 0.2 mA. No overlap.

Daily charge (mAh) = sleep current * remaining hours + heartbeat current * heartbeat hours + SOS current * SOS hours.
Days = usable capacity / daily charge.

| Scenario | SOS sessions/day | Sleep mA | Daily mAh | Modelled days |
|---|---:|---:|---:|---:|
| Standby | 0 | 0.2 | 8.79 | 91.0 |
| Typical illustrative | 1 | 0.2 | 14.79 | 54.1 |
| Frequent emergency activity | 10 | 0.2 | 68.73 | 11.6 |
| Higher leakage | 1 | 1.0 | 33.93 | 23.6 |

These figures are sensitivity examples, not battery-life promises. Extended tracking, poor reception, GNSS cold starts, retries and ageing can substantially reduce endurance. Avoid continuous GPS and periodic radio retries without a budget. Preserve SOS function in low-battery mode; give clear battery warnings.

## Outage architecture

1. Persist each SOS locally before attempting transmission; stable event ID, device ID, timestamp, category and location with source, age and accuracy. Never fabricate GPS coordinates; send unknown or last-known location explicitly marked as such, then update on fix.
2. Try supported LTE data with a bounded timeout. Where cellular service and an SMS receiver exist, try SMS fallback using authenticated minimal messages; SMS is not a solution to complete cellular outages.
3. In a pilot zone with a compatible radio and provisioned gateway, try LoRa/LoRaWAN. Use a local network server and local incident intake on battery-backed infrastructure; cloud synchronization when backhaul returns. Standard internet-dependent gateway forwarding alone is insufficient. LoRaWAN is not automatically a peer-to-peer mesh.
4. If no route exists, persist the incident and retry with bounded backoff; show pending/not delivered, never imply help is coming.
5. Distinguish radio/link receipt, durable local receipt, cloud acceptance and human responder acknowledgement. Only the last represents a human taking notice; it does not guarantee rescue.

Use per-device credentials, authenticated messages, replay protection, monotonically ordered updates, idempotent event IDs and revocation. Encrypt sensitive data in transit and at rest where feasible. Retain cancellation history; avoid deleting incidents or exposing coordinates publicly. Protect local storage and restrict operator access. Gateway failure, power loss, RF obstruction, congestion and absent responders remain risks.

## Acceptance criteria before real deployment

- Measure full-device standby and transmit current and verify safe power delivery under modem peak load.
- Test LTE data unavailable with SMS available; test total cellular loss with local gateway; test gateway backhaul outage and recovery; test total loss of all paths.
- Verify durable local storage after power cycle, duplicate handling, stale-location labels, retries, cancellations, authenticated acknowledgements, and cloud reconciliation.
- Record delivery rate, p50/p95 time-to-durable-receipt, responder acknowledgement delay, battery consumption per event and failure conditions for each scenario.
- Obtain appropriate TRCSL spectrum/equipment clearance and validate regional radio configuration, battery safety and deployment partners. No unverified range or legal exemption claims.
- Keep real test locations private and use synthetic incidents for public demonstrations.

## Friday demo

Use existing verified software and clearly marked Guardian simulator. Demonstrate citizen SOS, location update, operator verification, assignment, responder action and closure. Present the proposed LTE/SMS/LoRa local gateway design as a roadmap, not a working channel. Use recorded backup with synthetic data. Do not trigger official responders or use actual emergency records.

## References

- Espressif ESP32-C3 sleep modes: https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32c3/api-reference/system/sleep_modes.html
- ChirpStack Gateway OS local network server: https://www.chirpstack.io/docs/chirpstack-gateway-os/getting-started.html
- TRCSL low power devices: https://www.trc.gov.lk/pages_e.php?id=68
- TRCSL type approval: https://www.trc.gov.lk/spectrum/pages_e.php?id=115
