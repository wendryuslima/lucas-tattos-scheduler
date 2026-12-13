import { CalendarDays, ClipboardList, LayoutGrid } from "lucide-react"

export const adminNavigation = [
  { title: "Visão geral", href: "/", route: "/", icon: LayoutGrid },
  { title: "Agenda", href: "/agenda", route: "/calendar", icon: CalendarDays },
  {
    title: "Agendamentos",
    href: "/agendamentos",
    route: "/bookings",
    icon: ClipboardList,
  },
] as const
