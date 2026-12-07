import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const statusLabels = {
  COMPLETED: "Concluída",
  CANCELED: "Cancelada",
} as const

export default async function PatientAppointmentHistoryPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    select: {
      appointments: {
        where: {
          OR: [
            { status: "CANCELED" },
            { status: "COMPLETED", scheduledAt: { lt: new Date() } },
          ],
        },
        orderBy: [{ scheduledAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          scheduledAt: true,
          status: true,
          doctor: { select: { user: { select: { name: true } } } },
        },
      },
    },
  })
  if (!patient) redirect("/patient/onboard")

  const { appointments } = patient

  return (
    <main className="w-full max-w-5xl space-y-6 self-start py-4">
      <header className="space-y-1">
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
              {appointments.map(({ id, doctor, scheduledAt, status }) => (
                <li
                  key={id}
                  className="flex flex-col items-start gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium wrap-break-word">
                      {doctor.user.name}
                    </p>
                    <time
                      dateTime={scheduledAt.toISOString()}
                      className="block text-muted-foreground"
                    >
                      {appointmentDate.format(scheduledAt)}
                    </time>
                  </div>
                  {status !== "SCHEDULED" && (
                    <Badge
                      variant={status === "COMPLETED" ? "secondary" : "outline"}
                    >
                      {statusLabels[status]}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Você ainda não tem consultas concluídas ou canceladas.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
