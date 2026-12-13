import { isValidDate } from "@/app/_lib/calendar-date"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

export function useBookingFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const dateParam = searchParams.get("data")
  const date = isValidDate(dateParam) ? dateParam : undefined

  function updateFilter(key: "data", value?: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("status")
    if (value) params.set(key, value)
    else params.delete(key)
    const query = params.toString()
    startTransition(() => {
      router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false })
    })
  }

  return { date, isPending, updateFilter }
}
