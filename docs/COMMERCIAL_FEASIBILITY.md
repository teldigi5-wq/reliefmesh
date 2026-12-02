# ReliefMesh commercial feasibility — Problem Hunt pitch
Prepared 2 December 2026. Planning scenario, not audited financials, validated demand or confirmed orders.

## Problem evidence and market
- Sri Lanka 2024 census: 21,781,800 people and 6,111,315 households. DCS: https://www.statistics.gov.lk/Blog/Blog_details and https://www.statistics.gov.lk/DashBoard/censusdashV1/
- UNFPA April–May 2026 situation report: 2.2 million initially affected by Cyclone Ditwah: https://www.unfpa.org/resources/situation-report-cyclone-ditwah-response-sri-lanka-april-may-2026
- World Bank 22 Dec 2025 estimate of direct physical damage: USD 4.1 billion: https://www.worldbank.org/en/news/press-release/2025/12/22/damage-from-cyclone-ditwah-in-sri-lanka-estimated-at-4-1-billion
These are problem-scale indicators, not customer counts or willingness-to-pay evidence.

Primary beneficiaries: disaster-exposed low-income households, initially in one community. Buyer hypothesis: humanitarian NGO or corporate CSR programme funding devices and operations. Local authorities/community response teams are proposed deployment partners, not contracted partners. National universe 6,111,315 households; illustrative initial segment at 1% is 61,113 households, not validated SAM. First pilot target 100 households; later commercial milestone 1,000 units. At target Remote price LKR 8,990 the illustrative segment's one-time theoretical hardware value is LKR 549,405,870, not a forecast. National universe is an upper ceiling, not actual TAM. Validate hazard exposure, purchasing budgets, eligible households and geographic network coverage before publishing actual TAM/SAM/SOM.

## Alternatives
- DMC: national disaster coordination/117 https://www.dmc.gov.lk/
- 1990 Suwa Seriya: free emergency ambulance https://www.1990.lk/faq/
- Dialog DEWN: public early warnings https://dialog.lk/news/Stay-Safe-During-Inter-Monsoonal-Rains-with-DEWN-Early-Warning-App
- Garmin inReach: satellite messaging and SOS with subscription https://support.garmin.com/en-GB/?faq=QK8DnECaKb0JVz1ep2zKI6
- Meshtastic: open-source off-grid LoRa communication https://meshtastic.org/docs/introduction/
ReliefMesh complements established services. Proposed differentiation is affordable institution-funded access, incident workflow and local response coordination with a future outage-resilient device; not invention of LoRa or SOS.

## Unit economics
Existing target prices/costs in docs/GUARDIAN_PRICING.md are unverified bulk goals (500–1,000 units), not supplier quotes. All amounts LKR, before applicable VAT. Illustrative 3% payment fee.

| Device | Price | Variable cost ceiling | Contribution after fee | Margin |
|---|---:|---:|---:|---:|
| Button | 1990 | 1400 | 530.30 | 26.65% |
| Ring Lite | 4490 | 3000 | 1355.30 | 30.18% |
| Ring Pro | 11990 | 8000 | 3630.30 | 30.28% |
| Remote (cellular/GNSS concept) | 8990 | 6400 | 2320.30 | 25.81% |

Remote cost ceiling does not establish the cost of an additional LoRa radio, battery-backed gateway or redesigned hardware. Requote the revised BOM. Pilot volumes may cost more. No VAT exemption assumed. Contribution is not net profit.

## Break-even and scenarios
Assumed incremental fixed programme budget 1,200,000 LKR: engineering 400,000; pilot gateway/infrastructure 250,000; testing/compliance 250,000; deployment/onboarding 150,000; initial operations 150,000. Not quotes or a complete recurring cost budget. Excludes ongoing SIM, responder staffing and other recurring expenses beyond the initial provision; secure separate funding or include in updated model. No SaaS revenue assumed.

Contribution per Remote = 8990 - 6400 - (8990 * .03) = 2320.30.
Break-even = ceil(1200000/2320.30) = 518 devices, conditional on cost/price assumptions.
| Units | Revenue | Variable costs incl fee | Contribution | After fixed budget |
|---:|---:|---:|---:|---:|
| 100 | 899000 | 666970 | 232030 | -967970 |
| 500 | 4495000 | 3334850 | 1160150 | -39850 |
| 1000 | 8990000 | 6669700 | 2320300 | 1120300 |
Sensitivity: 20% increase in hardware cost to 7680 yields contribution 1040.30 and break-even 1154 units. At 100 units actual small-batch costs could be higher; use pilot as a validation budget, not profitable sales.

Proposed fully sponsored Remote: household 0 + sponsor 8990. Proposed nominal contribution: household 499 + sponsor 8491. Both require signed funding and separate provision for deployment, tax, maintenance, service and replacements. 100 devices require 899000 total target hardware receipts (excluding taxes and other costs); 849100 sponsor receipts and 49900 family receipts in nominal contribution scenario. No sponsorship is confirmed.

## First pilot and validation
Interview at least 5 households and 2 institutional stakeholders if accessible. Ask about last emergency, existing contact method, connectivity interruptions, phone access, affordability, who should respond and willingness to sponsor. Capture permissioned genuine photos (2–4 problem, 2–4 stakeholder interaction per guide); no fabricated data or staged scenes presented as real. Record sample size and consent; avoid identifiable emergency details in public repo. Obtain a written pilot interest statement if possible. Do not treat interest as purchase commitment.
Pilot after physical prototype and regulatory approval: synthetic drills; measure time to durable receipt, responder acknowledgement, delivery rate under connectivity failures, battery consumption, accessibility and unit cost. Target benchmarks to be agreed with partner, not guarantees. Real emergency deployment requires trained responders, documented escalation and reliability review.
