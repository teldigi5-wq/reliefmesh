# Competition resilience lab

Open /resilience-demo on a deployment of this branch. The lab has no backend calls, no real GPS, no live responder dispatch and no personal data. It uses a synthetic single incident and browser localStorage with schema validation. Simulated route availability is explicitly selected by the presenter, not detected from the network.

Demo: all routes off -> create test SOS -> pending/not delivered -> reload while site is accessible -> same ID -> enable LoRa -> local receipt -> enable gateway backhaul -> cloud receipt -> simulate human acknowledgement. Automatic retry uses bounded exponential delay (3, 6, 12, 24 seconds; five attempts per cycle); manual retry starts a new cycle after exhaustion. Timers only run while page open. Storage failure stops the simulation; localStorage can be cleared by browser/user and is not a hardware durable outbox. Cross-tab concurrency is outside scope. This is not a PWA/service worker or offline page-load guarantee.

Real implementation requires hardware, radio protocol, authenticated gateway acknowledgements, secure device-specific durable storage, server-side event idempotency, actual dispatch integration, regulatory and reliability validation. Keep the existing authenticated SOS workflow separate. Use synthetic data during the pitch.
