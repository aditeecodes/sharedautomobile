# NEXADRIVE backend (demo)

Express API with in-memory data. Resets when the server restarts. No database, real GPS or real emergency calls.

    npm install
    npm start        # http://localhost:3000

The folder `public/` holds the frontend (index.html, style.css, script.js) and is served by the server.
The frontend still uses its own mock data; call these endpoints with fetch() to connect it.

Endpoints: GET /api/passengers, GET /api/groups, GET /api/groups/:id, POST /api/fare,
POST /api/groups/:id/join|leave|confirm, POST/GET /api/bookings, PATCH /api/bookings/:id/status,
POST /api/pin/verify, GET/POST/DELETE /api/contacts, POST /api/incidents, POST /api/sos, GET/PUT /api/profile
