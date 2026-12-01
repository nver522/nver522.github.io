# Nick Verri — Portfolio

A plain HTML/CSS/JavaScript site with no framework and no build step. Open `index.html` in a browser and it works.

```
website/
├── index.html            The whole site: an About tab and a Projects tab
├── data/
│   ├── projects.js       ← ALL project content lives here
│   └── site.js           ← tagline + About tab links
├── media/<project-slug>/ Web-ready media the site loads
├── media-src/<slug>/     Your raw screenshots/recordings (not uploaded)
├── tools/optimize-media.sh
├── css/style.css         Colours/fonts are variables at the top
└── js/main.js            Builds the project sections (no need to edit)
```

## Preview it locally

Double-click `index.html`, or run a tiny local server from this folder:

```bash
python3 -m http.server 8000      # then open http://localhost:8000
```

## Add a project

1. Open `data/projects.js`.
2. Copy one whole `{ ... },` block and paste it into the list where you want the project to appear. Order in the file = order on the site.
3. Edit the fields. Use the GitHub repo description as `description`. The `slug` must be unique: lowercase with dashes, e.g. `ray-tracer`.
4. Create `media/<slug>/` and add the media (next section).

Set `links: []` to show no buttons, or add some:

```js
links: [
  { label: "Source", url: "https://github.com/you/repo" },
  { label: "Download", url: "https://you.itch.io/game" },
],
```

Set `aspect` to the shape of the app window (`"3 / 2"` for 1200×800, `"4 / 3"` for 800×600, `"16 / 9"` for 1920×1080, `"1 / 1"` for a square window) so the media frames fit without black bars.

## Add or swap media

Each project expects these files (names are set in `projects.js`):

| File | What |
|---|---|
| `media/<slug>/demo.mp4` | Demo video, 10–20 s, no sound needed (it plays muted) |
| `media/<slug>/poster.webp` | Still image shown before the video plays |
| `media/<slug>/shot-1.webp` … `shot-3.webp` | 2–3 screenshots |

**Anything missing shows on the site as a dashed "PLACEHOLDER" box with the exact file path it's waiting for.** Add the file and the box becomes the real thing; you don't need to change any code.

### The easy way (one command)

1. Drop your raw files into `media-src/<slug>/`, named `shot-1.png`, `shot-2.png`, `shot-3.png` and `demo.mp4` (`.mov`/`.mkv` also work).
2. From the `website` folder run:

   ```bash
   ./tools/optimize-media.sh
   ```

This converts screenshots to WebP (max 1600 px wide), shrinks the video to a muted H.264 MP4 (max 1280 px, streams quickly), and grabs a poster frame at the 1-second mark. Put a `poster.png` in the folder if you'd rather pick your own. It needs [ffmpeg](https://ffmpeg.org/download.html).

Raw files in `media-src/` are ignored by git, so they never get uploaded.

### Without the script

- Screenshots: export as WebP or JPG at ≤1600 px wide using [squoosh.app](https://squoosh.app).
- Video: in [HandBrake](https://handbrake.fr), use the "Web" preset, set width ≤1280 and remove the audio track, then save as `demo.mp4`.

If you use `.jpg` instead of `.webp`, update the file names in `projects.js` to match.

### Alt text

Each screenshot has an `alt` description in `projects.js`. Screen readers read it aloud and the lightbox shows it as a caption. The current descriptions match the suggested shots below, so if your screenshot shows something different, update its `alt`.

Suggested shots:

- **Multiplayer Minesweeper:** (1) a multiplayer game with other cursors visible, (2) the game options screen, (3) the waiting lobby. Video: host, join from a second client, clear part of the board together.
- **Physics Engine:** (1) dragging a box into another one, (2) the partition grid (press **P**), (3) centers of mass (press **C**). Video: grab, fling and collide shapes.
- **Sand Simulation:** (1) sand sliding down the zigzag, (2) sand dropped on the right, (3) water dropped on the right. Video: start from an empty grid, draw a zigzag of three ramps on the left, pour sand down it, then drop sand and water on the right.

## Other edits

- **Tagline under your name** (About tab): `data/site.js` → `tagline`.
- **Links** (under the about text): `data/site.js` → `links`. They only appear once there's at least one link.
- **About text** (under your name): edit the paragraphs in `index.html` between the `ABOUT TEXT` comments.
- **Linking to a tab:** `yoursite.com/#projects` opens the Projects tab; `yoursite.com/#sand-simulation` opens it at that project (any project `slug` works).
- **Colours / fonts:** the variables at the top of `css/style.css`. `--accent` is the blue.

## Deploy for free

The whole `website` folder is the site. Deploy just this folder, not the parent folder with your project source code.

**Netlify (fastest, no git needed):** go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the `website` folder onto the page. You get a live URL straight away. To update, drag the folder again (or connect a repo, as below).

**Vercel:** push the `website` folder to a GitHub repo, then at [vercel.com/new](https://vercel.com/new) import the repo. Choose framework "Other", leave the build command empty and set the output directory to `./`. Every push redeploys.

**GitHub Pages:**

```bash
cd website
git init && git add . && git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/<you>/<you>.github.io.git
git push -u origin main
```

Then in the repo go to **Settings → Pages → Source: Deploy from a branch → main / (root)**. If the repo is named `<you>.github.io`, the site will be at `https://<you>.github.io`.

Keep videos small (the script targets a few MB each). GitHub rejects single files over 100 MB.

## What's built in

- About / Projects tabs (arrow keys switch between them; the address bar updates so tabs can be linked).
- Mobile-first, responsive layout; semantic HTML; skip link; visible keyboard focus; alt text on every image.
- Videos load only as you scroll near them, never autoplay, are muted, and pause when you scroll away.
- Screenshots lazy-load and open in a keyboard-friendly lightbox (Esc closes, ← → move between screenshots).
- Subtle hero entrance, fade-in on scroll and hover effects. All of them switch off for visitors who've set "reduce motion".
