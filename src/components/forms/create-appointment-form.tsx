"use client"

import { useActionState, useState } from "react"

import {
  createAppointment,
  type AppointmentState,
} from "@/components/actions/create-appointment"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type DoctorOption = { id: string; user: { name: string } }

export function CreateAppointmentForm({
  doctors,
}: {
  doctors: DoctorOption[]
}) {
  const [doctorId, setDoctorId] = useState("")
  const [localDateTime, setLocalDateTime] = useState("")

  const [state, submit, pending] = useActionState<AppointmentState, FormData>(
    async (_previous, formData: FormData) => {
      const date = new Date(String(formData.get("localDateTime") ?? ""))
      if (!Number.isFinite(date.getTime())) {
        return { error: "Informe uma data e hora válidas." }
      }

      formData.delete("localDateTime")
      formData.set("scheduledAt", date.toISOString())
      const result = await createAppointment(formData)
      if (result.success) {
        setDoctorId("")
        setLocalDateTime("")
      }
      return result
    },
    {}
  )

  return (
    <form action={submit} className="space-y-4" aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="doctorId">Médico</Label>
          <select
            id="doctorId"
            name="doctorId"
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            required
          >
            <option value="">Selecione um médico</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.user.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="localDateTime">Data e hora</Label>
          <Input
            id="localDateTime"
            name="localDateTime"
            type="datetime-local"
            value={localDateTime}
            onChange={(event) => setLocalDateTime(event.target.value)}
            aria-describedby="appointment-timezone"
            required
          />
          <p
            id="appointment-timezone"
            className="text-sm text-muted-foreground"
          >
            Informe o horário no fuso do seu dispositivo.
          </p>
        </div>

        <Button type="submit" className="w-full">
          {pending ? "Agendando..." : "Agendar consulta"}
        </Button>
      </fieldset>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm">
          Consulta agendada com sucesso.
        </p>
      )}
    </form>
  )
}
