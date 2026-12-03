import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"
import { requireDoctor } from "@/lib/medic-appointments"
import { prisma } from "@/lib/prisma"

export default async function MedicAppointmentHistoryPage() {
  const doctor = await requireDoctor()
  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctor.id,
      status: "COMPLETED",
      scheduledAt: { lte: new Date() },
    },
    orderBy: [{ scheduledAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      scheduledAt: true,
      patient: { select: { user: { select: { name: true } } } },
    },
  })

  return (
    <main className="w-full max-w-5xl space-y-6 self-start py-4">
      <header className="space-y-2">
        <Link
          href="/medic/appointments"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Voltar aos agendamentos
        </Link>
        <h1 className="text-2xl font-semibold">Histórico de consultas</h1>
        {appointments.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Datas e horários agendados no horário de Brasília.
          </p>
        )}
      </header>

      <Card>
        <CardContent>
          {appointments.length > 0 ? (
            <ul className="divide-y divide-border">
              {appointments.map(({ id, patient, scheduledAt }) => (
                <li
                  key={id}
                  className="flex flex-col items-start gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium wrap-break-word">
                      {patient.user.name}
                    </p>
                    <time
                      dateTime={scheduledAt.toISOString()}
                      className="block text-sm text-muted-foreground"
                    >
                      {appointmentDate.format(scheduledAt)}
                    </time>
                  </div>
                  <Badge variant="secondary">Concluída</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Você ainda não tem consultas concluídas.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
