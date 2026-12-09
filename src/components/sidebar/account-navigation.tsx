"use client"

import { useActionState, useEffect, useState, type ReactNode } from "react"
import {
  CalendarDays,
  CalendarPlus,
  FileText,
  History,
  House,
  LogOut,
  Menu,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { unstable_rethrow, usePathname } from "next/navigation"

import { AccessLayout } from "@/components/access-layout"
import { Brand } from "@/components/brand"
import { logout } from "@/components/actions/auth/logout"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type NavigationLink = {
  href: string
  label: string
  icon: LucideIcon
  includeSubpages?: boolean
}

const patientLinks: NavigationLink[] = [
  { href: "/patient/dashboard", label: "Painel", icon: House },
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
  { href: "/medic/dashboard", label: "Painel", icon: House },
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

export function AccountNavigation({
  area,
  children,
}: {
  area: keyof typeof navigation
  children: ReactNode
}) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)")
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (event.matches) setMenuOpen(false)
    }

    desktop.addEventListener("change", closeAtDesktop)
    return () => desktop.removeEventListener("change", closeAtDesktop)
  }, [])

  const [logoutState, logoutAction, isLoggingOut] = useActionState<{
    error?: string
  }>(async () => {
    try {
      return await logout()
    } catch (error) {
      unstable_rethrow(error)
      return { error: "Não foi possível confirmar a saída. Tente novamente." }
    }
  }, {})
  const { links, label: areaLabel } = navigation[area]
  const activeLink =
    links.find(({ href }) => pathname === href) ??
    links.find(
      ({ href, includeSubpages }) =>
        includeSubpages && pathname.startsWith(`${href}/`)
    )

  if (pathname === `/${area}/onboard`) {
    return <AccessLayout>{children}</AccessLayout>
  }

  const logoutLabel = isLoggingOut ? "Saindo…" : "Sair"

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:rounded-md focus:bg-background focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <header className="bg-brand-surface text-brand-foreground">
        <div className="page-container flex min-h-18 flex-wrap items-center justify-between gap-x-6">
          <Link
            href={links[0].href}
            className="rounded-lg focus-visible:outline-brand-foreground"
          >
            <Brand />
          </Link>

          <nav
            aria-label={`Área ${areaLabel}`}
            className="order-last hidden w-full lg:order-none lg:block lg:w-auto"
          >
            <ul className="flex flex-wrap items-center gap-x-5 xl:gap-x-7">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={
                      pathname === href
                        ? "page"
                        : activeLink?.href === href
                          ? "location"
                          : undefined
                    }
                    className="flex min-h-12 items-center rounded-sm border-b-2 border-transparent text-sm font-medium transition-colors hover:border-brand-foreground/60 focus-visible:outline-brand-foreground aria-[current]:border-brand-foreground xl:text-base"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <form
            action={logoutAction}
            aria-busy={isLoggingOut}
            className="hidden lg:block"
          >
            <Button
              type="submit"
              variant="ghost"
              disabled={isLoggingOut}
              className="border-brand-foreground/45 hover:bg-brand-foreground/15 hover:text-brand-foreground focus-visible:outline-brand-foreground"
            >
              <LogOut aria-hidden="true" /> {logoutLabel}
            </Button>
          </form>

          <div className="lg:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="border-brand-foreground/45 hover:bg-brand-foreground/15 hover:text-brand-foreground focus-visible:outline-brand-foreground"
                  />
                }
                aria-label="Abrir menu"
              >
                <Menu aria-hidden="true" />
              </SheetTrigger>
              <SheetContent className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Área {areaLabel}</SheetTitle>
                </SheetHeader>
                <nav aria-label={`Área ${areaLabel}`} className="px-4">
                  <ul className="space-y-1">
                    {links.map(({ href, label, icon: Icon }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          onNavigate={() => setMenuOpen(false)}
                          aria-current={
                            pathname === href
                              ? "page"
                              : activeLink?.href === href
                                ? "location"
                                : undefined
                          }
                          className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-muted aria-[current]:bg-secondary aria-[current]:text-secondary-foreground"
                        >
                          <Icon
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <form
                  action={logoutAction}
                  aria-busy={isLoggingOut}
                  className="mx-4 mt-4 space-y-3 border-t pt-4"
                >
                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isLoggingOut}
                    className="w-full"
                  >
                    <LogOut aria-hidden="true" /> {logoutLabel}
                  </Button>
                  {!isLoggingOut && (
                    <FieldError>{logoutState.error}</FieldError>
                  )}
                </form>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div
        id="conteudo"
        tabIndex={-1}
        className="page-container min-w-0 py-8 sm:py-10"
      >
        {!menuOpen && !isLoggingOut && logoutState.error && (
          <FieldError className="mb-6">{logoutState.error}</FieldError>
        )}
        {children}
      </div>
    </>
  )
}
