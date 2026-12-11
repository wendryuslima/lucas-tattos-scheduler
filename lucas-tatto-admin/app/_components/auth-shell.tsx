import type { ReactNode } from "react"
import styles from "./auth-shell.module.css"

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.brand}>
          <span className={styles.monogram} aria-hidden="true">
            LT
          </span>
          <p className={styles.brandName}>Lucas Tatto</p>
        </header>
        <section className={styles.access} aria-label="Acesso ao painel">
          {children}
        </section>
      </div>
    </main>
  )
}
