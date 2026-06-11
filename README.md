# Family Tree Maker — Canadian Citizenship by Descent 🍁

A standalone, client-side web app for building a **direct lineage family tree** to support a
**Canadian citizenship-by-descent application**. The tree traces the line from an original
Canadian citizen (**G0**) down to the applicant, and exports to a clean, print-ready **PDF**.

All data stays in your browser. There is no backend and no network call — biographical data is
never transmitted anywhere.

## Features

- **Generational lineage** — G0 (the original Canadian citizen) sits at the top; add generations
  downward (G1, G2, …) to the applicant. Only the lineage person in each generation carries the
  G-label.
- **Spouses** — each lineage person may have an optional spouse, shown with a muted style, a
  "Spouse" tag, no G-label, and a horizontal marriage link (never connected to the vertical
  parent→child line).
- **One or two G0 citizens** — support a married couple who were both citizens; the red maple-leaf
  background renders behind each citizen. A non-citizen partner at G0 is treated as an ordinary
  spouse.
- **Per-person fields** — name (plus maiden name for women), gender (male/female silhouette), date
  of birth, date of death, and place of birth.
- **Edit / remove** any person or generation, with cascade re-labeling when a middle generation is
  removed.
- **Local persistence** — the tree is saved to `localStorage` and survives refreshes; a reset
  control clears everything.
- **Client-side PDF export** — US Letter portrait, with automatic pagination for trees too tall for
  one page (it slices across pages rather than shrinking text below a legible size).

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vitejs.dev/) build tooling
- [`html-to-image`](https://github.com/bubkoo/html-to-image) + [`jspdf`](https://github.com/parallax/jsPDF) for client-side PDF generation
- CSS Modules for styling
- No backend; persistence via `localStorage`

## Getting started

```bash
npm install
npm run dev      # start the Vite dev server
```

Then open the URL Vite prints (default <http://localhost:5173>).

### Scripts

| Command           | Description                                              |
| ----------------- | ------------------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload                    |
| `npm run build`   | Type-check (`tsc --noEmit`) and produce a `dist/` build |
| `npm run preview` | Preview the production build locally                    |

## Project layout

```
src/
  App.tsx                  Top-level UI: dialogs, toolbar, export wiring
  types.ts                 Person / Generation / TreeState models
  hooks/useTreeStore.ts    Reducer-backed tree state + localStorage sync
  lib/
    treeOps.ts             Pure tree mutations (add/remove/update, re-labeling)
    storage.ts             localStorage load/save/clear with validation
    validation.ts          Field validation (e.g. DOD after DOB)
    pdfExport.ts           Render tree to a paginated US Letter PDF
  components/              TreeView, GenerationRow, PersonCard, dialogs, toolbar, icons
  assets/                  Male/female silhouettes, maple-leaf SVG

scripts/                   Dev-only Playwright smoke drivers (screenshots, PDF checks)
family-tree-maker-spec.md  Full technical specification
```

## Data & privacy

Everything you enter is stored only in this browser's `localStorage` (key `canFamilyTree:v1`) and
rendered to PDF entirely on the client. Nothing is sent to a server. Use the reset control to
permanently delete the saved tree.

## Specification

See [`family-tree-maker-spec.md`](./family-tree-maker-spec.md) for the complete spec, including
terminology, data fields, visual design, and acceptance criteria.
