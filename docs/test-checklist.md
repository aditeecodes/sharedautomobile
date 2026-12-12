# Manual test checklist (desktop + phone width)
1. Home: search goes to Find; cards show estimated shares.
2. Find: exact / nearby / time-compatible sections; nearby cards show "adds about N min detour".
3. Create: arrival type, number, ready time, max detour; group page shows arrival line.
4. Join -> group READY at min riders -> Get driver offers.
5. Driver mode: Accept or counter on the request; back to student mode, compare offers, everyone confirms.
6. Group page: "Running 20 min late" clears confirmations; "Cancels (demo)" on a rider triggers Group recovery.
7. Bookings: Estimated vs Confirmed fare label, shares add up, Contact driver (demo), Cancel my seat.
8. Women-only group: toggle in Create; check non-women cannot join (see tests/run.js).
9. SOS / Share trip dialogs open and close. "Reset demo data" restores seed.
