"use client"

import { signOut } from "@/app/_actions/sign-out"
import { adminNavigation } from "@/app/_constants/admin-navigation"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { LogOut } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { usePathname } from "next/navigation"

type AppSidebarProps = {
  user: {
    name: string
    email: string
    image?: string | null
  }
}

export function AppSidebar({ user }: AppSidebarProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()

  return (
    <Sidebar aria-label="Navegação do estúdio">
      <SidebarHeader className="px-6 pb-12 pt-9">
        <Link
          href="/"
          className="font-brand text-sidebar-foreground text-[27px] font-bold leading-[0.98] tracking-[-0.065em]"
          onClick={() => setOpenMobile(false)}
        >
          lucas
          <br />
          tattoo<span className="text-confirmed">.</span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4">
        <SidebarGroup className="p-0">
          <p className="text-text-subtle px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em]">
            Estúdio
          </p>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {adminNavigation.map(({ title, href, route, icon: Icon }) => (
                <SidebarMenuItem
                  key={href}
                  className={
                    pathname === href || pathname === route
                      ? "before:absolute before:-left-4 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2 before:rounded-r-sm before:bg-confirmed before:content-['']"
                      : undefined
                  }
                >
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === href || pathname === route}
                    className="text-text-secondary data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground h-11 gap-3 px-3 text-[13px]"
                  >
                    <Link
                      href={href}
                      aria-current={
                        pathname === href || pathname === route
                          ? "page"
                          : undefined
                      }
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon aria-hidden="true" strokeWidth={1.6} />
                      <span>{title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto px-3 pb-7 pt-12">
          <p className="text-text-subtle mb-4 text-[10px] uppercase tracking-[0.2em]">
            Feito para criar
          </p>
          <p className="font-brand text-sidebar-foreground max-w-44 text-lg font-semibold leading-snug tracking-tight">
            Sua arte merece tempo e espaço.
          </p>
          <div className="mt-5 h-px w-7 bg-border" />
        </div>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border mx-4 border-t px-2 py-5">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="bg-surface-secondary flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-[10px] font-semibold text-confirmed"
            aria-hidden="true"
          >
            {user.image && user.image !== failedImage ? (
              <Image
                src={user.image}
                alt=""
                width={36}
                height={36}
                unoptimized
                className="size-full object-cover"
                onError={() => setFailedImage(user.image ?? null)}
              />
            ) : (
              initials
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sidebar-foreground truncate text-xs font-semibold">
              {user.name}
            </p>
            <p
              className="text-text-secondary truncate text-[11px]"
              title={user.email}
            >
              {user.email}
            </p>
          </div>
        </div>
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="mt-2 w-full cursor-pointer justify-start gap-2 text-muted-foreground hover:bg-hover hover:text-foreground"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sair da conta
          </Button>
        </form>
      </SidebarFooter>
    </Sidebar>
  )
}
