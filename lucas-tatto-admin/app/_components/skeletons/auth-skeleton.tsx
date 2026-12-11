import { Skeleton } from "@/components/ui/skeleton"
import { AuthShell } from "@/app/_components/auth-shell"
import styles from "@/app/_components/auth-shell.module.css"

export function AuthSkeleton() {
  return (
    <AuthShell>
      <div
        className={styles.loading}
        role="status"
        aria-label="Carregando acesso"
        aria-busy="true"
      >
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-5 w-72 max-w-full" />
        <Skeleton className={styles.loadingButton} />
      </div>
    </AuthShell>
  )
}
