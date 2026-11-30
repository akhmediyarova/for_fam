> The app interface and sample film descriptions are in Russian. To add a film, edit `movies.json` (keep each `id` unchanged).

# Mom's Cinema 🍿
A free, mobile-first installable website for one special movie viewer. No Flask, server, subscriptions or user accounts required.

## Features
- Your curated list only: manually edit `movies.json`.
- Add to watchlist and mark as watched. Watched posters turn grayscale.
- Tap poster to view film description and open a link you supply.
- Progress persists in **that iPhone's own browser/app storage**. It **does not sync across devices**, and deleting site data may erase it.
- Add to Home Screen in Safari for an app-like experience.

## Run locally on your Mac
1. Unzip the folder, open **Terminal**, and `cd` into `moms-cinema`.
2. Run `python3 -m http.server 8000`.
3. Visit `http://localhost:8000` in your browser. (Do not open `index.html` directly from Finder, as JSON fetch might fail.)

## Add movies
Open `movies.json`. Copy an existing object, and change its fields. Every movie must have a **unique** and **never-changing** `id`, e.g. `my-favorite-film-2001`. Do not rename an existing id after your mom starts using the app or her watched status will become disconnected.

```json
{
  "id": "example-movie-2026",
  "title": "Example Movie",
  "year": 2026,
  "type": "Movie",
  "genre": "Drama · Mystery",
  "description": "A short recommendation written by you.",
  "poster": "https://example.com/your-authorized-poster.jpg",
  "watchUrl": "https://example.com/legal-watch-page"
}
```

`poster` is optional: leave `""` for a pretty text poster. The image URL must be a public HTTPS image URL that permits loading from other sites. `watchUrl` is optional: leave `""` until you choose a licensed streaming page; the button stays disabled. We don't embed unauthorized streaming players.

## Publish for free on GitHub Pages
1. Create a **new public GitHub repository** named `moms-cinema` (separate from `movie-tv-tracker`). On GitHub Free, a Pages repository must be public.
2. Upload the **contents** of this folder into the repository root (not the enclosing directory).
3. Go to **Settings → Pages → Build and deployment → Deploy from a branch**. Choose **main** and **/(root)**, then save.
4. Once deployed, the link normally looks like `https://YOUR-USERNAME.github.io/moms-cinema/`.
5. On your mom's iPhone, open that link in **Safari**, then Share → **Add to Home Screen** (on newer iOS, enable **Open as Web App** if offered), then Add.
6. To add or edit recommendations, edit `movies.json` in the repository and commit. She'll see updates when she next loads the app online. It can take a little time for Pages and browser caches to refresh.

**Important:** This is a public recommendations list. Do not put secrets, private links, API keys, or personal data in `movies.json`.

## Limitations / planned upgrades
- This deliberately has no user accounts or backend; status lives only on the device. Safari may remove website data in certain circumstances.
- The starter offers external streaming links, not an embedded player. Only providers that legally allow embedding could be used in a future version.
- No built-in admin interface yet. You add recommendations by editing JSON; a future version can add a password-protected admin panel with a backend if needed.
