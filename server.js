// NEXADRIVE demo backend: Express + in-memory data (no database, no real SOS or GPS).
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());
const fs = require('fs');
// Frontend files: served from the project root (where they are in your repo), or ./public if you move them there.
const web = (f) => (fs.existsSync(path.join(__dirname, f)) ? path.join(__dirname, f) : path.join(__dirname, 'public', f));
app.get('/', (_, res) => res.sendFile(web('index.html')));
app.get('/index.html', (_, res) => res.sendFile(web('index.html')));
app.get('/style.css', (_, res) => res.sendFile(web('style.css')));
app.get('/script.js', (_, res) => res.sendFile(web('script.js')));

// ---------- Mock data (same as the frontend) ----------
const passengers = [
  { id: 1, name: 'Riya', distM: 350, dest: 'NIT Jamshedpur', inMin: 5, pax: 1, female: true, driverPref: 'female', coPref: 'women' },
  { id: 2, name: 'Kabir', distM: 600, dest: 'NIT Jamshedpur', inMin: 10, pax: 1, female: false, driverPref: 'any', coPref: 'all' },
  { id: 3, name: 'Sneha', distM: 420, dest: 'NIT Jamshedpur', inMin: 0, pax: 2, female: true, driverPref: 'any', coPref: 'all' },
  { id: 4, name: 'Arjun', distM: 900, dest: 'Beldih Club', near: true, inMin: 20, pax: 1, female: false, driverPref: 'male', coPref: 'all' },
  { id: 5, name: 'Meera', distM: 1100, dest: 'Telco Colony', near: true, inMin: 35, pax: 1, female: true, driverPref: 'female', coPref: 'women' },
  { id: 6, name: 'Farhan', distM: 250, dest: 'NIT Jamshedpur', inMin: 45, pax: 1, female: false, driverPref: 'any', coPref: 'all' },
];
const groups = [
  { id: 'g1', name: 'Campus Express', dest: 'NIT Jamshedpur', pickup: 'Platform 1 exit', members: [{ n: 'Riya', km: 6.4 }, { n: 'Sneha', km: 6.4 }], cap: 4, womenOnly: true, detour: 2, km: 6.4, dep: '6:35 PM' },
  { id: 'g2', name: 'Evening Mix', dest: 'NIT Jamshedpur', pickup: 'Platform 1 exit', members: [{ n: 'Kabir', km: 6.4 }, { n: 'Farhan', km: 6.0 }, { n: 'Arjun', km: 5.0 }], cap: 4, womenOnly: false, detour: 7, km: 6.8, dep: '6:45 PM' },
  { id: 'g3', name: 'Telco Loop', dest: 'Telco Colony', pickup: 'Station east gate', members: [{ n: 'Meera', km: 8.2 }], cap: 4, womenOnly: true, detour: 9, km: 8.2, dep: '7:00 PM' },
];
let profile = { name: 'Aditi', college: 'NIT Jamshedpur · B.Tech', phone: '+91 98••• ••321', verified: true };
let contacts = ['Mom · +91 98••• ••210', 'Priya (friend) · +91 97••• ••455'];
const joins = {}; // groupId -> [{ pax, confirmed }]   (demo: single user "Aditi")
const bookings = [];
const incidents = [];
const STATUSES = ['Driver assigned', 'Arriving at pickup', 'Picked up', 'On the way', 'Dropped off'];
const DEMO_PIN = '4821';

// ---------- Helpers ----------
const r5 = (x) => Math.round(x / 5) * 5;
const find = (id) => groups.find((g) => g.id === id);
const bool = (v) => v === 'true' || v === '1' || v === true;

function fare(g, pax = 1, joined = true) {
  const mem = [...g.members.map((m) => ({ ...m })), ...(joined ? Array.from({ length: pax }, (_, i) => ({ n: i ? `You +${i}` : 'You (Aditi)', km: g.km, me: true })) : [])];
  const total = r5(60 + 28 * g.km + g.detour * 2);
  const n = Math.max(mem.length, 1);
  const sumKm = mem.reduce((a, x) => a + x.km, 0);
  const rows = mem.map((x) => ({ ...x, share: Math.round((total * 0.6) / n + (total * 0.4 * x.km) / sumKm) }));
  const mine = rows.filter((x) => x.me).reduce((a, x) => a + x.share, 0) || rows[0]?.share || total;
  const solo = r5(60 + 28 * g.km);
  return { total, passengers: n, perPerson: Math.round(total / n), yourShare: mine, soloEstimate: solo, saving: Math.max(0, solo * pax - mine), seatsLeft: g.cap - mem.length, rows };
}
const view = (g, pax = 1) => ({ ...g, seatsLeft: g.cap - g.members.length - (joins[g.id] || []).reduce((a, j) => a + j.pax, 0), fare: fare(g, pax, !!joins[g.id]) });

// ---------- Matching ----------
app.get('/api/passengers', (req, res) => {
  const { dest = 'all', window: win = 60, maxDist = 1500, womenOnly, femaleDriver } = req.query;
  const out = passengers.filter((p) =>
    (dest === 'all' || (dest === 'same' ? p.dest === 'NIT Jamshedpur' : p.near)) &&
    p.inMin <= +win && p.distM <= +maxDist &&
    (!bool(womenOnly) || p.female) && (!bool(femaleDriver) || p.driverPref !== 'male'));
  // Privacy: only approximate distance is exposed, never exact coordinates.
  res.json(out.map(({ id, name, distM, dest, inMin, pax, driverPref, coPref }) => ({ id, name, approxDistM: Math.round(distM / 50) * 50, dest, inMin, pax, driverPref, coPref })));
});
app.get('/api/groups', (req, res) => {
  const { dest = 'all', womenOnly } = req.query;
  res.json(groups.filter((g) => (dest === 'all' || (dest === 'same' ? g.dest === 'NIT Jamshedpur' : g.dest !== 'NIT Jamshedpur')) && (!bool(womenOnly) || g.womenOnly)).map((g) => view(g, +req.query.pax || 1)));
});
app.get('/api/groups/:id', (req, res) => { const g = find(req.params.id); g ? res.json(view(g, +req.query.pax || 1)) : res.status(404).json({ error: 'Group not found' }); });
app.post('/api/fare', (req, res) => { const g = find(req.body.groupId); if (!g) return res.status(404).json({ error: 'Group not found' }); res.json(fare(g, Math.min(3, Math.max(1, +req.body.pax || 1)), req.body.joined !== false)); });

// ---------- Join / leave / confirm ----------
app.post('/api/groups/:id/join', (req, res) => {
  const g = find(req.params.id); if (!g) return res.status(404).json({ error: 'Group not found' });
  const pax = Math.min(3, Math.max(1, +req.body.pax || 1));
  if (view(g).seatsLeft < pax) return res.status(409).json({ error: 'Not enough seats left' });
  Object.keys(joins).forEach((k) => delete joins[k]); // one active pool at a time
  joins[g.id] = [{ pax, confirmed: false }];
  res.json(view(g, pax));
});
app.post('/api/groups/:id/leave', (req, res) => { delete joins[req.params.id]; const g = find(req.params.id); g ? res.json(view(g)) : res.status(404).json({ error: 'Group not found' }); });
app.post('/api/groups/:id/confirm', (req, res) => {
  const j = joins[req.params.id]; if (!j) return res.status(409).json({ error: 'Join the group first' });
  j[0].confirmed = true; res.json({ confirmed: true });
});

// ---------- Bookings and ride status ----------
app.post('/api/bookings', (req, res) => {
  const g = find(req.body.groupId); if (!g) return res.status(404).json({ error: 'Group not found' });
  const pax = Math.min(3, Math.max(1, +req.body.pax || 1));
  const b = { id: bookings.length + 1, groupId: g.id, pickup: g.pickup, destination: g.dest, pax, fare: fare(g, pax, true).yourShare, pin: DEMO_PIN,
    driver: { name: 'Ramesh Kumar', vehicle: 'Bajaj RE', plate: 'OD-12-AB-4821', verified: true, rating: 4.9 }, status: 0, statusLabel: STATUSES[0], shareWithContact: !!req.body.shareTrip };
  bookings.push(b); res.status(201).json(b);
});
app.get('/api/bookings', (_, res) => res.json(bookings));
app.get('/api/bookings/:id', (req, res) => { const b = bookings.find((x) => x.id === +req.params.id); b ? res.json(b) : res.status(404).json({ error: 'Booking not found' }); });
app.patch('/api/bookings/:id/status', (req, res) => { // advances one step (demo stand-in for live updates)
  const b = bookings.find((x) => x.id === +req.params.id); if (!b) return res.status(404).json({ error: 'Booking not found' });
  b.status = Math.min(STATUSES.length - 1, b.status + 1); b.statusLabel = STATUSES[b.status]; res.json(b);
});

// ---------- Safety ----------
app.post('/api/pin/verify', (req, res) => res.json({ valid: String(req.body.pin) === DEMO_PIN }));
app.get('/api/contacts', (_, res) => res.json(contacts));
app.post('/api/contacts', (req, res) => { const c = String(req.body.contact || '').trim().slice(0, 80); if (!c) return res.status(400).json({ error: 'Contact required' }); contacts.push(c); res.status(201).json(contacts); });
app.delete('/api/contacts/:index', (req, res) => { contacts = contacts.filter((_, i) => i !== +req.params.index); res.json(contacts); });
app.post('/api/incidents', (req, res) => { const i = { id: incidents.length + 1, type: String(req.body.type || 'Other').slice(0, 40), text: String(req.body.text || '').slice(0, 500), at: new Date().toISOString() }; incidents.push(i); res.status(201).json(i); });
app.post('/api/sos', (_, res) => res.json({ simulated: true, message: 'Demo only. No emergency service or contact was notified.' }));

// ---------- Profile ----------
app.get('/api/profile', (_, res) => res.json({ ...profile, stats: { saved: 2340, sharedRides: 14, rating: 4.9 } }));
app.put('/api/profile', (req, res) => { for (const k of ['name', 'college', 'phone']) if (typeof req.body[k] === 'string') profile[k] = req.body[k].slice(0, 80); res.json(profile); });

app.use('/api', (_, res) => res.status(404).json({ error: 'Not found' }));
const PORT = process.env.PORT || 3000;
// Local run: `npm start`. On Vercel the app is exported and run as a serverless function.
if (require.main === module) app.listen(PORT, () => console.log(`NEXADRIVE running on http://localhost:${PORT}`));
module.exports = app;
