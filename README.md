# Amirreza Lashkarboluki — Personal Website & CV

Personal site and interactive CV for **Amirreza Lashkarboluki**, machine learning
engineer and AI researcher.

| Page | Live URL |
|---|---|
| Applied ML | https://amirlashkar.github.io/ |
| Medical AI | https://amirlashkar.github.io/medical.html |
| Personal Lab | `lab.html` |

The two CV pages are generated from a single content file and share the same layout,
with a focused variant for Applied ML and Medical AI. Each has its own
downloadable PDF résumé. The Personal Lab houses books, everyday automation experiments,
and annual reflections.

## Stack

- **Go 1.24+**, standard library only — a small `html/template` static site
  generator, no third-party modules.
- **Vanilla CSS** retro-pixel theme — midnight navy canvas, bitmap display type,
  coral-orange accent, animated graph / neural-particle hero artwork, and
  pixel-block CV overview — with self-hosted fonts (Pixelify
  Sans, IBM Plex Sans, IBM Plex Mono — latin subset, SIL Open Font License).
- **No client-side framework and no external requests**; everything needed is
  bundled at build time.

## Layout

```
data/cv.json              All CV content and both variants (summary, projects, skills, PDF path)
data/lab.json             Personal Lab books, experiments, and annual reflections
templates/index.html      Single Go template rendered once per variant
templates/lab.html        Personal Lab template
main.go                   Builds HTML pages, copies assets, adds 404.html and .nojekyll
static/                   CSS, canvas hero art, reflection image, fonts, PDFs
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
2. Edit `data/lab.json` for the Personal Lab; images live in `static/art/`.
3. Replace the PDFs in `static/pdf/` when the résumés change.
4. Run `go run .` and preview `dist/`.
5. Commit and push; the site is rebuilt automatically.

Design tokens (colours, typography, spacing) live at the top of
`static/style.css`. Original canvas artwork is implemented in `static/hero.js`;
animations honor reduced-motion preferences and include a pause control. The
footer chart counts actual entries from the CV content, not skill proficiency.

## Credits

CV content © Amirreza Lashkarboluki. Fonts are self-hosted under the
SIL Open Font License.
