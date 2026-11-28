import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { OnboardMedicForm } from "@/components/forms/onboard-medic-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function MedicOnboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role === "PATIENT") redirect("/patient/dashboard")
  if (session.user.role !== "MEDIC") redirect("/")

  const doctor = await prisma.doctor.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })

  if (doctor) redirect("/medic/dashboard")

  return (
    <main className="w-full max-w-md" lang="pt-BR">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold">Complete seu perfil médico</h1>
          <CardDescription>
            Informe seu CRM para acessar o painel médico.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardMedicForm />
        </CardContent>
      </Card>
    </main>
  )
}
