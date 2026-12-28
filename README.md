# Amirreza Lashkarboluki — Personal Website & CV

Personal site and interactive CV for **Amirreza Lashkarboluki**, machine learning
engineer and AI researcher.

| Page | Live URL |
|---|---|
| Applied ML | https://amirlashkar.github.io/ |
| Medical AI | https://amirlashkar.github.io/medical.html |

Both pages are generated from a single content file and share the same layout,
with a focused variant for Applied ML and Medical AI. Each has its own
downloadable PDF résumé.

## Stack

- **Go 1.24+**, standard library only — a small `html/template` static site
  generator, no third-party modules.
- **Vanilla CSS** retro-pixel theme — midnight navy canvas, bitmap display type,
  coral-orange accent, sparse pixel motifs — with self-hosted fonts (Pixelify
  Sans, IBM Plex Sans, IBM Plex Mono — latin subset, SIL Open Font License).
- **No client-side framework and no external requests**; everything needed is
  bundled at build time.

## Layout

```
data/cv.json              All CV content and both variants (summary, projects, skills, PDF path)
templates/index.html      Single Go template rendered once per variant
main.go                   Builds HTML pages, copies assets, adds 404.html and .nojekyll
static/                   CSS, favicon, fonts, pixel skyline art, and PDF résumés
.github/workflows/        GitHub Actions workflow that builds dist/ and publishes it
go.mod                    Module definition (no dependencies)
```

## Local development

```bash
go run .                                # build static files into dist/
python3 -m http.server -d dist 8000     # preview at http://localhost:8000
```

## Updating content

1. Edit `data/cv.json` — contact details, experience, awards, and the
   per-variant sections.
2. Replace the PDFs in `static/pdf/` when the résumés change.
3. Run `go run .` and preview `dist/`.
4. Commit and push; the site is rebuilt automatically.

Design tokens (colours, typography, spacing) live at the top of
`static/style.css`.

## Credits

CV content © Amirreza Lashkarboluki. Fonts are self-hosted under the
SIL Open Font License.