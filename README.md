# Haseeb Butt — Portfolio

Personal software engineer portfolio designed in the **International Typographic Style (Swiss Design)** using plain HTML, CSS, and vanilla JavaScript — zero build step required.

## File Structure

```text
haseeb-butt-portfolio/
├── index.html          # Semantic HTML5 markup & meta tags
├── css/
│   └── style.css       # 12-column grid, 8px baseline, light/dark themes
├── js/
│   └── main.js         # Theme toggle, mobile nav, filter, copy email, PKT clock, grid overlay
├── assets/
│   ├── favicon.svg     # Swiss typographic SVG favicon
│   └── profile.jpg     # Drop your portrait photo here (optional)
└── README.md
```

## Run Locally

### Option 1 — Python (recommended)
Open a terminal inside this folder and run:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

*(If `python` isn't found on your system, try `python3 -m http.server 8000` or `py -m http.server 8000`.)*

### Option 2 — Node (`npx serve`)
```bash
npx serve
```

Then open the localhost URL printed in your terminal (usually [http://localhost:3000](http://localhost:3000)).

## Adding Your Profile Photo

Drop your photo into `assets/` and name it **`profile.jpg`**. It will automatically replace the Swiss typographic placeholder inside section `01 About` and render in crisp grayscale.

## Features

- **Strict Swiss Design:** 12-column CSS grid (4 columns on mobile), 8px spacing unit, thin `1px` hairline rules, flush-left typography, zero gradients, zero shadows, zero rounded corners.
- **Typography:** `Inter` via Google Fonts with offline system fallback (`Helvetica Neue, Helvetica, Arial, sans-serif`).
- **Dark Mode Toggle:** Persists preference in `localStorage` and respects system color scheme. WCAG AA contrast verified in both themes.
- **Grid Inspector:** Click **Show Grid** in the footer to overlay the live 12-column / 4-column Swiss grid.
- **Accessible & Fast:** Skip link, semantic landmarks, keyboard navigation, visible `:focus-visible` outlines, reduced-motion support, and zero JS frameworks.
