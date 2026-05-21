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
    <li>
      <Card className="gap-3 h-full">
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
    </li>
  )
}
