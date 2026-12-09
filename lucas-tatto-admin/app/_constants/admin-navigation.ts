import {
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  Settings2,
  UsersRound,
} from "lucide-react"

export const adminNavigation = [
  { title: "Visão geral", href: "/", icon: LayoutGrid },
  { title: "Agenda", href: "/agenda", icon: CalendarDays },
  { title: "Agendamentos", href: "/agendamentos", icon: ClipboardList },
  { title: "Clientes", href: "/clientes", icon: UsersRound },
  { title: "Configurações", href: "/configuracoes", icon: Settings2 },
] as const
