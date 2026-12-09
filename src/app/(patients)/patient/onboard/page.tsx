import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { OnboardingForm } from "@/components/forms/onboard-patient-form"

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")

  // Quem já tem perfil não precisa estar aqui: manda para a área certa.
  const [patient, doctor] = await Promise.all([
    prisma.patient.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    }),
    prisma.doctor.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    }),
  ])
  if (patient) redirect("/patient/me")
  if (doctor) redirect("/medic/me")

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="page-title wrap-anywhere">
          Bem-vindo, {session.user.name}
        </h1>
        <p className="text-muted-foreground">
          Complete seu cadastro para acessar suas consultas.
        </p>
      </header>
      <OnboardingForm />
    </div>
  )
}
