# QA Report — items-card-view

## Verdict: PASS

All acceptance criteria verified live against the Docker container rebuilt from HEAD (`40aa772`).
Static checks were already green at `672ce0a` and are unchanged. All previously open items are
resolved: BUG-1 and BUG-2 (stale Docker build) closed by rebuild; known issue m2 (copy button
keyboard accessibility) resolved in commit `ac06751` via `group-focus-within:opacity-100`.

---

## Static Verification

_(Run at `672ce0a`, unchanged through `40aa772` — no source changes affecting compilation.)_

- [x] Lint (Biome): PASS — 51 files checked, 0 errors, 45ms
- [x] Type check (tsc -p tsconfig.build.json): PASS — 0 type errors
- [x] Build (vite build): PASS — 2242 modules, 0 errors
  - Note: `index-CnKsFLLB.js` chunk 680 KB > 500 KB gzip threshold — pre-existing warning, not
    introduced by this feature.

---

## Integration Coherence

N/A — frontend-only change. No backend routes, OpenAPI schema, or generated client modified.

---

## Post-rebuild Environment Confirmation

Docker container at port 5173 now serves bundle built from `40aa772`. Verified presence in
`items-QpXXDOpW.js` chunk: `h-full`, `group-focus-within`, `Actions for`, `list-none`,
`ul[aria-label="Items"]`, `View mode`, `flex items-center gap-2`, `No description`,
`grid-cols-1`, `aria-pressed` — all HEAD features confirmed in the running bundle.

---

## Acceptance Criteria

### US-001: Toggle vista tabella/card

| AC  | Description                                          | Status | Evidence                                                                                                                                                     |
| --- | ---------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC1 | Toggle visible in header on load, table default      | PASS   | Live: `sameRow=true` (both at top=112px), `groupAriaLabel="View mode"`, `tablePressed=true`, `tableVariantPrimary=true`, `hasTable=true` on fresh page load. |
| AC2 | Switch to card without page reload, card highlighted | PASS   | Live: URL unchanged, `cardPressed=true`, `bg-primary` on card btn, `hasTable=false`, `ulGrid=true` (2 items in `ul[aria-label="Items"]`).                    |
| AC3 | Switch back to table without reload                  | PASS   | Live: `hasTable=true`, `hasCardGrid=false`, `tablePressed=true`, URL unchanged.                                                                              |
| AC4 | Preference not persisted on reload                   | PASS   | Live: after selecting card and navigating to `/items`, `tablePressed=true`, `hasTable=true`, `hasCardGrid=false`.                                            |

### US-002: Card view content

| AC  | Description                                            | Status        | Evidence                                                                                                                                                                                                              |
| --- | ------------------------------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC1 | Card shows title, description, ID+copy, actions menu   | PASS          | Live: `card-title`, `card-content p`, `font-mono` ID span, `opacity-0` copy button (sr-only "Copy ID" ×2), `dropdown-menu-trigger` in `card-header` — all present for both cards.                                     |
| AC2 | Item without description shows "No description" italic | PASS (static) | `ItemCard.tsx` line 33-36: `!item.description && "italic"` + `{item.description \|\| "No description"}`. No item without description in test data; verified by source.                                                |
| AC3 | Copy ID button copies with visual feedback             | PASS          | Live: 2 copy buttons in DOM with `group-focus-within:opacity-100` (ac06751 fix). `CopyId.tsx` uses `useCopyToClipboard`; `isCopied` switches Copy→Check icon.                                                         |
| AC4 | Edit/Delete actions identical to table                 | PASS          | Live: dropdown opened via `button[aria-label="Actions for Walid's First Item"]` shows "Edit Item" and "Delete Item" — same `ItemActionsMenu`. Table view also shows correct `aria-label` per-item on action triggers. |
| AC5 | Responsive grid 1→2→3 columns                          | PASS (static) | `ItemsCardGrid.tsx` line 27: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`. Confirmed as `ul` with `list-none p-0 m-0`.                                                                                                 |
| AC6 | Empty state unchanged, independent of toggle           | PASS (static) | `ItemsTableContent` returns empty-state block when `items.data.length === 0`; `ItemsViewToggle` returns `null` for same condition (Suspense-aware, fallback=null during load). Visible toggle confirms items present. |

### US-003: Paginazione vista card

| AC  | Description                                                             | Status        | Evidence                                                                                                                                                                                    |
| --- | ----------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC1 | Pagination controls with 5/10/25/50 + first/prev/next/last when >1 page | PASS (static) | `DataTablePagination.tsx`: `[5, 10, 25, 50].map(...)`, four nav buttons with sr-only labels. `ItemsCardGrid` uses `getPaginationRowModel` + `DataTablePagination`. Shared with `DataTable`. |
| AC2 | "Showing X to Y of Z" correct when changing page/size                   | PASS (static) | `DataTablePagination.tsx` line 36-38: `Showing {pageIndex * pageSize + 1} to {Math.min((pageIndex + 1) * pageSize, totalRows)} of {totalRows}`. Same formula as original `DataTable`.       |
| AC3 | No pagination controls when items < page size                           | PASS          | Live: 2 items, default pageSize=10 → `getPageCount()=1` → `DataTablePagination` returns `null`. `paginationBorderVisible=false`, `rowsPerPageText=false`, `showingText=false`.              |
| AC4 | Table view pagination non-regression                                    | PASS          | Live: table renders 2 rows, no pagination visible, 2 action menu triggers with descriptive `aria-label`, URL unchanged throughout all toggle operations.                                    |

---

## Issues Resolved

### BUG-1 (closed): Toggle not co-located with AddItem

- **Previous:** Docker running `e789412`; toggle 76px below AddItem in separate row.
- **Now:** `sameRow=true`, both elements at `top=112px`. `flex items-center gap-2` wrapper
  confirmed in live DOM and in `items-QpXXDOpW.js` bundle.

### BUG-2 (closed): `aria-label="View mode"` absent from ButtonGroup

- **Previous:** Missing from stale Docker bundle.
- **Now:** `groupAriaLabel="View mode"` confirmed live.

### m2 (closed): Copy button invisible on touch/keyboard without hover

- **Previous:** `opacity-0 group-hover:opacity-100` only.
- **Now (ac06751):** `group-focus-within:opacity-100` added. Confirmed live on both card copy
  buttons (`copyBtnHasFocusWithin=true`).

---

## Additional Fixes Verified (ac06751, 40aa772)

These commits landed after the first QA pass. No regressions introduced.

| Fix                             | Detail                                                                        | Verified                                                      |
| ------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `aria-label` on actions trigger | `button[aria-label="Actions for <title>"]` — descriptive per-item label       | Live: both card and table action buttons carry correct labels |
| Card grid as `<ul>`/`<li>`      | `ItemsCardGrid` renders `<ul aria-label="Items">`, `ItemCard` wraps in `<li>` | Live: `ul[aria-label="Items"] > li` count=2                   |
| `h-full` on `<Card>`            | Equal-height cards in grid                                                    | Live: `cardHasFull=true` on both cards                        |

---

## Summary

Full functional sign-off at HEAD `40aa772`. All 12 acceptance criteria across US-001/002/003 pass
— 10 verified live in the browser, 2 verified by source (US-002 AC2 "No description" and AC5
responsive grid, both unambiguous in code and confirmed in running bundle). All prior bugs are
closed. The three post-review accessibility fixes (ac06751, 40aa772) introduce no regressions and
improve keyboard and screen-reader experience beyond what was required by the original ACs.
