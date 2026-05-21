# UX & Accessibility Review — Vista a Card per gli Item

**Branch:** `feature/frontend-items-card-view`
**Reviewer:** ui-ux-reviewer agent
**Rounds:** v1 (2026-05-21, build stale) → **v2 (2026-05-21, HEAD 40aa772)**
**App URL:** http://localhost:5173/items

---

## v2 Screenshots (HEAD 40aa772)

All in `docs/project_context/items-card-view/screenshots/v2/`.

| #   | File                        | Viewport | Description                                    |
| --- | --------------------------- | -------- | ---------------------------------------------- |
| 01  | `01-desktop-table.png`      | 1440×900 | Table view — toggle now inline with Add Item   |
| 02  | `02-header-table.png`       | 1440×900 | Header close-up, table active                  |
| 03  | `03-desktop-card.png`       | 1440×900 | Card view active, 2-column grid                |
| 04  | `04-header-card.png`        | 1440×900 | Header close-up, card active                   |
| 05  | `05-card-grid.png`          | —        | `<ul aria-label="Items">` grid close-up        |
| 06  | `06-card-closeup.png`       | —        | Single `<li>` card                             |
| 07  | `07-toggle-card-active.png` | —        | Toggle: card button active (teal)              |
| 08  | `08-toggle-focus.png`       | —        | Toggle with card button focused                |
| 09  | `09-card-hover-actions.png` | —        | Card with actions menu button visible          |
| 10  | `10-tablet-card.png`        | 768×1024 | Tablet: 2-column grid                          |
| 11  | `11-mobile-card.png`        | 375×812  | Mobile: 1-column grid, header wraps to 2 lines |
| 12  | `12-mobile-table.png`       | 375×812  | Mobile: table view                             |

---

## Verdict: PASS_WITH_NITS

All Critical and Major issues from v1 are resolved or declared non-goals.
Two open Minors remain (touch visibility of Copy ID, `CardTitle` heading
semantics). One new Nit identified in this round (trailing space in aria-label).
No regressions detected.

---

## Finding Status Table

| ID    | Original severity | Description                                                | v2 Status                                                        |
| ----- | ----------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| M-1   | Major             | Toggle rendered outside header                             | **RESOLVED**                                                     |
| C-1   | Critical          | No aria-label on actions menu button                       | **RESOLVED**                                                     |
| M-2   | Major             | Card grid missing list semantics                           | **RESOLVED**                                                     |
| M-4   | Minor (partial)   | Copy ID invisible on touch                                 | **PARTIALLY RESOLVED** — keyboard fixed; touch follow-up tracked |
| n-1   | Nit               | ButtonGroup aria-label not in DOM                          | **RESOLVED** — confirmed `"View mode"` present in DOM            |
| M-3   | Major             | View preference not persisted                              | **NON-GOAL** — explicit design decision, not re-flagged          |
| m-1   | Minor             | CardTitle is a div, not heading                            | **OPEN**                                                         |
| m-3   | Minor             | Pagination: columns:[] architecture                        | **OPEN** — acknowledged, low priority                            |
| m-4   | Minor             | "No description" placeholder inconsistent with table       | **OPEN**                                                         |
| h-fix | —                 | Card height uniform (h-full)                               | **VERIFIED** — both cards measure 156 px                         |
| NEW-1 | Nit               | Trailing whitespace in item.title propagates to aria-label | **NEW**                                                          |

---

## Resolved Findings (v2 verification)

### M-1 — Toggle placement (RESOLVED)

Screenshot `02-header-table.png` and `04-header-card.png` confirm the toggle
(`ButtonGroup`) is now a direct child of the `flex items-center gap-2` wrapper,
which is the second child of the `justify-between` header row. DOM measurement:
`btnGroupTop: 112`, `addItemTop: 112` — same vertical position, same row.
`toggleInsideHeader: true`.

### C-1 — Actions menu aria-label (RESOLVED)

DOM measurement confirms:

```
"Actions for Walid's First Item"   (item 1)
"Actions for First Item "          (item 2 — trailing space, see NEW-1)
```

Both buttons now carry `aria-label`, `aria-haspopup="menu"`, and
`aria-expanded`. WCAG 4.1.2 satisfied.

### M-2 — List semantics (RESOLVED)

`ItemsCardGrid.tsx:25-32` now renders `<ul aria-label="Items" className="grid ... list-none p-0 m-0">`.
`ItemCard.tsx:20` wraps each card in `<li>`. DOM confirmed: `ulExists: true`,
`liTags: ["LI","LI"]`. Native list semantics established without redundant ARIA roles.

### M-4 — Copy ID keyboard access (PARTIALLY RESOLVED)

`CopyId.tsx:16` now has `group-focus-within:opacity-100`. Keyboard users can
Tab into the copy button and it becomes visible. Confirmed in class list:
`"opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"`.

The touch gap (no `@media (hover: none)` rule) remains open as a tracked
follow-up — correctly scoped out of this iteration.

### n-1 — ButtonGroup aria-label (RESOLVED)

`btnGroupAriaLabel: "View mode"` confirmed in DOM. The v1 null reading was a
measurement artefact of querying before card view was active; the attribute is
correctly forwarded via `ButtonGroup`'s `{...props}` spread.

### h-fix — Card height uniformity (VERIFIED)

`cardHeights: [156, 156]`. The `h-full` class on `Card` in `ItemCard.tsx:21`
ensures cards in the same grid row stretch to equal height. Visual confirmation
in screenshot `05-card-grid.png`.

---

## Open Findings

### Minor — CardTitle as div, not heading (OPEN)

`data-slot="card-title"` is a `DIV`. Screen readers do not announce it as a
heading; users navigating by heading landmarks cannot jump between items.

- **File:** `frontend/src/components/Items/ItemCard.tsx:23`
- **WCAG:** 1.3.1 Info and Relationships (advisory — not a hard failure for
  this pattern, but best practice for card lists)
- **Fix:** `<CardTitle asChild><h3 className="truncate" title={item.title}>{item.title}</h3></CardTitle>`

### Minor — Copy ID invisible on touch (OPEN — tracked follow-up)

`group-focus-within:opacity-100` covers keyboard; touch users on pointer-coarse
devices still see `opacity-0` with no way to reveal the button.

- **File:** `frontend/src/components/Items/CopyId.tsx:14`
- **Fix (follow-up):** Add `@media (hover: none) { opacity: 1 }` via a Tailwind
  arbitrary variant or a CSS module; or unconditionally show on breakpoints
  `sm:opacity-100` and keep hidden only on hover-capable `md:opacity-0`.

### Minor — "No description" placeholder inconsistent with table view (OPEN)

Card shows italic muted `"No description"` for empty descriptions. Table shows
an empty cell. Low-impact inconsistency.

### Minor — Pagination architecture (columns: []) (OPEN — low priority)

`ItemsCardGrid` instantiates a TanStack table with `columns: []` solely for
pagination state. Switching views resets the page independently. No user-facing
bug with the current dataset size, but worth a refactor before adding server-side
pagination.

---

## New Finding (v2)

### Nit — Trailing whitespace in `aria-label` (NEW-1)

The second card's actions button renders `aria-label="Actions for First Item "` —
note the trailing space. This is a data issue: `item.title` for this record
contains a trailing space (`"First Item "`). Screen readers may announce the
extra pause/space.

- **Not a code bug** in `ItemActionsMenu.tsx` — the template literal is correct.
  The fix is a backend data clean-up or a trim in the label:
  ```tsx
  aria-label={`Actions for ${item.title.trim()}`}
  ```
- **File:** `frontend/src/components/Items/ItemActionsMenu.tsx:27`
- **Severity:** Nit

---

## Visual Design (v2)

### Confirmed strengths

- Toggle is visually aligned with "Add Item" at all tested desktop and tablet
  viewports (screenshots 01-04, 10). The teal active state clearly distinguishes
  the active mode.
- 2-column grid at 768 px tablet (screenshot 10), 1-column at 375 px mobile
  (screenshot 11) — breakpoints correct.
- `truncate` + `title` tooltip on card title works (confirmed in screenshot 06).
- Uniform card height across the grid (156 px on both cards).

### Remaining visual nit

The toggle buttons are 36×36 px (`size-9`). They pass WCAG 2.2 AA minimum
(24 px) but are below the 44 px comfortable touch target. Low risk at the current
usage context (desktop-primary app), no action required now.

---

## Accessibility Summary (v2)

### Passed checks (all previously passing + newly verified)

- `aria-label` on both toggle buttons ("Table view" / "Card view") — confirmed.
- `aria-pressed` correctly toggling between `"true"` / `"false"`.
- `ButtonGroup role="group" aria-label="View mode"` — confirmed in DOM.
- `<ul aria-label="Items">` + `<li>` structure — correct native semantics.
- `aria-label` on actions menu button with item title — confirmed.
- `aria-haspopup="menu"` + `aria-expanded` on actions trigger — confirmed.
- `group-focus-within:opacity-100` on Copy ID — keyboard accessible.
- `sr-only "Copy ID"` on copy button — screen reader text present.
- Focus ring on all interactive elements (shadcn default `ring-[3px]`).
- Color contrast: card title `oklch(0.985)` on `oklch(0.205)` — passes 4.5:1.
- 0 images without alt.
- No unlabelled form inputs.

### Remaining open accessibility items

| Item                                           | WCAG             | Severity |
| ---------------------------------------------- | ---------------- | -------- |
| CardTitle not a heading element                | 1.3.1 (advisory) | Minor    |
| Copy ID invisible on touch (`pointer: coarse`) | 2.5.8 (AA, 2.2)  | Minor    |

---

## Priority Action Items (v2)

1. **[Nit] Trim trailing whitespace in aria-label** — `ItemActionsMenu.tsx:27` — add `.trim()` to `item.title` in the template literal. One character change.
2. **[Minor] CardTitle heading semantics** — `ItemCard.tsx:23` — use `asChild` to render `<h3>`. No visual change.
3. **[Minor — follow-up] Copy ID touch visibility** — `CopyId.tsx:14` — `@media (hover: none)` rule or `sm:opacity-100` unconditional reveal.

---

## Enhancement Suggestions (unchanged from v1)

- Skeleton cards in Suspense fallback instead of table skeleton.
- Smooth fade/scale transition between views (respecting `prefers-reduced-motion`).
- Card body as a link/button if an item detail page is added in future.
- `@media (hover: none)` global touch reveal for any `group-hover:opacity-*` pattern — affects CopyId and any future similar components.
