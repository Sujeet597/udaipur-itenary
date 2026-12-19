# udaipur-itenary

Trip website for Udaipur, 24–27 Dec: night drive plan, 2-day itinerary, hotel voting and location sharing.

## Run with hotel voting

Votes are stored in SQLite (`votes.db`) by `server.js`. It needs Node 22.5 or newer and has no npm dependencies.

```
node server.js
```

Open http://localhost:3000. Set `PORT` or `DB_FILE` environment variables to change the port or database file.

GitHub Pages can only host `index.html`; voting there shows as offline unless `VOTE_SERVER` in `index.html` points to a running copy of `server.js` (it must be https).
