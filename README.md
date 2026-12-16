# FTTB 2.0 (static site)

No build step, no backend. Deploy the folder as a **Static Site** (Render, Netlify, GitHub Pages...).

- `index.html` is the app shell. Pages are hash routes (`#news`, `#games`...). Feature scripts in `assets/js/` load only when a page is opened.
- `data/players.json` (groups of Wikipedia titles, about 170 players) and `data/quiz.json` hold the content. Add players (Wikipedia titles) to a group or quiz rows `[category, question, correct, wrong, wrong, wrong]` there.
- `CONFIG` in `assets/js/core.js`: site URL, music file name, contact email.
- Put your song file (`Lamine Ballon DOR Vini Jr.m4a`) in the same folder as `index.html`.
- After changing files, bump `V` in `sw.js` so phones fetch the update.
- The service worker needs HTTPS (or localhost). To test locally: `python3 -m http.server 8000`.

## Watch page (official streams only)
FTTB does not link to unlicensed re-stream sites. Add streams you are allowed to show in `data/streams.json`:
`{"streams":[{"name":"Broadcaster Live","type":"youtube-channel","id":"UCxxxxxxxxxxxxxxxxxxxxxx"}]}`
(`youtube-channel` plays the channel while it is live; `youtube-video` takes a video id). The page also lists each match's broadcasters from ESPN's feed.
