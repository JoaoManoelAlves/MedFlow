import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { AppointmentCalendarCard } from "@/components/calendars/appointment-calendar-card"
import { AppointmentSummary } from "@/components/calendars/appointment-summary"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AppointmentsTable } from "@/components/tables/appointment-table"
import { auth } from "@/lib/auth"
import { getPendingPatientAppointments } from "@/lib/patient-appointments"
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

  const appointments = await getPendingPatientAppointments(patient.id)

  return (
    <main className="min-w-0 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Painel do paciente</h1>
        <Link href="/patient/appointments" className={buttonVariants()}>
          Gerenciar agendamentos
        </Link>
      </header>

      <AppointmentSummary appointments={appointments} />

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>
              <h2 id="scheduled-appointments">Consultas agendadas</h2>
            </CardTitle>
            <CardDescription>Datas e horários de Brasília.</CardDescription>
          </CardHeader>
          <CardContent>
            <AppointmentsTable
              appointments={appointments.map((appointment) => ({
                ...appointment,
                patient: { user: { name: session.user.name } },
              }))}
              labelledBy="scheduled-appointments"
            />
          </CardContent>
        </Card>
        <AppointmentCalendarCard appointments={appointments} />
      </div>
    </main>
  )
}
