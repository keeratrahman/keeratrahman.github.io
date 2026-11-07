# keeratrahman.github.io

Personal website for Keerat Rahman, live at **https://keeratrahman.github.io**.

It's a plain static site (HTML + CSS + vanilla JavaScript) with **no build step**. GitHub Pages serves the files
as-is, so whatever you see locally is exactly what gets deployed.

```
index.html          ← all page content (edit text here)
styles/style.css    ← all styling; theme colors are CSS variables at the top
scripts/main.js     ← interactivity (particles, filters, modal, terminal, …)
images/             ← photos and logos (use lowercase file names, no spaces)
```

## Run it locally (Windows or macOS)

Pick **any one** of these. They all work the same on both operating systems.

### Option A: VS Code Live Server (easiest)
1. Open the folder in VS Code. It will suggest the recommended extensions, so accept **Live Server**.
2. Right-click `index.html` → **Open with Live Server** (or click **Go Live** in the status bar).
3. The page opens at http://127.0.0.1:5500 and reloads whenever you save.

### Option B: npm (needs [Node.js](https://nodejs.org) LTS)
```bash
npm install
npm start
```
Opens http://127.0.0.1:5500 with live reload.

### Option C: Python (no installs if you already have Python)
```bash
# macOS / Linux
python3 -m http.server 5500

# Windows (PowerShell or cmd)
py -m http.server 5500
```
Then visit http://localhost:5500. (No auto-reload; just refresh.)

> Opening `index.html` by double-clicking also works for a quick look, but a local server is closer to how
> GitHub Pages behaves.

## Deploy

Commit and push to `main`. GitHub Pages publishes automatically within a minute or two.

## Cross-platform notes

- **Line endings:** `.gitattributes` and `.editorconfig` force LF everywhere, so switching between Windows and
  macOS won't produce whole-file diffs. If an old Windows clone shows every file as modified, run
  `git add --renormalize .` once.
- **File names are case-sensitive on GitHub Pages** (Linux) even though Windows and macOS usually aren't.
  `Images/Photo.JPG` and `images/photo.jpg` are different files once deployed, so keep image names lowercase
  and avoid spaces.
- **Images:** keep photos under ~500 KB. On macOS you can resize with
  `sips -Z 1200 input.jpg --out output.jpg`; on Windows, use Paint → Resize or https://squoosh.app.

## Editing content

- **Experience / projects / skills:** edit `index.html`. Each project is an `<article class="project">`;
  its `data-category` (`security`, `ml`, `software`) drives the filter buttons, and its `.tags` power the
  skill-chip links and the terminal's `projects` command automatically.
- **Skill chips:** `data-skill` lists the project tags (lowercase, `|`-separated) a chip should match.
  Chips with no matching project are shown as plain, non-clickable labels.
- **Typing animation phrases:** the `phrases` array in `scripts/main.js`.
- **Colors:** the `:root` (dark) and `[data-theme="light"]` variables at the top of `styles/style.css`.
