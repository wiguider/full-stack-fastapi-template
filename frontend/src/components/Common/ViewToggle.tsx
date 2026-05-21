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
    <ButtonGroup aria-label="View mode">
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
