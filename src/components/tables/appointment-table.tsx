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
  return (
    <Table
      aria-labelledby={labelledBy}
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
        {appointments.map(({ id, scheduledAt, patient, doctor }) => (
          <TableRow key={id}>
            <TableCell>
              <time dateTime={scheduledAt.toISOString()}>
                {dayFormat.format(scheduledAt)}
              </time>
            </TableCell>
            <TableCell>{timeFormat.format(scheduledAt)}</TableCell>
            <TableCell className="min-w-16 wrap-anywhere whitespace-normal">
              {patient.user.name}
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
  )
}
