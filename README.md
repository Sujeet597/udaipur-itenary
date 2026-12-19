# udaipur-itenary

Trip website for Udaipur, 24–27 Dec: night drive plan, 2-day itinerary, hotel voting and location sharing.

## Hotel voting on GitHub Pages (Google Sheet)

GitHub Pages only hosts files, so votes are saved in a Google Sheet:

1. Create a Google Sheet, open **Extensions → Apps Script**, paste `google-sheet-votes.gs`, save.
2. **Deploy → New deployment → Web app**, Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
3. In `index.html` set `const VOTE_SERVER = '<that URL>';`, commit and push.

## Run locally with SQLite instead

Votes are stored in SQLite (`votes.db`) by `server.js`. It needs Node 22.5 or newer and has no npm dependencies.

```
node server.js
```

Open http://localhost:3000. Set `PORT` or `DB_FILE` environment variables to change the port or database file.

GitHub Pages can only host `index.html`; voting there shows as offline unless `VOTE_SERVER` in `index.html` points to a running copy of `server.js` (it must be https).
