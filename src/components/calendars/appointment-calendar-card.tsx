import { AppointmentCalendar } from "@/components/calendars/appointment-calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function AppointmentCalendarCard({
  appointments,
}: {
  appointments: readonly { scheduledAt: Date }[]
}) {
  const today = new Date()
  const scheduledTimes = appointments.map(({ scheduledAt }) =>
    scheduledAt.getTime()
  )

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <h2>Calendário de consultas</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AppointmentCalendar
          scheduledTimes={scheduledTimes}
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
  )
}
