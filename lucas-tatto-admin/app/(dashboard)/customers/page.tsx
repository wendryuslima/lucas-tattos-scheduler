import { AdminPage } from "@/app/_components/admin-page"

export default function CustomersPage() {
  return (
    <AdminPage>
      <main className="w-full flex-1 px-6 py-10 md:px-12 md:py-14">
        <h1>Clientes</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Os clientes do estúdio aparecerão aqui.
        </p>
      </main>
    </AdminPage>
  )
}
