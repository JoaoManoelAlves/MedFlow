import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { CreateAppointmentForm } from "@/components/forms/create-appointment-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function PatientDashboard() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!patient) redirect("/patient/onboard")

  const doctors = await prisma.doctor.findMany({
    where: { user: { role: "MEDIC" } },
    orderBy: [{ user: { name: "asc" } }, { id: "asc" }],
    select: { id: true, user: { select: { name: true } } },
  })

  return (
    <main className="w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Agendar consulta</h1>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {doctors.length > 0 ? (
            <CreateAppointmentForm doctors={doctors} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Ainda não há médicos cadastrados para agendamento.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
