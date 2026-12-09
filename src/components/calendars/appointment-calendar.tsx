"use client"

import { TZDate } from "react-day-picker"
import { ptBR } from "react-day-picker/locale"

import { Calendar } from "@/components/ui/calendar"
import { APPOINTMENT_TIME_ZONE } from "@/lib/appointment-date"

const accessibleDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: APPOINTMENT_TIME_ZONE,
})

export function AppointmentCalendar({
  scheduledTimes,
  today,
}: {
  scheduledTimes: number[]
  today: number
}) {
  return (
    <Calendar
      locale={ptBR}
      timeZone={APPOINTMENT_TIME_ZONE}
      today={new TZDate(today, APPOINTMENT_TIME_ZONE)}
      showOutsideDays={false}
      className="p-0"
      classNames={{
        root: "mx-auto w-full max-w-80",
        day: "relative grid aspect-square min-w-0 flex-1 place-items-center rounded-full text-sm",
      }}
      modifiers={{
        scheduled: scheduledTimes.map(
          (timestamp) => new TZDate(timestamp, APPOINTMENT_TIME_ZONE)
        ),
      }}
      modifiersClassNames={{
        scheduled:
          "bg-secondary font-semibold text-secondary-foreground after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-secondary-foreground after:content-['']",
      }}
      labels={{
        labelNav: () => "Navegação do calendário",
        labelPrevious: () => "Mês anterior",
        labelNext: () => "Próximo mês",
        labelGridcell: (date, modifiers) => {
          const formatted = accessibleDate.format(date)
          const label = modifiers?.today ? `Hoje, ${formatted}` : formatted
          return modifiers?.scheduled ? `${label}, consulta agendada` : label
        },
      }}
    />
  )
}
