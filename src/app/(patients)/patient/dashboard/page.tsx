import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { APPOINTMENT_TIME_ZONE } from "@/lib/appointment-date"
import { auth } from "@/lib/auth"
import { getPendingPatientAppointments } from "@/lib/patient-appointments"
import { prisma } from "@/lib/prisma"

import { AppointmentCalendar } from "@/components/calendars/appointment-calendar"

const dayFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: APPOINTMENT_TIME_ZONE,
})

const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeStyle: "short",
  timeZone: APPOINTMENT_TIME_ZONE,
})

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
  const today = new Date()

  return (
    <main className="w-full max-w-6xl space-y-6 self-start py-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Painel do paciente</h1>
        <Link
          href="/patient/appointments"
          className={buttonVariants({ variant: "outline" })}
        >
          Gerenciar agendamentos
        </Link>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Card size="sm">
          <CardHeader>
            <CardTitle>
              <h2>Calendário de consultas</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <AppointmentCalendar
              scheduledTimes={appointments.map(({ scheduledAt }) =>
                scheduledAt.getTime()
              )}
              today={today.getTime()}
            />
            <p className="flex items-center gap-2 text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-primary"
              />
              Dia com consulta agendada
            </p>
          </CardContent>
        </Card>

        <Card size="sm" className="min-w-0">
          <CardHeader>
            <CardTitle>
              <h2 id="scheduled-appointments">Consultas agendadas</h2>
            </CardTitle>
            <CardDescription>Datas e horários de Brasília.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table
              aria-labelledby="scheduled-appointments"
              className="[&_td]:px-1.5 sm:[&_td]:px-3 [&_th]:px-1.5 sm:[&_th]:px-3"
            >
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Dia</TableHead>
                  <TableHead scope="col">Hora</TableHead>
                  <TableHead scope="col">Paciente</TableHead>
                  <TableHead scope="col">Médico</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map(({ id, doctor, scheduledAt }) => (
                  <TableRow key={id}>
                    <TableCell>
                      <time dateTime={scheduledAt.toISOString()}>
                        {dayFormat.format(scheduledAt)}
                      </time>
                    </TableCell>
                    <TableCell>{timeFormat.format(scheduledAt)}</TableCell>
                    <TableCell className="min-w-16 wrap-anywhere whitespace-normal">
                      {session.user.name}
                    </TableCell>
                    <TableCell className="min-w-16 wrap-anywhere whitespace-normal">
                      {doctor.user.name}
                    </TableCell>
                  </TableRow>
                ))}
                {appointments.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-6 whitespace-normal text-muted-foreground"
                    >
                      Você não tem consultas pendentes.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
