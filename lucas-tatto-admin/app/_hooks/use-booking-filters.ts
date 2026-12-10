import { isBookingStatus } from "@/app/_constants/booking-status"
import { isValidDate } from "@/app/_lib/calendar-date"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

export function useBookingFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const dateParam = searchParams.get("data")
  const statusParam = searchParams.get("status")
  const date = isValidDate(dateParam) ? dateParam : undefined
  const status = isBookingStatus(statusParam) ? statusParam : undefined

  function updateFilter(key: "data" | "status", value?: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    const query = params.toString()
    startTransition(() => {
      router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false })
    })
  }

  return { date, status, isPending, updateFilter }
}
