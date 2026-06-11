# Family Tree Maker — Technical Specification

## 1. Purpose

A standalone web application that lets a user build a **direct lineage family tree** for a **Canadian citizenship-by-descent application**. The tree traces the line from an original Canadian citizen down to the applicant, and can be exported as a professional-looking **PDF**.

---

## 2. Core Concepts & Terminology

### 2.1 Generation labels

- The **original Canadian citizen** is labeled **G0** and sits at the **top** of the tree.
- Each descending generation is labeled **G1, G2, G3, …** down to the applicant (the user), who is the lowest generation.
- The line runs **ancestor → descendant** (G0 at top, applicant at bottom). The applicant *descends from* the G0 citizen.
- Generations are added downward indefinitely until the user stops.

### 2.2 Lineage vs. spouse

- Each generation has exactly **one lineage person** — the individual through whom citizenship descends. Only the lineage person carries the **G-label** (G0, G1, …).
- Each lineage person (every generation down to and including the applicant) may optionally have a **spouse**.
- A spouse is **not** part of the citizenship lineage:
  - The spouse box carries **no generation label**.
  - The spouse box is **visually distinguished** from the lineage person (e.g., a subtler border / muted header, and a small "Spouse" tag).
  - The spouse connects with a line **only to their own lineage partner** (a horizontal marriage link). The spouse has **no connecting line into the vertical Canadian lineage** — the parent→child line runs only through the labeled lineage person. The vertical line descending to the next generation attaches to the **lineage person**, never to the spouse.
- **Important rule for parents:** when the user adds a parental couple, only **one** of the two is connected to the Canadian lineage. The lineage parent is the labeled generation person; the other parent is entered as that person's spouse.

### 2.3 Multiple G0s

- G0 supports **one or two** people (e.g., a married couple who were both Canadian citizens).
- If two G0s are present, the **red maple leaf** background (see §5.2) appears behind **both** of them.
- When only one G0 exists, the other slot at G0 behaves like a normal optional spouse (no maple leaf, no label) — i.e., a single citizen married to a non-citizen.

---

## 3. Per-Person Data Fields

Every person box (lineage or spouse) captures:

| Field | Type | Required | Notes |
|---|---|---|---|
| Name | text | yes | Full name |
| Date of birth | date | no | |
| Date of death | date | no | Only relevant if deceased; leave blank otherwise |
| Place of birth | text | no | |
| Gender | enum: `male` \| `female` | yes | Drives which silhouette renders |

### 3.1 Silhouette behavior

- Each person box displays a **silhouette image** alongside the biographical fields.
- **Male** selection → empty **male** silhouette. **Female** selection → empty **female** silhouette.
- Only these two options exist (no third/neutral option).
- The silhouette sits inside the person's box together with the biographical information.

---

## 4. Application Behavior

### 4.1 Tree building (UI)

- Start with the **G0** generation (one person, with the option to add a second G0 and/or a spouse per §2.3).
- A control to **add the next generation down** (adds a new lineage person at G(n+1)).
- For any lineage person, a control to **add a spouse**.
- Ability to **edit** any person's fields and **remove** a person/generation.
- Removing a generation should sensibly handle the generations below it (e.g., either block removal of a middle generation or re-label remaining generations — see Open Items §8).

### 4.2 Persistence

- All entered data is saved to **`localStorage`** so the tree survives page refreshes.
- No backend. **All data stays client-side** in the browser; nothing is transmitted to a server. (This matters because personal/biographical data is involved.)
- Provide a way to **clear/reset** the saved tree.

### 4.3 PDF export

- A **Download as PDF** action renders the current tree to a professional PDF.
- PDF generation is **entirely client-side** (no server round-trip).
- The PDF should preserve the on-screen layout: generation labels, person boxes, silhouettes, the maple-leaf background behind G0, and connecting lines between generations/spouses.
- PDF should be legible and print-friendly (sensible page size, e.g. A4/Letter; handle trees taller than one page gracefully — see Open Items §8).

---

## 5. Visual Design

### 5.1 Overall look

- **Professional** appearance suitable for an official application supplement.
- Clean typography, clear generation labels, and visible **connector lines** showing parent→child lineage and lineage↔spouse pairing.

### 5.2 Canadian maple leaf

- A **red Canadian maple leaf** appears **behind** the G0 person (or both G0 people if two exist), visually marking them as the Canadian citizen(s).
- The leaf is a background element behind the box(es); biographical text and silhouette remain clearly readable on top.

### 5.3 Person box

- Each box contains: the silhouette (male/female), the name, and the other biographical fields.
- Lineage boxes show the **G-label**; spouse boxes show a **"Spouse"** tag and no G-label, with a visually muted treatment.

---

## 6. Technical Constraints

- **Standard web app.** Tech stack is **left open** to the implementer (e.g., plain HTML/CSS/JS, or a framework such as React — implementer's choice).
- **Client-side only**: no backend, no network calls for data or PDF.
- Persistence via **`localStorage`**.
- Client-side PDF generation (implementer may choose an appropriate library, e.g. a print-to-PDF approach or a JS PDF/canvas library).

---

## 7. Acceptance Criteria

1. User can create a G0 citizen at the top, optionally a second G0, and add generations downward to the applicant.
2. Only lineage people are labeled G0…Gn; spouses are unlabeled, tagged "Spouse," and visually distinct.
3. A spouse connects by a line only to their own lineage partner (horizontal marriage link); the vertical parent→child line attaches only to the lineage person, never to the spouse.
4. When adding a parental couple, exactly one parent is the labeled lineage person and the other is their spouse.
5. Each person captures name, DOB, DOD (optional), place of birth, and gender (male/female).
6. Selecting male shows the male silhouette; selecting female shows the female silhouette.
7. A red maple leaf renders behind the G0 person(s) only.
8. Data persists across refreshes via localStorage and can be reset.
9. The tree can be downloaded as a professional, legible PDF entirely client-side.
10. No data leaves the browser.

---

## 8. Open Items / Decisions for the Implementer

These were not specified and need a sensible default or a product decision:

- **Mid-tree deletion:** what happens to lower generations when a middle generation is removed (block it, or cascade-delete and re-label)?
- **Multi-page PDF:** how very tall trees paginate (scale to fit one page vs. split across pages).
- **Page size/orientation** for the PDF (Letter vs A4; portrait vs landscape).
- **Date format** displayed (e.g., ISO `YYYY-MM-DD` vs localized).
- **Validation** rules (e.g., DOD must be after DOB; required-field enforcement before export).
- **Silhouette art:** source/style of the two silhouette images.
