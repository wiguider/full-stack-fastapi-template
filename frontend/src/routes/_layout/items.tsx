import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { Suspense, useState } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { type ViewMode, ViewToggle } from "@/components/Common/ViewToggle"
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

function ItemsViewToggle({
  view,
  onChange,
}: {
  view: ViewMode
  onChange: (value: ViewMode) => void
}) {
  const { data: items } = useSuspenseQuery(getItemsQueryOptions())

  if (items.data.length === 0) {
    return null
  }

  return <ViewToggle value={view} onChange={onChange} />
}

function ItemsTableContent({ view }: { view: ViewMode }) {
  const { data: items } = useSuspenseQuery(getItemsQueryOptions())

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

  return view === "table" ? (
    <DataTable columns={columns} data={items.data} />
  ) : (
    <ItemsCardGrid data={items.data} />
  )
}

function ItemsTable({ view }: { view: ViewMode }) {
  return (
    <Suspense fallback={<PendingItems />}>
      <ItemsTableContent view={view} />
    </Suspense>
  )
}

function Items() {
  const [view, setView] = useState<ViewMode>("table")

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Items</h1>
          <p className="text-muted-foreground">Create and manage your items</p>
        </div>
        <div className="flex items-center gap-2">
          <Suspense fallback={null}>
            <ItemsViewToggle view={view} onChange={setView} />
          </Suspense>
          <AddItem />
        </div>
      </div>
      <ItemsTable view={view} />
    </div>
  )
}
