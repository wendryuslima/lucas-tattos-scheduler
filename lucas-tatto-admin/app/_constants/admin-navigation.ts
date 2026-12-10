import {
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  Settings2,
  UsersRound,
} from "lucide-react"

export const adminNavigation = [
  { title: "Visão geral", href: "/", route: "/", icon: LayoutGrid },
  { title: "Agenda", href: "/agenda", route: "/calendar", icon: CalendarDays },
  {
    title: "Agendamentos",
    href: "/agendamentos",
    route: "/bookings",
    icon: ClipboardList,
  },
  {
    title: "Clientes",
    href: "/clientes",
    route: "/customers",
    icon: UsersRound,
  },
  {
    title: "Configurações",
    href: "/configuracoes",
    route: "/settings",
    icon: Settings2,
  },
] as const
