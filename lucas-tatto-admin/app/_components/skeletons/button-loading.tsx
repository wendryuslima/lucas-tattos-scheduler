import { Skeleton } from "@/components/ui/skeleton"

export function ButtonLoading({ label }: { label: string }) {
  return (
    <>
      {label}
      <Skeleton
        aria-hidden="true"
        className="ml-2 size-3 rounded-full bg-current opacity-50"
      />
    </>
  )
}
