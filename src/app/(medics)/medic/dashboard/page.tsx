import Link from "next/link"

import { AppointmentCalendarCard } from "@/components/calendars/appointment-calendar-card"
import { AppointmentsTable } from "@/components/tables/appointment-table"
import { AppointmentSummary } from "@/components/calendars/appointment-summary"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  pendingMedicAppointments,
  requireDoctor,
} from "@/lib/medic-appointments"
import { prisma } from "@/lib/prisma"

export default async function MedicDashboard() {
  const doctor = await requireDoctor()
  const appointments = await prisma.appointment.findMany({
    where: pendingMedicAppointments(doctor.id),
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      scheduledAt: true,
      patient: { select: { user: { select: { name: true } } } },
      doctor: { select: { user: { select: { name: true } } } },
    },
  })

  return (
    <main className="min-w-0 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Painel médico</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/medic/appointments" className={buttonVariants()}>
            Ver agendamentos
          </Link>
          <Link
            href="/medic/me"
            className={buttonVariants({ variant: "outline" })}
          >
            Meu perfil
          </Link>
        </div>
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
              appointments={appointments}
              labelledBy="scheduled-appointments"
            />
          </CardContent>
        </Card>
        <AppointmentCalendarCard appointments={appointments} />
      </div>
    </main>
  )
}
