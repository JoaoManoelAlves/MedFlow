import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { CancelAppointmentDialog } from "@/components/forms/cancel-appointment-dialog"
import { CreateAppointmentForm } from "@/components/forms/create-appointment-form"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function PatientAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string | string[] }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!patient) redirect("/patient/onboard")

  const { canceled } = await searchParams
  const [doctors, appointments] = await Promise.all([
    prisma.doctor.findMany({
      where: { user: { role: "MEDIC" } },
      orderBy: [{ user: { name: "asc" } }, { id: "asc" }],
      select: { id: true, user: { select: { name: true } } },
    }),
    prisma.appointment.findMany({
      where: { patientId: patient.id, status: "SCHEDULED", encounter: null },
      orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        scheduledAt: true,
        doctor: { select: { user: { select: { name: true } } } },
      },
    }),
  ])

  return (
    <main className="w-full max-w-5xl space-y-6 self-start py-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Agendamentos</h1>
        <Link
          href="/patient/appointments/history"
          className={buttonVariants({ variant: "outline" })}
        >
          Ver histórico
        </Link>
      </header>

      {canceled === "1" && (
        <p role="status" className="text-sm font-medium">
          Agendamento cancelado. Você pode consultá-lo no histórico.
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="new-appointment">
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 id="new-appointment">Novo agendamento</h2>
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
        </section>

        <section aria-labelledby="pending-appointments" className="min-w-0">
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 id="pending-appointments">Consultas a realizar</h2>
              </CardTitle>
              {appointments.length > 0 && (
                <CardDescription>Datas e horários de Brasília.</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {appointments.length > 0 ? (
                <ul className="divide-y divide-border">
                  {appointments.map(({ id, doctor, scheduledAt }) => {
                    const scheduledAtLabel = appointmentDate.format(scheduledAt)
                    return (
                      <li
                        key={id}
                        className="space-y-1 py-3 first:pt-0 last:pb-0"
                      >
                        <p className="font-medium wrap-break-word">
                          {doctor.user.name}
                        </p>
                        <time
                          dateTime={scheduledAt.toISOString()}
                          className="block text-muted-foreground"
                        >
                          {scheduledAtLabel}
                        </time>
                        <CancelAppointmentDialog
                          appointmentId={id}
                          doctorName={doctor.user.name}
                          scheduledAtLabel={scheduledAtLabel}
                        />
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Você não tem consultas pendentes.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}
