# Pitch notes

## One line
CampusPool pools students first and arranges the vehicle second: same destination, shared journey, lower cost.

## Problem
After breaks and during events, many students travel from the same station or airport at nearly the same time. Each books alone, so each pays full fare, and nobody can easily find verified students going the same way.

## Core idea: demand-first
Ride apps start with a driver. We start with the students. We collect trips, suggest groups by route, time and preferences, and only then ask drivers and the auto union for offers.

## Example (demo estimate)
Railway Station to KIIT, 9 km. Auto fare Rs 240 alone. Three students: Rs 80 each. Cab fare Rs 325, four students: Rs 81 to 82 each. Formula: Auto Rs 60 + Rs 20/km, Cab Rs 100 + Rs 25/km.

## Likely judge questions
- **Why not a WhatsApp group?** It is manual. We match by route and time window, explain why, split the fare so shares add up, enforce a minimum group size, and recover when someone cancels.
- **Cold start?** Start with one corridor (station to campus) in one peak window (vacation return), and seed groups through hostels and college clubs.
- **Who books the vehicle?** The platform sends the formed group to registered drivers and the auto union. Drivers accept or counter. The group confirms one offer.
- **Why would drivers join?** They receive a full vehicle with a known time, instead of waiting for single riders.
- **What if people cancel?** Minimum thresholds and a recovery flow: reopen the seat, merge with another group, extend the window, or cancel. Fare changes always need re-confirmation.
- **Safety?** Women-only groups, verified student and driver badges, trip sharing and SOS are designed in. In this prototype they are simulated; the real versions need verification and partners.
- **Legal?** Charging per seat in private vehicles can raise Motor Vehicles Act questions. The plan is registered commercial drivers and cost sharing, with legal review before launch. We have not done that review.
- **Business model?** Not set. Options: a small fee per confirmed seat, a driver subscription, or campus partnerships. The prototype shows "free for students".

## What is real vs simulated
Real: the matching rules, group state machine, fare split and tests. Simulated: people, drivers, verification, SOS, sharing, maps and all data.

## Roadmap
1. Backend (Postgres with auth by college email, transactions for joining, realtime updates).
2. Real verification (college email and ID) and driver licence and vehicle checks.
3. Notifications and expiring offers.
4. Pilot on one campus corridor, then measure fill rate and savings.
