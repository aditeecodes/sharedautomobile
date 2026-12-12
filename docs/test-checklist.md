# Manual test checklist (desktop and phone width)
1. Home: search goes to Find; cards show estimated shares.
2. Find: exact, nearby and time-compatible sections; each card has a "why" line.
3. Create: arrival type, number, ready time, detour; a quote or `<img>` in the number shows as text.
4. Join or add riders until READY, then Get driver offers.
5. Driver mode: accept or counter; switch back; the offer appears.
6. Choose an offer; every rider confirms; status is CONFIRMED.
7. Cancel a rider: AT_RISK and the recovery panel appear.
8. Merge, then Decline merge: both groups return unchanged. Merge again and confirm: one group.
9. Reopen seat; add a rider; status returns to READY.
10. Leave the group: it appears only in the Cancelled tab.
11. Modals: Escape closes, Tab stays inside, focus returns.
12. Block site storage or corrupt the saved data: the app still loads.
Automated: `node tests/run.js`.
