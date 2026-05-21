# Design — Vista a Card per gli Item

- **Data:** 2026-05-21
- **Autore:** Walid Iguider
- **Stato:** Proposed
- **Servizi impattati:** `frontend` (react-vite) — solo

## 1. Problem statement

La pagina Items (`/_layout/items`) mostra gli item esclusivamente in una
tabella (`DataTable`). Si vuole offrire una vista alternativa "a card", più
adatta a una lettura visiva/scansione rapida, lasciando all'utente la scelta
tra le due modalità.

### Constraints

- Cambiamento additivo, frontend-only.
- Nessuna modifica al backend né all'OpenAPI client (`ItemPublic` ha già
  `id`, `title`, `description`).
- Riuso dei componenti shadcn/ui esistenti (`card.tsx`, `button-group.tsx`).
- `lint` (biome) e `build` (`tsc` + `vite build`) devono restare verdi.

## 2. Affected services & data flow

Solo `frontend`. Nessun nuovo flusso dati: la query `ItemsService.readItems`
(`skip: 0, limit: 100`) resta invariata. La modalità di visualizzazione è
puro stato di presentazione, lato client.

## 3. API / schema changes

Nessuna. Nessuna rigenerazione del client.

## 4. UX changes

### Header pagina Items

Accanto al pulsante "Add Item" viene aggiunto un **toggle vista** (`ButtonGroup`
con due icon-button): icona lista (`List`) per la tabella, icona griglia
(`LayoutGrid`) per le card. Default: **Tabella**. La preferenza **non** è
persistita — a ogni visita si riparte dalla tabella.

### Vista Card

- Griglia responsive: 1 colonna (mobile) → 2 (`sm`) → 3 (`lg`).
- Ogni `ItemCard` mostra:
  - **Titolo** (`CardTitle`).
  - **Descrizione** (`CardContent`) o "No description" in corsivo se assente.
  - **ID** con pulsante copia (riuso del pattern `CopyId` / `useCopyToClipboard`).
  - **`ItemActionsMenu`** (Edit/Delete) come `CardAction` in alto a destra.
- Empty state: invariato (lo stesso blocco "You don't have any items yet"),
  mostrato a monte del toggle quando non ci sono item.

### Paginazione

La vista card condivide la paginazione con la tabella: stessi controlli
(prima/prec/succ/ultima), stesso selettore righe-per-pagina (5/10/25/50),
stesso testo "Showing X to Y of Z". Per garantirne l'identità di
comportamento, la griglia card è costruita su `useReactTable` +
`getPaginationRowModel` esattamente come la `DataTable`.

## 5. Architettura componenti

### Refactor — `DataTablePagination`

Il footer di paginazione attualmente inline in `DataTable.tsx` (righe ~93-191)
viene estratto in `src/components/Common/DataTablePagination.tsx`, generico su
`Table<TData>` di `@tanstack/react-table`. `DataTable` lo consuma; la vista
card lo riusa. Nessun cambiamento visibile alla tabella.

### Nuovi componenti

| File | Ruolo |
|------|-------|
| `Common/DataTablePagination.tsx` | Footer paginazione riusabile (estratto da `DataTable`). |
| `Common/ViewToggle.tsx` | `ButtonGroup` con due icon-button; props `value: "table" \| "cards"` + `onChange`. |
| `Items/ItemCard.tsx` | Card singolo item: titolo, descrizione, ID+copy, `ItemActionsMenu`. |
| `Items/ItemsCardGrid.tsx` | `useReactTable` (solo per paginazione) → griglia di `ItemCard` + `DataTablePagination`. |

### `CopyId`

Il componente `CopyId` oggi è privato in `columns.tsx`. Viene estratto in
`Items/CopyId.tsx` e riusato sia da `columns.tsx` sia da `ItemCard.tsx`
(evita duplicazione).

### `items.tsx` (route)

`ItemsTableContent` mantiene lo `useState<"table" | "cards">("table")`,
renderizza il `ViewToggle` e, in base al valore, monta `DataTable` oppure
`ItemsCardGrid`. L'empty state resta a monte del toggle.

## 6. Rollout / rollback

- Rollout: merge su `main` via PR; feature attiva subito, nessun flag.
- Rollback: revert del PR — nessuno stato persistito, nessuna migrazione.

## 7. Observability

Nessuna. Cambiamento puramente UI client-side.

## 8. Rischi

| Rischio | Mitigazione |
|---------|-------------|
| Regressione paginazione tabella durante l'estrazione di `DataTablePagination` | Estrazione 1:1 senza modifiche logiche; verifica QA sulla vista tabella. |
| Duplicazione logica copia-ID | Estrazione di `CopyId` in componente condiviso. |
| Inconsistenza azioni tra le due viste | Riuso dello stesso `ItemActionsMenu` in entrambe. |

## 9. Non-goals

- Nessun cambio backend / API / client generato.
- Nessun nuovo campo item (immagini, thumbnail, metadati).
- Nessuna persistenza della preferenza vista (no URL param, no localStorage).
- Nessun cambio di routing o di query (`limit: 100` invariato).
