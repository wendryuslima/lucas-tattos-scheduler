import type { ComponentProps } from "react"
import { cn } from "@/app/_lib/utils"

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-lg border border-border bg-panel text-foreground",
        className,
      )}
      {...props}
    />
  )
}
