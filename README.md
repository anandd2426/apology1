# Letter book

## Run it
Needs Node 20+. `npm install`, then `npm run dev`. Production build: `npm run build` (output in `dist/`).

## Change things
- Covers: replace `front.jpg` and `back.jpg` (same names).
- Music: replace `audio.mp3` in this folder. Use audio you're allowed to share publicly.
- Letter: `letter.txt`. Blank line = new paragraph, `===` = new page.
- Cover title: `TITLE` in `Book.jsx`.

## Deploy to GitHub Pages
1. Push everything (including `.github` and `package-lock.json`) to the `main` branch.
2. On GitHub: Settings → Pages → Source → **GitHub Actions**.
3. Wait for the Actions run to finish; it shows your site address.

Anyone with the link can read the site, and a public repository also exposes the letter.
