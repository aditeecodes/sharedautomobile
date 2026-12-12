# CampusPool
Same destination. Shared journey. Lower cost.

A demand-first ride-pooling prototype for students. We gather students who need to travel **before** arranging a vehicle: they form a group, drivers and the auto union send offers, and everyone confirms together.

**Run:** open `index.html` (no build, no install). **Tests:** `node tests/run.js`.

## What works in the prototype
- Find rides in three groups: exact, nearby destination, time-compatible, each with a plain "why this matches" line.
- Create a group (route, arrival, ready time, vehicle, minimum and maximum riders, women-only).
- Group lifecycle: FORMING, READY, DRIVER_REQUESTED, CONFIRMED, AT_RISK, REOPENED, MERGING, CANCELLED, COMPLETED.
- Driver mode (accept, counter, decline) and an auto-union collective offer.
- Any change to riders or fare clears confirmations, so nothing changes silently.
- Recovery when a rider cancels: reopen the seat, merge with another group (then decline or confirm), or cancel.
- Shares always add up to the total (cent-safe split).

## Simulated, not real
Drivers, students, fares, times, verification badges, SOS and trip sharing are demo data. There is no GPS, no payments and no backend. Fare formula (estimate): Auto Rs 60 + Rs 20/km, Cab Rs 100 + Rs 25/km.

## Structure
- `js/core/` pure rules: `groups.js` (state machine), `fare.js`, `eligibility.js`, `matching.js`, `esc.js`. Tested in node.
- `js/api.js` the only file that touches storage. Replace its functions with network calls when the backend exists.
- `js/app.js` rendering and click handling. `css/styles.css` styles.
- `docs/DEMO.md` 2-minute demo script. `docs/PITCH.md` pitch, judge Q&A and roadmap. `docs/test-checklist.md` manual checks.
