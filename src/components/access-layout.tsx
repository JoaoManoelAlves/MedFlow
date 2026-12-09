import type { ReactNode } from "react"
import { CalendarDays, ClipboardList } from "lucide-react"
import Link from "next/link"

import { Brand } from "@/components/brand"

export function AccessLayout({
  children,
  brandVariant = "compact",
}: {
  children: ReactNode
  brandVariant?: "compact" | "main"
}) {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] bg-muted lg:grid-cols-5 lg:grid-rows-1 lg:gap-3 lg:p-3">
      <aside
        aria-label="Sobre o MediFlow"
        className="auth-panel relative isolate flex flex-col overflow-hidden px-4 py-4 text-brand-foreground sm:px-8 lg:col-span-3 lg:justify-between lg:rounded-panel lg:p-12 xl:p-16"
      >
        <Link
          href="/"
          className="z-10 w-fit rounded-lg focus-visible:outline-brand-foreground"
        >
          <Brand variant={brandVariant} />
        </Link>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -bottom-48 hidden size-160 rounded-full border border-brand-foreground/15 lg:block"
        >
          <div className="absolute inset-12 rounded-full border border-brand-foreground/15" />
          <div className="absolute inset-24 rounded-full border border-brand-foreground/15" />
        </div>

        <div className="relative my-14 hidden max-w-2xl lg:block">
          <p className="text-5xl/none font-normal tracking-tight xl:text-6xl/none">
            Sua rotina de saúde{" "}
            <em className="block pt-2 font-serif font-normal">
              mais organizada.
            </em>
          </p>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Acompanhe consultas, atendimentos e prescrições em um só lugar.
          </p>
        </div>

        <ul className="relative hidden flex-wrap gap-3 lg:flex">
          <li className="flex items-center gap-2 rounded-xl border border-brand-foreground/30 bg-brand-foreground/10 px-4 py-3 text-sm font-medium">
            <CalendarDays className="size-4" aria-hidden="true" /> Agendamentos
          </li>
          <li className="flex items-center gap-2 rounded-xl border border-brand-foreground/30 bg-brand-foreground/10 px-4 py-3 text-sm font-medium">
            <ClipboardList className="size-4" aria-hidden="true" /> Prescrições
          </li>
        </ul>
      </aside>

      <main
        id="conteudo"
        className="grid min-w-0 items-start justify-items-center bg-background px-4 py-8 sm:px-8 sm:py-12 lg:col-span-2 lg:place-items-center lg:rounded-panel lg:px-10"
      >
        <div className="w-full max-w-auth-form">{children}</div>
      </main>
    </div>
  )
}
