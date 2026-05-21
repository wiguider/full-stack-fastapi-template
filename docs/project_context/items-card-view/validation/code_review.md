# Code Review — items-card-view

## Verdict: APPROVED

> Final state after fix commits `0f1de14` and `672ce0a`.

---

## Plan Compliance

- [x] Task 1 (CopyId extraction): `CopyId.tsx` created, `columns.tsx` updated — dead imports fully removed.
- [x] Task 2 (DataTablePagination extraction): `DataTablePagination.tsx` created; `DataTable.tsx` delegates to it; unused imports removed.
- [x] Task 3 (ItemCard): `gap-3`, `line-clamp-3`, `truncate`+`title`, `CardAction` — matches plan spec.
- [x] Task 4 (ItemsCardGrid): `columns: []` intentional; `useReactTable` + `getPaginationRowModel` + `DataTablePagination` as specified.
- [x] Task 5 (ViewToggle): `ButtonGroup` + two icon-buttons with `aria-pressed`/`aria-label` per button, `aria-label="View mode"` on group.
- [x] Task 6 (items.tsx wiring): `view` state in `Items()`; toggle in page header beside `AddItem` via `ItemsViewToggle`; prop threaded cleanly to `ItemsTableContent`; toggle hidden on empty state and during loading.
- [x] Task 7 (final verification): biome, tsc, vite build green (2242 modules, 0 type errors).

---

## Requirements Compliance

### US-001: Toggle

- [x] AC: vista tabella di default — `useState<ViewMode>("table")` in `Items()`.
- [x] AC: switch card/tabella senza reload — conditional rendering, no navigation.
- [x] AC: opzione attiva evidenziata — `variant="default"` on active button.
- [x] AC: preferenza non persistita — local state, no localStorage/URL param.
- [x] AC1: toggle "nell'header (accanto a 'Add Item')" — `ItemsViewToggle` inside `flex items-center gap-2` alongside `<AddItem />` in `Items()` header.
- [x] AC1 precondition "con almeno un item" — `ItemsViewToggle` calls `useSuspenseQuery` and returns `null` when `items.data.length === 0`; wrapped in `<Suspense fallback={null}>` so toggle is also absent during loading.

### US-002: Card view

- [x] titolo, descrizione, ID con copia, menu azioni — all present in `ItemCard`.
- [x] item senza descrizione → "No description" in corsivo.
- [x] copia ID con feedback visivo — `CopyId` reuses `useCopyToClipboard`.
- [x] Edit/Delete identici alla tabella — same `ItemActionsMenu`.
- [x] layout responsive 1→2→3 colonne — `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.
- [x] empty state invariato — `ItemsTableContent` returns the empty-state block when `items.data.length === 0`; toggle simultaneously hidden via `ItemsViewToggle`.

### US-003: Paginazione card

- [x] stessi controlli paginazione (5/10/25/50, first/prev/next/last) — shared `DataTablePagination`.
- [x] "Showing X to Y of Z" coerente — same calculation as original `DataTable`.
- [x] <1 pagina → controlli nascosti — `getPageCount() <= 1 → return null`.
- [x] nessuna regressione tabella — extraction semantically identical to original inline code.

---

## Issues

### Open (non-blocking, future PR)

**m2 — `CopyId` button invisible on touch / keyboard-only without hover**

- `frontend/src/components/Items/CopyId.tsx` line 13
- `opacity-0 group-hover:opacity-100` hides the copy button without pointer hover. Pre-existing pattern from the table column (not introduced by this feature); now also present in card view. Touch users see no copy affordance.
- Suggested fix: add `group-focus-within:opacity-100` to reveal on keyboard focus.

### Closed

| ID  | Resolution                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M1  | `0f1de14` — toggle co-located with `AddItem` in page header.                                                                                                                                                                                           |
| m1  | `0f1de14` — `aria-label="View mode"` added to `ButtonGroup`.                                                                                                                                                                                           |
| M2  | `672ce0a` — `ItemsViewToggle` Suspense-aware wrapper returns `null` on empty state and during loading; two `useSuspenseQuery` calls share `queryKey: ["items"]` — single network request via TanStack Query cache dedup. No unused imports introduced. |
| n1  | Non-issue — `DataTable` never called with `columns: []`.                                                                                                                                                                                               |

---

## Summary

All seven plan tasks completed, all acceptance criteria across US-001/002/003 satisfied. Implementation is clean and idiomatic: no edits to generated files, Biome-clean, correct TanStack Query/Table patterns, shadcn/ui composition, accessible toggle. The `ItemsViewToggle` pattern correctly solves the empty-state/loading visibility requirement without double-fetching. The sole open item (m2 — touch affordance for copy button) is pre-existing, out of scope for this feature, and not blocking.
