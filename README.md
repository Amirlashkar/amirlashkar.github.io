# Amirreza Lashkarboluki — CV website

A small, dependency-free **Go static site generator** that renders my CV into a
fast static site ready for GitHub Pages. Two tailored versions are published
from the same data:

| Page | URL (user site) | URL (project site) |
|---|---|---|
| Applied ML | `https://amirlashkar.github.io/` | `https://amirlashkar.github.io/cv/` |
| Medical AI | `https://amirlashkar.github.io/medical.html` | `https://amirlashkar.github.io/cv/medical.html` |

## How it works

- `data/cv.json` — all CV content (contact details, experience, awards, and one
  entry per variant: summary, projects, education, skills, PDF path).
- `templates/index.html` — one Go `html/template` page rendered once per variant.
- `main.go` — reads the JSON, renders `index.html` + `<variant>.html`, copies
  `static/` into `dist/`, and adds `.nojekyll` + `404.html`.
- `static/` — hand-written CSS, self-hosted fonts (Newsreader, IBM Plex Sans,
  IBM Plex Mono — latin subset), favicon, and the two résumé PDFs.
- `.github/workflows/pages.yml` — builds the site with Go and deploys `dist/`
  to GitHub Pages using the official Pages Actions.

Everything is generated at build time: GitHub Pages only receives static files,
so no Go server runs in production.

## Local development

```bash
go run .                                  # writes dist/
python3 -m http.server -d dist 8000       # preview at http://localhost:8000
```

Requires Go 1.24+. There are no third-party Go modules.

## Editing the CV

1. Change text in `data/cv.json` (re-upload PDFs to `static/pdf/` if they change).
2. Run `go run .` and preview.
3. Commit and push — the workflow rebuilds and redeploys automatically.

Design tokens (colours, type, spacing) live at the top of `static/style.css`.

## Deploy on GitHub Pages

The repository must be **public** on the GitHub Free plan. `gh` is not required;
do it once in the browser.

### Option A — user site at `https://amirlashkar.github.io` (recommended)

1. On GitHub, create a new **public** repository named exactly
   `amirlashkar.github.io` (all lowercase, matching your username).
2. Push this folder to it:

   ```bash
   git remote add origin git@github.com:Amirlashkar/amirlashkar.github.io.git
   git push -u origin main
   ```

3. In the repository: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**. No workflow selection is needed; the included
   `.github/workflows/pages.yml` runs on every push to `main`.
4. Wait for the **Deploy CV site to GitHub Pages** workflow to finish, then open
   `https://amirlashkar.github.io`.

### Option B — project site at `https://amirlashkar.github.io/cv`

1. Create a public repository named `cv` instead.
2. Point the remote at `git@github.com:Amirlashkar/cv.git`, push `main`, and set
   Pages → Source to **GitHub Actions** as above.
3. All paths in the template are relative, so the site works from `/cv/` with no
   extra configuration.

If you use a different GitHub username, update the links in the README only —
the site itself uses whatever URL it is served from.

### Custom domain (later)

Add a `CNAME` DNS record pointing `www.example.com` (or the apex A records) to
GitHub Pages, then set **Settings → Pages → Custom domain** and enable
**Enforce HTTPS**. GitHub stores the `CNAME` file in the Pages settings; editing
files in the repo is not required.

## Notes

- Pages limits: ~1 GB published site, 100 GB/month soft bandwidth, 10-minute
  deploy timeout.
- The two PDFs are copied from `AI_Made/` into `static/pdf/` for the download
  buttons; replace them when the résumés are updated.
- Fonts are self-hosted under the SIL Open Font License so the site has no
  external requests and renders identically in Iran and elsewhere.
