# Vista a Card per gli Item — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: use executing-plans skill to implement this plan task-by-task.

**Goal:** Aggiungere alla pagina Items una vista alternativa "a card" con un toggle Tabella/Card e paginazione condivisa con la tabella esistente.

**Architecture:** Cambiamento frontend-only, additivo. Il footer di paginazione viene estratto da `DataTable` in un componente riusabile (`DataTablePagination`); la vista card è una griglia responsive di `ItemCard` costruita su `useReactTable` per condividere la stessa logica di paginazione. Un `ViewToggle` (state locale, nessuna persistenza) in `items.tsx` commuta tra `DataTable` e `ItemsCardGrid`. Nessuna modifica a backend, OpenAPI o client generato.

**Tech Stack:** React 19, TypeScript, Vite, TanStack Table (`@tanstack/react-table`), TanStack Query, Tailwind CSS 4, shadcn/ui, Biome.

**Service:** `frontend/` — usa gli skill `frontend-nextjs` (convenzioni React/Tailwind/shadcn) e `frontend-design` (UI). Tutti i comandi vanno eseguiti da `frontend/`.

**Mappa task → user story:**

| Task | User Story |
|------|-----------|
| Task 1 — `CopyId` condiviso | US-002 (enabler) |
| Task 2 — `DataTablePagination` | US-003 |
| Task 3 — `ItemCard` | US-002 |
| Task 4 — `ItemsCardGrid` | US-002, US-003 |
| Task 5 — `ViewToggle` | US-001 |
| Task 6 — wiring in `items.tsx` | US-001 |
| Task 7 — verifica finale | tutte |

---

## Task 1: Estrarre `CopyId` in un componente condiviso

Il componente `CopyId` è oggi privato dentro `columns.tsx`. Va estratto per essere riusato anche da `ItemCard` (Task 3).

**Files:**

- Create: `frontend/src/components/Items/CopyId.tsx`
- Modify: `frontend/src/components/Items/columns.tsx`

**Step 1: Creare `CopyId.tsx`**

```tsx
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard"

export function CopyId({ id }: { id: string }) {
  const [copiedText, copy] = useCopyToClipboard()
  const isCopied = copiedText === id

  return (
    <div className="flex items-center gap-1.5 group">
      <span className="font-mono text-xs text-muted-foreground">{id}</span>
      <Button
        variant="ghost"
        size="icon"
        className="size-6 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => copy(id)}
      >
        {isCopied ? (
          <Check className="size-3 text-green-500" />
        ) : (
          <Copy className="size-3" />
        )}
        <span className="sr-only">Copy ID</span>
      </Button>
    </div>
  )
}
```

**Step 2: Aggiornare `columns.tsx` per usare il componente estratto**

Rimuovere la funzione locale `CopyId` (righe ~10-32) e il suo import di `Check`/`Copy`/`Button`/`useCopyToClipboard` se non più usati altrove nel file. Il file risultante:

```tsx
import type { ColumnDef } from "@tanstack/react-table"

import type { ItemPublic } from "@/client"
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard"
import { cn } from "@/lib/utils"
import { CopyId } from "./CopyId"
import { ItemActionsMenu } from "./ItemActionsMenu"

export const columns: ColumnDef<ItemPublic>[] = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => <CopyId id={row.original.id} />,
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.original.description
      return (
        <span
          className={cn(
            "max-w-xs truncate block text-muted-foreground",
            !description && "italic",
          )}
        >
          {description || "No description"}
        </span>
      )
    },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <ItemActionsMenu item={row.original} />
      </div>
    ),
  },
]
```

> NB: `useCopyToClipboard` non è più usato in `columns.tsx`. Rimuovere l'import. Biome (Step 3) segnala gli import inutilizzati — verificare che l'import sparisca. La riga `import { useCopyToClipboard } ...` sopra è mostrata solo per chiarezza: **non includerla** se non serve. Risultato corretto: niente import di `useCopyToClipboard`, `Check`, `Copy`, `Button` in `columns.tsx`.

**Step 3: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/components/Items/CopyId.tsx ./src/components/Items/columns.tsx
```

Expected: nessun errore; nessun import inutilizzato residuo.

**Step 4: Commit**

Reference: usare il comando `gh-commit`. Messaggio: `refactor(frontend): extract CopyId into shared component`.

---

## Task 2: Estrarre `DataTablePagination` da `DataTable`

Il footer di paginazione (righe ~93-191 di `DataTable.tsx`) va estratto in un componente generico riusabile, così sia la tabella sia la griglia card lo condividono.

**Files:**

- Create: `frontend/src/components/Common/DataTablePagination.tsx`
- Modify: `frontend/src/components/Common/DataTable.tsx`

**Step 1: Creare `DataTablePagination.tsx`**

```tsx
import type { Table } from "@tanstack/react-table"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DataTablePaginationProps<TData> {
  table: Table<TData>
}

export function DataTablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  if (table.getPageCount() <= 1) {
    return null
  }

  const totalRows = table.getCoreRowModel().rows.length
  const { pageIndex, pageSize } = table.getState().pagination

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-t bg-muted/20">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="text-sm text-muted-foreground">
          Showing {pageIndex * pageSize + 1} to{" "}
          {Math.min((pageIndex + 1) * pageSize, totalRows)} of{" "}
          <span className="font-medium text-foreground">{totalRows}</span>{" "}
          entries
        </div>
        <div className="flex items-center gap-x-2">
          <p className="text-sm text-muted-foreground">Rows per page</p>
          <Select
            value={`${pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[5, 10, 25, 50].map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-x-6">
        <div className="flex items-center gap-x-1 text-sm text-muted-foreground">
          <span>Page</span>
          <span className="font-medium text-foreground">{pageIndex + 1}</span>
          <span>of</span>
          <span className="font-medium text-foreground">
            {table.getPageCount()}
          </span>
        </div>

        <div className="flex items-center gap-x-1">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
```

> NB: il conteggio totale usa `table.getCoreRowModel().rows.length` invece della prop `data.length` dell'originale — è lo stesso valore, ma rende il componente generico.

**Step 2: Aggiornare `DataTable.tsx` per usare `DataTablePagination`**

Rimuovere gli import di paginazione ora non più usati direttamente (`ChevronLeft`, `ChevronRight`, `ChevronsLeft`, `ChevronsRight`, `Button`, `Select*`) e l'intero blocco footer `{table.getPageCount() > 1 && (...)}`. File risultante:

```tsx
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { DataTablePagination } from "@/components/Common/DataTablePagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="flex flex-col gap-4">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                No results found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <DataTablePagination table={table} />
    </div>
  )
}
```

**Step 3: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/components/Common/DataTablePagination.tsx ./src/components/Common/DataTable.tsx
```

Expected: nessun errore; nessun import inutilizzato in `DataTable.tsx`.

**Step 4: Commit**

`refactor(frontend): extract DataTablePagination into reusable component`.

---

## Task 3: Creare il componente `ItemCard`

**Files:**

- Create: `frontend/src/components/Items/ItemCard.tsx`

**Step 1: Creare `ItemCard.tsx`**

```tsx
import type { ItemPublic } from "@/client"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { CopyId } from "./CopyId"
import { ItemActionsMenu } from "./ItemActionsMenu"

interface ItemCardProps {
  item: ItemPublic
}

export function ItemCard({ item }: ItemCardProps) {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="truncate" title={item.title}>
          {item.title}
        </CardTitle>
        <CardAction>
          <ItemActionsMenu item={item} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex-1">
        <p
          className={cn(
            "text-sm text-muted-foreground line-clamp-3",
            !item.description && "italic",
          )}
        >
          {item.description || "No description"}
        </p>
      </CardContent>
      <CardFooter>
        <CopyId id={item.id} />
      </CardFooter>
    </Card>
  )
}
```

> NB: `gap-3` riduce lo spazio interno di default (`gap-6`) del `Card`. `line-clamp-3` limita la descrizione a 3 righe per uniformare l'altezza delle card. `truncate` + `title` sul titolo gestiscono titoli lunghi.

**Step 2: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/components/Items/ItemCard.tsx
```

Expected: nessun errore.

**Step 3: Commit**

`feat(frontend): add ItemCard component`.

---

## Task 4: Creare `ItemsCardGrid` (griglia card + paginazione condivisa)

La griglia usa `useReactTable` solo per ottenere la stessa paginazione della tabella; le colonne non servono al rendering (vengono renderizzate card, non celle).

**Files:**

- Create: `frontend/src/components/Items/ItemsCardGrid.tsx`

**Step 1: Creare `ItemsCardGrid.tsx`**

```tsx
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"

import type { ItemPublic } from "@/client"
import { DataTablePagination } from "@/components/Common/DataTablePagination"
import { ItemCard } from "./ItemCard"

interface ItemsCardGridProps {
  data: ItemPublic[]
}

export function ItemsCardGrid({ data }: ItemsCardGridProps) {
  const table = useReactTable({
    data,
    columns: [],
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {table.getRowModel().rows.map((row) => (
          <ItemCard key={row.original.id} item={row.original} />
        ))}
      </div>
      <DataTablePagination table={table} />
    </div>
  )
}
```

> NB: `columns: []` è intenzionale — il row model di paginazione è costruito da `data`, indipendente dalle colonne. La griglia è responsive: 1 colonna (mobile) → 2 (`sm`) → 3 (`lg`).

**Step 2: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/components/Items/ItemsCardGrid.tsx
```

Expected: nessun errore.

**Step 3: Commit**

`feat(frontend): add ItemsCardGrid with shared pagination`.

---

## Task 5: Creare il `ViewToggle`

**Files:**

- Create: `frontend/src/components/Common/ViewToggle.tsx`

**Step 1: Creare `ViewToggle.tsx`**

```tsx
import { LayoutGrid, List } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export type ViewMode = "table" | "cards"

interface ViewToggleProps {
  value: ViewMode
  onChange: (value: ViewMode) => void
}

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <ButtonGroup>
      <Button
        variant={value === "table" ? "default" : "outline"}
        size="icon"
        aria-pressed={value === "table"}
        aria-label="Table view"
        onClick={() => onChange("table")}
      >
        <List />
      </Button>
      <Button
        variant={value === "cards" ? "default" : "outline"}
        size="icon"
        aria-pressed={value === "cards"}
        aria-label="Card view"
        onClick={() => onChange("cards")}
      >
        <LayoutGrid />
      </Button>
    </ButtonGroup>
  )
}
```

> NB: `aria-pressed` + `aria-label` rendono il toggle accessibile (gli icon-button non hanno testo visibile).

**Step 2: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/components/Common/ViewToggle.tsx
```

Expected: nessun errore.

**Step 3: Commit**

`feat(frontend): add ViewToggle component`.

---

## Task 6: Integrare il toggle nella pagina Items

`ItemsTableContent` mantiene lo stato della vista, mostra il `ViewToggle` sopra il contenuto e monta `DataTable` o `ItemsCardGrid`. L'empty state resta a monte (nessun toggle quando non ci sono item).

**Files:**

- Modify: `frontend/src/routes/_layout/items.tsx`

**Step 1: Aggiornare `items.tsx`**

Sostituire `import { Suspense } from "react"` con `import { Suspense, useState } from "react"`, aggiungere gli import di `ViewToggle`/`ItemsCardGrid` e riscrivere `ItemsTableContent`:

```tsx
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { Suspense, useState } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { ViewToggle, type ViewMode } from "@/components/Common/ViewToggle"
import AddItem from "@/components/Items/AddItem"
import { columns } from "@/components/Items/columns"
import { ItemsCardGrid } from "@/components/Items/ItemsCardGrid"
import PendingItems from "@/components/Pending/PendingItems"

function getItemsQueryOptions() {
  return {
    queryFn: () => ItemsService.readItems({ skip: 0, limit: 100 }),
    queryKey: ["items"],
  }
}

export const Route = createFileRoute("/_layout/items")({
  component: Items,
  head: () => ({
    meta: [
      {
        title: "Items - FastAPI Template",
      },
    ],
  }),
})

function ItemsTableContent() {
  const { data: items } = useSuspenseQuery(getItemsQueryOptions())
  const [view, setView] = useState<ViewMode>("table")

  if (items.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">You don't have any items yet</h3>
        <p className="text-muted-foreground">Add a new item to get started</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <ViewToggle value={view} onChange={setView} />
      </div>
      {view === "table" ? (
        <DataTable columns={columns} data={items.data} />
      ) : (
        <ItemsCardGrid data={items.data} />
      )}
    </div>
  )
}

function ItemsTable() {
  return (
    <Suspense fallback={<PendingItems />}>
      <ItemsTableContent />
    </Suspense>
  )
}

function Items() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Items</h1>
          <p className="text-muted-foreground">Create and manage your items</p>
        </div>
        <AddItem />
      </div>
      <ItemsTable />
    </div>
  )
}
```

> NB: il toggle vive nella toolbar sopra tabella/griglia e compare solo quando ci sono item — coerente con il precondition di US-001 ("con almeno un item") e con l'empty state di US-002.

**Step 2: Verificare lint**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./src/routes/_layout/items.tsx
```

Expected: nessun errore.

**Step 3: Commit**

`feat(frontend): add table/card view toggle to Items page`.

---

## Task 7: Verifica finale (type-check + build)

**Step 1: Lint dell'intero frontend**

Da `frontend/`:

```bash
biome check --write --unsafe --no-errors-on-unmatched --files-ignore-unknown=true ./
```

Expected: nessun errore.

**Step 2: Type-check + build**

Da `frontend/`:

```bash
tsc -p tsconfig.build.json && vite build
```

Expected: build completata senza errori di tipo. In particolare nessun errore sul `useReactTable` con `columns: []` in `ItemsCardGrid`.

**Step 3: Verifica manuale rapida (dev server già in esecuzione)**

Aprire `/items` e controllare:
- Toggle visibile in alto a destra; vista tabella di default.
- Click su card → griglia responsive di card; ogni card mostra titolo, descrizione (o "No description" in corsivo), ID con copia, menu azioni.
- Edit/Delete da una card funzionano come in tabella.
- Con >5 item: cambiare "Rows per page" e pagina nella vista card; verificare che la tabella pagina ancora correttamente.
- Empty state invariato quando non ci sono item.

---

## Note di esecuzione

- Eseguire i task in ordine: Task 3-4-5 dipendono dai componenti estratti in Task 1-2.
- Branch: `feature/frontend-items-card-view` (vedi Fase 5 SDLC).
- Hooks della repo formattano automaticamente i file al salvataggio; `biome check` resta comunque la quality gate.
- Nessuna rigenerazione del client OpenAPI: nessun campo/endpoint backend toccato.

## Domande aperte

- Nessuna.
