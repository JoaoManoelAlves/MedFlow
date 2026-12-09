import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"
import {
  pendingMedicAppointments,
  requireDoctor,
} from "@/lib/medic-appointments"
import { prisma } from "@/lib/prisma"

export default async function MedicAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ completed?: string | string[] }>
}) {
  const doctor = await requireDoctor()
  const now = new Date()
  const { completed } = await searchParams
  const appointments = await prisma.appointment.findMany({
    where: pendingMedicAppointments(doctor.id),
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      scheduledAt: true,
      patient: { select: { user: { select: { name: true } } } },
    },
  })

  const sections = [
    {
      title: "Disponíveis para atendimento",
      emptyMessage: "Nenhum agendamento disponível para atendimento.",
      canOpen: true,
      appointments: appointments.filter(
        ({ scheduledAt }) => scheduledAt <= now
      ),
    },
    {
      title: "Próximos agendamentos",
      emptyMessage: "Nenhum agendamento futuro.",
      canOpen: false,
      appointments: appointments.filter(({ scheduledAt }) => scheduledAt > now),
    },
  ]

  return (
    <main className="min-w-0 space-y-8">
      <header className="space-y-2">
        <Link
          href="/medic/dashboard"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Voltar ao painel
        </Link>
        <h1 className="page-title">Agendamentos</h1>
        <p className="text-sm text-muted-foreground">
          Datas e horários de Brasília. O prontuário abre a partir do horário
          agendado.
        </p>
      </header>

      {completed === "1" && (
        <p
          role="status"
          className="rounded-lg bg-success px-4 py-3 text-sm font-medium text-success-foreground"
        >
          Atendimento concluído e receita salva.
        </p>
      )}

      {sections.map(({ title, emptyMessage, canOpen, appointments }) => (
        <Card key={title}>
          <CardHeader>
            <h2 className="text-lg font-semibold">{title}</h2>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="empty-state">{emptyMessage}</p>
            ) : (
              <ul className="space-y-3">
                {appointments.map(({ id, patient, scheduledAt }) => (
                  <li
                    key={id}
                    className="appointment-item flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium wrap-break-word">
                        {patient.user.name}
                      </p>
                      <time
                        dateTime={scheduledAt.toISOString()}
                        className="block text-sm"
                      >
                        {appointmentDate.format(scheduledAt)}
                      </time>
                    </div>
                    {canOpen && (
                      <Link
                        href={`/medic/appointments/${id}`}
                        prefetch={false}
                        className={buttonVariants({ size: "sm" })}
                        aria-label={`Abrir prontuário de ${patient.user.name}, ${appointmentDate.format(scheduledAt)}`}
                      >
                        Abrir prontuário
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      ))}
    </main>
  )
}
