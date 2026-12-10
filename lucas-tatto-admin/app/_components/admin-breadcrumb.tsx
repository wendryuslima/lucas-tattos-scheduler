"use client"

import { adminNavigation } from "@/app/_constants/admin-navigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function AdminBreadcrumb() {
  const pathname = usePathname()
  const currentPage =
    adminNavigation.find(
      ({ href, route }) => href === pathname || route === pathname,
    )?.title ?? "Visão geral"

  return (
    <Breadcrumb>
      <BreadcrumbList className="text-text-secondary gap-2 text-xs">
        <BreadcrumbItem>
          <BreadcrumbLink asChild className="hover:text-foreground">
            <Link href="/">Estúdio</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="text-text-subtle">
          /
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage className="font-medium text-foreground">
            {currentPage}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
