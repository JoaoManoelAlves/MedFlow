import { CalendarCheck, Clock } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { appointmentDate } from "@/lib/appointment-date"

export function AppointmentSummary({
  appointments,
}: {
  appointments: readonly { scheduledAt: Date }[]
}) {
  const now = new Date()
  const next = appointments.find(({ scheduledAt }) => scheduledAt >= now)

  return (
    <section
      aria-label="Resumo dos agendamentos"
      className="grid gap-4 sm:grid-cols-2"
    >
      <Card className="border-transparent bg-primary text-primary-foreground">
        <CardContent>
          <div className="flex items-center gap-2 font-medium">
            <CalendarCheck className="size-5 shrink-0" aria-hidden="true" />
            <h2>Consultas pendentes</h2>
          </div>
          <p className="mt-4 text-5xl/none font-bold tracking-tight tabular-nums">
            {appointments.length}
          </p>
        </CardContent>
      </Card>
      <Card className="border-transparent bg-primary text-primary-foreground">
        <CardContent>
          <div className="flex items-center gap-2 font-medium">
            <Clock className="size-5 shrink-0" aria-hidden="true" />
            <h2>Próxima consulta</h2>
          </div>
          {next ? (
            <time
              dateTime={next.scheduledAt.toISOString()}
              className="mt-4 block text-2xl/tight font-semibold tracking-tight"
            >
              {appointmentDate.format(next.scheduledAt)}
            </time>
          ) : (
            <p className="mt-4 text-lg">Nenhuma consulta futura</p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
