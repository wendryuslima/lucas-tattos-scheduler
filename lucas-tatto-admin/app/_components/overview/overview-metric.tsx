import { ArrowUpRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"

type OverviewMetricProps = {
  label: string
  value: number
  description: string
  icon: LucideIcon
  unit: string
  showArrow?: boolean
}

export function OverviewMetric({
  label,
  value,
  description,
  icon: Icon,
  unit,
  showArrow,
}: OverviewMetricProps) {
  return (
    <div className="flex min-w-0 flex-col p-4 sm:p-7">
      <div className="text-text-secondary flex items-start justify-between gap-2">
        <h2 className="text-[10px] font-normal leading-relaxed tracking-normal sm:text-sm">
          {label}
        </h2>
        <Icon
          aria-hidden="true"
          className="text-text-subtle size-3.5 shrink-0 sm:size-4"
          strokeWidth={1.5}
        />
      </div>
      <div className="mb-5 mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="display-number break-all text-[32px] tabular-nums leading-none sm:text-5xl">
          {value.toLocaleString("pt-BR")}
        </p>
        <span className="text-text-subtle text-[9px] sm:text-xs">{unit}</span>
      </div>
      <p className="text-text-secondary mt-auto flex items-start gap-1.5 text-[9px] leading-relaxed sm:text-xs">
        {showArrow && (
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-pending sm:size-4"
            strokeWidth={1.5}
          />
        )}
        {description}
      </p>
    </div>
  )
}
