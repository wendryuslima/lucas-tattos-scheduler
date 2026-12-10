import { Skeleton } from "../ui/skeleton"

export function ButtonLoading({ label }: { label: string }) {
  return (
    <>
      {label}
      <Skeleton
        aria-hidden="true"
        className="ml-2 h-3 w-3 rounded-full bg-current opacity-50"
      />
    </>
  )
}
