"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"

import { createAppointment } from "@/components/actions/create-appointment"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type DoctorOption = { id: string; user: { name: string } }

type AppointmentFields = { doctorId: string; localDateTime: string }

export function CreateAppointmentForm({
  doctors,
}: {
  doctors: DoctorOption[]
}) {
  const [warning, setWarning] = useState<string>()
  const form = useForm<AppointmentFields>({
    defaultValues: { doctorId: "", localDateTime: "" },
  })
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState

  async function onSubmit({ doctorId, localDateTime }: AppointmentFields) {
    setWarning(undefined)
    const date = new Date(localDateTime)
    if (!Number.isFinite(date.getTime())) {
      form.setError("localDateTime", {
        message: "Informe uma data e hora válidas.",
      })
      return
    }

    const formData = new FormData()
    formData.set("doctorId", doctorId)
    formData.set("scheduledAt", date.toISOString())

    try {
      const result = await createAppointment(formData)
      if (result.error) {
        form.setError("root", { message: result.error })
      } else if (result.success) {
        setWarning(result.warning)
        form.reset()
      }
    } catch {
      form.setError("root", {
        message:
          "Não foi possível confirmar o agendamento. Confira suas consultas antes de tentar novamente.",
      })
    }
  }

  return (
    <form
      method="post"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
      aria-busy={isSubmitting}
    >
      <fieldset disabled={isSubmitting} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="doctorId">Médico</Label>
          <select
            id="doctorId"
            {...form.register("doctorId")}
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
            {...form.register("localDateTime")}
            type="datetime-local"
            aria-invalid={Boolean(errors.localDateTime)}
            aria-describedby={
              errors.localDateTime
                ? "appointment-timezone appointment-date-error"
                : "appointment-timezone"
            }
            required
          />
          <p
            id="appointment-timezone"
            className="text-sm text-muted-foreground"
          >
            Informe o horário no fuso do seu dispositivo.
          </p>
          {errors.localDateTime && (
            <p
              id="appointment-date-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.localDateTime.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full">
          {isSubmitting ? "Agendando..." : "Agendar consulta"}
        </Button>
      </fieldset>

      {errors.root?.message && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root?.message}
        </p>
      )}
      {isSubmitSuccessful && !isSubmitting && (
        <p role="status" className="text-sm">
          Consulta agendada com sucesso.{warning && ` ${warning}`}
        </p>
      )}
    </form>
  )
}
