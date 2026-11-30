import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { requireMedicSession } from "@/lib/medic-auth"
import { prisma } from "@/lib/prisma"

export const metadata: Metadata = {
  title: "Meu perfil | Medflow",
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: "America/Sao_Paulo",
})

export default async function MedicMePage() {
  const { user } = await requireMedicSession()
  const doctor = await prisma.doctor.findUnique({
    where: { userId: user.id },
    select: { crm: true, createdAt: true },
  })

  if (!doctor) redirect("/medic/onboard")

  return (
    <main className="w-full max-w-2xl space-y-6 self-start py-4" lang="pt-BR">
      <header className="space-y-2">
        <Link
          href="/medic/dashboard"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Voltar ao painel
        </Link>
        <h1 className="text-2xl font-semibold">Meu perfil</h1>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-base font-medium">Conta</h2>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-1">
              <dt className="text-muted-foreground">Nome</dt>
              <dd className="font-medium wrap-break-word">{user.name}</dd>
            </div>
            <div className="min-w-0 space-y-1">
              <dt className="text-muted-foreground">E-mail</dt>
              <dd className="font-medium wrap-break-word">{user.email}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-medium">Dados profissionais</h2>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-1">
              <dt className="text-muted-foreground">CRM</dt>
              <dd className="font-medium wrap-break-word">{doctor.crm}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Cadastro do perfil</dt>
              <dd className="font-medium">
                <time dateTime={doctor.createdAt.toISOString()}>
                  {dateFormat.format(doctor.createdAt)}
                </time>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </main>
  )
}
