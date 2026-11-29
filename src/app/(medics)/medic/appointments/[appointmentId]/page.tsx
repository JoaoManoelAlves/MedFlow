import Link from "next/link"
import { notFound } from "next/navigation"

import { CompleteAppointmentForm } from "@/components/forms/complete-appointment-form"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"
import {
  pendingMedicAppointments,
  requireDoctor,
} from "@/lib/medic-appointments"
import { prisma } from "@/lib/prisma"

export default async function MedicAppointmentPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>
}) {
  const doctor = await requireDoctor()
  const { appointmentId } = await params
  const appointment = await prisma.appointment.findUnique({
    where: {
      ...pendingMedicAppointments(doctor.id),
      id: appointmentId,
      scheduledAt: { lte: new Date() },
    },
    select: {
      id: true,
      scheduledAt: true,
      patient: { select: { cpf: true, user: { select: { name: true } } } },
      doctor: { select: { crm: true, user: { select: { name: true } } } },
    },
  })
  if (!appointment) notFound()

  return (
    <main className="w-full max-w-3xl space-y-6 self-start py-4">
      <header className="space-y-2">
        <Link
          href="/medic/appointments"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Voltar aos agendamentos
        </Link>
        <h1 className="text-2xl font-semibold">Prontuário do atendimento</h1>
        <time
          dateTime={appointment.scheduledAt.toISOString()}
          className="block text-sm text-muted-foreground"
        >
          {appointmentDate.format(appointment.scheduledAt)} (horário de
          Brasília)
        </time>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">Paciente</h2>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-muted-foreground">Nome</dt>
                <dd className="wrap-break-word">
                  {appointment.patient.user.name}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">CPF</dt>
                <dd className="wrap-break-word">
                  {appointment.patient.cpf ?? "Não informado"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">Médico responsável</h2>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-muted-foreground">Nome</dt>
                <dd className="wrap-break-word">
                  {appointment.doctor.user.name}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">CRM</dt>
                <dd className="wrap-break-word">{appointment.doctor.crm}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <CompleteAppointmentForm appointmentId={appointment.id} />
        </CardContent>
      </Card>
    </main>
  )
}
