"use client"

import { useActionState, type ReactNode } from "react"
import {
  CalendarDays,
  CalendarPlus,
  FileText,
  History,
  House,
  LogOut,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { unstable_rethrow, usePathname } from "next/navigation"

import { logout } from "@/components/actions/auth/logout"
import { FieldError } from "@/components/ui/field"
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
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

type NavigationLink = {
  href: string
  label: string
  icon: LucideIcon
  includeSubpages?: boolean
}

const patientLinks: NavigationLink[] = [
  { href: "/patient/dashboard", label: "Dashboard", icon: House },
  { href: "/patient/appointments", label: "Agendamentos", icon: CalendarPlus },
  {
    href: "/patient/appointments/history",
    label: "Histórico de consultas",
    icon: History,
  },
  { href: "/patient/prescriptions", label: "Prescrições", icon: FileText },
  { href: "/patient/me", label: "Meu perfil", icon: UserRound },
]

const medicLinks: NavigationLink[] = [
  { href: "/medic/dashboard", label: "Dashboard", icon: House },
  {
    href: "/medic/appointments",
    label: "Agendamentos",
    icon: CalendarDays,
    includeSubpages: true,
  },
  {
    href: "/medic/appointments/history",
    label: "Histórico de consultas",
    icon: History,
  },
  { href: "/medic/me", label: "Meu perfil", icon: UserRound },
]

const navigation = {
  patient: { links: patientLinks, label: "do paciente" },
  medic: { links: medicLinks, label: "do médico" },
}

function AccountSidebar({
  pathname,
  area,
}: {
  pathname: string
  area: keyof typeof navigation
}) {
  const [logoutState, logoutAction, isLoggingOut] = useActionState<{ error?: string }>(
    async () => {
      try {
        return await logout()
      } catch (error) {
        unstable_rethrow(error)
        return { error: "Não foi possível confirmar a saída. Tente novamente." }
      }
    },
    {}
  )
  const { setOpenMobile } = useSidebar()
  const { links, label: areaLabel } = navigation[area]
  const activeLink =
    links.find(({ href }) => pathname === href) ??
    links.find(
      ({ href, includeSubpages }) =>
        includeSubpages && pathname.startsWith(`${href}/`)
    )

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between px-3 py-2 group-data-[collapsible=icon]:hidden">
        <span className="text-sm font-semibold">Medflow</span>
        <SidebarTrigger
          className="md:hidden"
          aria-label={`Fechar menu ${areaLabel}`}
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label={`Área ${areaLabel}`}>
              <SidebarMenu>
                {links.map(({ href, label, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={href}
                          onNavigate={() => setOpenMobile(false)}
                        />
                      }
                      isActive={activeLink?.href === href}
                      aria-current={pathname === href ? "page" : undefined}
                      tooltip={label}
                    >
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={logoutAction} aria-busy={isLoggingOut}>
              <SidebarMenuButton
                type="submit"
                disabled={isLoggingOut}
                tooltip={isLoggingOut ? "Saindo…" : "Sair"}
                className="text-destructive hover:text-destructive"
              >
                <LogOut aria-hidden="true" />
                <span className="group-data-[collapsible=icon]:sr-only">
                  {isLoggingOut ? "Saindo…" : "Sair"}
                </span>
              </SidebarMenuButton>
              {!isLoggingOut && <FieldError>{logoutState.error}</FieldError>}
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

export function AccountNavigation({
  area,
  children,
  defaultOpen,
}: {
  area: keyof typeof navigation
  children: ReactNode
  defaultOpen: boolean
}) {
  const pathname = usePathname()

  if (pathname === `/${area}/onboard`) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        {children}
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AccountSidebar pathname={pathname} area={area} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center border-b px-4">
          <SidebarTrigger
            aria-label={`Alternar menu ${navigation[area].label}`}
          />
        </header>
        <div className="flex flex-1 items-center justify-center p-4">
          {children}
        </div>
      </div>
    </SidebarProvider>
  )
}
