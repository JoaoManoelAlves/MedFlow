"use client"

import type { ReactNode } from "react"
import { CalendarPlus, History, House, UserRound } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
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

const patientLinks = [
  { href: "/patient/dashboard", label: "Dashboard", icon: House },
  { href: "/patient/appointments", label: "Agendamentos", icon: CalendarPlus },
  {
    href: "/patient/appointments/history",
    label: "Histórico de consultas",
    icon: History,
  },
  { href: "/patient/me", label: "Meu perfil", icon: UserRound },
]

function PatientSidebar({ pathname }: { pathname: string }) {
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between px-3 py-2 group-data-[collapsible=icon]:hidden">
        <span className="text-sm font-semibold">Medflow</span>
        <SidebarTrigger
          className="md:hidden"
          aria-label="Fechar menu do paciente"
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Área do paciente">
              <SidebarMenu>
                {patientLinks.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href

                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        render={
                          <Link
                            href={href}
                            onNavigate={() => setOpenMobile(false)}
                          />
                        }
                        isActive={isActive}
                        aria-current={isActive ? "page" : undefined}
                        tooltip={label}
                      >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

export function PatientNavigation({
  children,
  defaultOpen,
}: {
  children: ReactNode
  defaultOpen: boolean
}) {
  const pathname = usePathname()

  if (pathname === "/patient/onboard") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        {children}
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <PatientSidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center border-b px-4">
          <SidebarTrigger aria-label="Alternar menu do paciente" />
        </header>
        <div className="flex flex-1 items-center justify-center p-4">
          {children}
        </div>
      </div>
    </SidebarProvider>
  )
}
