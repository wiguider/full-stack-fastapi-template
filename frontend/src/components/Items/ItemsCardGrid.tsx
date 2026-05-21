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
      <ul
        aria-label="Items"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0"
      >
        {table.getRowModel().rows.map((row) => (
          <ItemCard key={row.original.id} item={row.original} />
        ))}
      </ul>
      <DataTablePagination table={table} />
    </div>
  )
}
