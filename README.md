# FTTB 2.0 (static site)

No build step, no backend. Deploy the folder as a **Static Site** (Render, Netlify, GitHub Pages...).

- `index.html` is the app shell. Pages are hash routes (`#news`, `#games`...). Feature scripts in `assets/js/` load only when a page is opened.
- `data/players.json` (groups of Wikipedia titles, about 170 players) and `data/quiz.json` hold the content. Add players (Wikipedia titles) to a group or quiz rows `[category, question, correct, wrong, wrong, wrong]` there.
- `CONFIG` in `assets/js/core.js`: site URL, music file name, contact email.
- Put your song file (`Lamine Ballon DOR Vini Jr.m4a`) in the same folder as `index.html`.
- After changing files, bump `V` in `sw.js` so phones fetch the update.
- The service worker needs HTTPS (or localhost). To test locally: `python3 -m http.server 8000`.

## Watch page (licensed streams play inside FTTB)
FTTB cannot create match video itself: someone must hold the rights and supply the feed. Once you have a licensed stream URL, add it to `data/streams.json` (see `data/streams.example.json`):
- `kind: "hls"` plays a `.m3u8` URL in FTTB's own player (hls.js is bundled in `assets/js/vendor`, loaded only when needed).
- `kind: "iframe"` / `"youtube-channel"` / `"youtube-video"` embed a provider's licensed player inside the page.
- A `match` block (team names, optional league and time window) attaches the stream to the fixture, so a **Watch on FTTB** button appears on that match automatically.
Notes: DRM-protected streams (Widevine/FairPlay) and streams that do not allow cross-origin playback will not work; the host must send CORS headers. For your own productions use a streaming service (for example Cloudflare Stream, Mux or AWS IVS) to get an HLS URL.

## Competitions
`data/leagues.json` lists every competition the Live page can query (ESPN slugs, grouped by region). Add or remove rows freely; unknown slugs are skipped.
