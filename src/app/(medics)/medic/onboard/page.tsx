import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { OnboardMedicForm } from "@/components/forms/onboard-medic-form"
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
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="page-title wrap-anywhere">Complete seu perfil médico</h1>
        <p className="text-muted-foreground">
          Informe seu CRM para acessar o painel médico.
        </p>
      </header>
      <OnboardMedicForm />
    </div>
  )
}
