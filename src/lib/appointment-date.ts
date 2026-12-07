export const APPOINTMENT_TIME_ZONE = "America/Sao_Paulo"

export const appointmentDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: APPOINTMENT_TIME_ZONE,
})
