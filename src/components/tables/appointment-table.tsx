import { CalendarDays } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { APPOINTMENT_TIME_ZONE } from "@/lib/appointment-date"

type AppointmentTableRow = {
  id: string
  scheduledAt: Date
  patient: { user: { name: string } }
  doctor: { user: { name: string } }
}

const dayFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: APPOINTMENT_TIME_ZONE,
})

const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeStyle: "short",
  timeZone: APPOINTMENT_TIME_ZONE,
})

export function AppointmentsTable({
  appointments,
  labelledBy,
}: {
  appointments: readonly AppointmentTableRow[]
  labelledBy: string
}) {
  if (appointments.length === 0) {
    return (
      <div
        role="group"
        aria-labelledby={labelledBy}
        className="grid justify-items-center gap-3 rounded-xl border border-dashed px-4 py-9 text-center"
      >
        <CalendarDays className="size-6 text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Você não tem consultas pendentes.
        </p>
      </div>
    )
  }

  return (
    <Table
      aria-labelledby={labelledBy}
      className="border-separate border-spacing-y-2"
    >
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Dia</TableHead>
          <TableHead scope="col">Hora</TableHead>
          <TableHead scope="col">Paciente</TableHead>
          <TableHead scope="col">Médico</TableHead>
          <TableHead scope="col">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map(({ id, scheduledAt, patient, doctor }) => (
          <TableRow
            key={id}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/85"
          >
            <TableCell className="rounded-l-lg font-semibold tabular-nums">
              <time dateTime={scheduledAt.toISOString()}>
                {dayFormat.format(scheduledAt)}
              </time>
            </TableCell>
            <TableCell className="font-semibold tabular-nums">
              {timeFormat.format(scheduledAt)}
            </TableCell>
            <TableCell className="min-w-16 wrap-anywhere whitespace-normal">
              {patient.user.name}
            </TableCell>
            <TableCell className="min-w-16 wrap-anywhere whitespace-normal">
              {doctor.user.name}
            </TableCell>
            <TableCell className="rounded-r-lg">
              <Badge>Agendada</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
