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
import { getPendingPatientAppointments } from "@/lib/patient-appointments"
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
    getPendingPatientAppointments(patient.id),
  ])

  return (
    <main className="min-w-0 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Agendamentos</h1>
        <Link
          href="/patient/appointments/history"
          className={buttonVariants({ variant: "outline" })}
        >
          Ver histórico
        </Link>
      </header>

      {canceled === "1" && (
        <p
          role="status"
          className="rounded-lg bg-success px-4 py-3 text-sm font-medium text-success-foreground"
        >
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
                <p className="empty-state">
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
                <ul className="space-y-3">
                  {appointments.map(({ id, doctor, scheduledAt }) => {
                    const scheduledAtLabel = appointmentDate.format(scheduledAt)
                    return (
                      <li key={id} className="appointment-item space-y-1">
                        <p className="font-medium wrap-break-word">
                          {doctor.user.name}
                        </p>
                        <time
                          dateTime={scheduledAt.toISOString()}
                          className="block text-sm"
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
                <p className="empty-state">Você não tem consultas pendentes.</p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}
